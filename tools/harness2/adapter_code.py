"""Adapter nối repo "Content Creater" vào Harness^2.

Adapter giữ đúng seam của upstream (`BenchmarkAdapter`) và tự chạy `.agents/bin/cc-task`
làm executor. Mỗi probe chạy trong bản sao `/tmp/h2-work/<task>/`, không bao giờ chạy
trên file thật của repo: trước khi chạy, các file gốc của task được phục hồi từ
`git show <git_ref>:<file>` với `git_ref` ghi trong spec task (mốc ngay trước
commit sửa, nên bản sao khởi đầu ở đúng bản lỗi), còn file hạ tầng
(`.agents/bin/cc-task`, `.agents/config/cc-routing.json`) được copy nguyên bản.

Chỉ hai chế độ:

- ``dry=True``: không gọi `cc-task`, trả run_dir với ``answer.txt`` rỗng.
- ``dry=False``: dựng ``task.md`` từ harness text + spec task, chạy `cc-task`,
  gom ``RESULT.md`` thành deliverable. Lỗi/timeout được ghi vào run_dir và
  tính là "chưa giao", không ném exception ra ngoài.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import signal
import subprocess
import tempfile
import threading
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable, Mapping

from harness2.core import tree as harness_tree
from harness2.core.spec import BenchPrompts, BenchSpec, ChannelSpec
from harness2.substrate.opencode import OpencodeSubstrate

from tools.harness2 import verify_code

__all__ = [
    "CodeAdapter",
    "PrepareError",
    "TASKS",
    "TASK_IDS",
    "DEFAULT_REPO_ROOT",
    "DEFAULT_WORK_ROOT",
    "EXECUTOR_BUNDLE",
    "BASELINE_FALLBACK_RATIO",
    "BASE_MARKER",
    "prepare_workspace",
]

#: Repo này (…/tools/harness2/adapter_code.py -> …).
DEFAULT_REPO_ROOT = Path(__file__).resolve().parents[2]

#: Nơi duy nhất ngoài `tools/harness2/**` mà adapter được ghi.
DEFAULT_WORK_ROOT = Path("/tmp/h2-work")

#: Task id theo đúng thứ tự trong plan.
TASK_IDS = ("sync-input", "evolve-record", "kit-gate")

#: Executor bundle: ``(đường dẫn tương đối, bắt buộc)`` copy từ repo gốc sang bản sao.
#: `cc-task` tự tính `ROOT = dirname($0)/../..`, nên bản sao có `.agents/bin/cc-task`
#: thì nó ghi `.agents/runs`, `.agents/state` trong bản sao, không rò ra repo thật.
EXECUTOR_BUNDLE: tuple[tuple[str, bool], ...] = (
    (".agents/bin/cc-task", True),
    (".agents/config/cc-routing.json", True),
    (".agents/config.env", False),
)

#: Thư mục `cc-task` ghi trước khi chạy; thiếu là FileNotFoundError ngay.
RUNTIME_DIRS = (
    ".agents/state",
    ".agents/runs",
    ".agents/tasks",
)

#: Timeout mặc định một rollout (plan: 600 giây).
DEFAULT_TIMEOUT = 600

#: Thời gian thêm cho qc sau khi `cc-task` xong, để budget chặn cả hai.
QC_BUDGET = 180

#: Thời gian tối đa chờ dọn pipe sau khi đã SIGKILL process group.
KILL_WAIT = 5

#: Mốc dùng làm baseline so sánh: "HEAD" là bản đã sửa của task.
BASELINE_REF = "HEAD"

#: Tỉ lệ thời gian thay thế khi baseline không có giây hợp lệ nhưng probe có.
BASELINE_FALLBACK_RATIO = 2.0

#: Thư mục bản sao dùng cho `task_files()`; chỉ đọc, không thuộc rollout nào.
BASE_WORKSPACE = "__base__"

#: Marker nằm ở gốc bản sao, cho biết bản base đã dựng từ mốc nào và gồm file nào.
BASE_MARKER = ".h2-base.json"

#: Bỏ qua khi so workspace rollout với bản sạch (thư mục runtime + rác build).
#: Marker `.h2-base.json` thuộc bản sao, không phải file task, nên cũng bỏ qua.
COMPARE_SKIP = tuple(
    dict.fromkeys((*RUNTIME_DIRS, BASE_MARKER, ".git", "__pycache__"))
)


class PrepareError(RuntimeError):
    """Không dựng được bản sao `/tmp/h2-work/<task>/`."""


@dataclass(frozen=True)
class TaskSpec:
    """Một task đọc từ `tools/harness2/tasks/<id>.md`."""

    task_id: str
    goal: str
    write_scope: tuple[str, ...]
    qc: tuple[str, ...]
    files: tuple[str, ...]
    timeout_min: int = 10
    git_ref: str = "HEAD"


def _parse_spec(task_id: str, text: str) -> TaskSpec:
    """Đọc spec task: dòng ``key=value``/``key: value`` + hai mục ``Mục tiêu``, ``File gốc``."""
    scope: list[str] = []
    qc: list[str] = []
    timeout_min = 10
    git_ref = "HEAD"
    sections: dict[str, list[str]] = {}
    current: str | None = None
    for raw in text.splitlines():
        line = raw.rstrip()
        if line.startswith("## "):
            heading = line[3:].strip().lower()
            if "mục tiêu" in heading or "muc tieu" in heading:
                current = "goal"
            elif "file gốc" in heading or "file goc" in heading:
                current = "files"
            else:
                current = None
            if current:
                sections.setdefault(current, [])
            continue
        if current:
            sections[current].append(line)
            continue
        if "=" in line:
            key, _, value = line.partition("=")
        elif ":" in line:
            key, _, value = line.partition(":")
        else:
            continue
        key, value = key.strip(), value.strip()
        if key == "write_scope" and value:
            scope.append(value)
        elif key == "qc" and value:
            qc.append(value)
        elif key == "timeout_min" and value:
            timeout_min = int(value)
        elif key in ("git_ref", "git-ref") and value:
            git_ref = value

    goal = "\n".join(sections.get("goal", [])).strip()
    files: list[str] = []
    for item in sections.get("files", []):
        text = item.strip()
        if not text.startswith("-"):
            continue
        rel = text[1:].strip().strip("`").strip()
        if rel:
            files.append(rel)
    return TaskSpec(
        task_id=task_id,
        goal=goal,
        write_scope=tuple(scope),
        qc=tuple(qc),
        files=tuple(files),
        timeout_min=timeout_min,
        git_ref=git_ref,
    )


def _load_tasks() -> dict[str, TaskSpec]:
    directory = Path(__file__).resolve().parent / "tasks"
    specs: dict[str, TaskSpec] = {}
    for task_id in TASK_IDS:
        path = directory / f"{task_id}.md"
        specs[task_id] = _parse_spec(task_id, path.read_text(encoding="utf-8"))
    return specs


#: Spec của 3 task, nạp lúc import để sai chính tả file là lỗi ngay.
TASKS: dict[str, TaskSpec] = _load_tasks()

#: Một lock cho mỗi task, giữ suốt vòng đời một execute (không chỉ lúc prepare).
_TASK_LOCKS: dict[str, threading.RLock] = {
    task_id: threading.RLock() for task_id in TASK_IDS
}


def _spec(task_id: str) -> TaskSpec:
    try:
        return TASKS[task_id]
    except KeyError:
        raise ValueError(
            f"task {task_id!r} không có trong {list(TASKS)}; "
            f"thêm file tools/harness2/tasks/{task_id}.md"
        ) from None


def _safe_run_id(run_id: str) -> str:
    """Một component thư mục an toàn cho run_id (upstream dùng ``/`` trong id)."""
    raw = str(run_id)
    text = re.sub(r"[^A-Za-z0-9._-]+", "_", raw).strip("._")
    if not text:
        raise ValueError(f"run_id không dùng được làm tên thư mục: {run_id!r}")
    if text != raw.strip("._") or "/" in raw:
        text = f"{text}-{hashlib.sha1(raw.encode('utf-8')).hexdigest()[:8]}"
    return text


def workspace_path(
    task_id: str,
    run_id: str | None = None,
    *,
    work_root: Path | str | None = None,
) -> Path:
    """Đường dẫn bản sao của một rollout; ``run_id=None`` là bản base đọc-only."""
    _spec(task_id)
    root = (Path(work_root) if work_root is not None else DEFAULT_WORK_ROOT) / task_id
    return root / (BASE_WORKSPACE if run_id is None else _safe_run_id(run_id))


def _resolve_ref(task_id: str, git_ref: str | None) -> str:
    """Mốc git thật sẽ dùng: ``git_ref`` truyền vào, không có thì lấy từ spec."""
    ref = (git_ref if git_ref is not None else _spec(task_id).git_ref).strip()
    if not ref:
        raise PrepareError(f"task {task_id!r}: git_ref rỗng, không biết phục hồi mốc nào")
    return ref


def _marker_payload(dest: Path) -> dict | None:
    """Payload marker của một bản sao; thiếu/hỏng/không phải dict thì ``None``."""
    try:
        payload = json.loads((Path(dest) / BASE_MARKER).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    return payload if isinstance(payload, dict) else None


def _base_is_current(task_id: str, dest: Path, ref: str) -> bool:
    """Bản base đã đúng chưa: thư mục tồn tại + marker khớp task/mốc/danh sách file."""
    if not Path(dest).is_dir():
        return False
    payload = _marker_payload(dest)
    if payload is None:
        return False
    return (
        payload.get("git_ref") == ref
        and payload.get("task") == task_id
        and payload.get("files") == list(_spec(task_id).files)
    )


def _git(repo: Path, *args: str) -> bytes:
    try:
        done = subprocess.run(
            ["git", "-C", str(repo), *args],
            capture_output=True,
            check=False,
        )
    except OSError as exc:
        raise PrepareError(f"không chạy được git trong {repo}: {exc}") from exc
    if done.returncode != 0:
        message = done.stderr.decode("utf-8", "replace").strip() or f"exit {done.returncode}"
        raise PrepareError(f"git {' '.join(args)} trong {repo} thất bại: {message}")
    return done.stdout


def _head_entries(repo: Path, rel: str, git_ref: str) -> list[tuple[str, str]]:
    """Các file ở ``git_ref`` dưới ``rel`` (file hoặc thư mục), kèm mode git."""
    raw = _git(repo, "ls-tree", "-r", "-z", git_ref, "--", rel)
    entries: list[tuple[str, str]] = []
    for record in raw.split(b"\0"):
        if not record:
            continue
        header, _, name = record.partition(b"\t")
        fields = header.split()
        if len(fields) != 3:
            continue
        mode = fields[0].decode("ascii", "replace")
        entries.append((name.decode("utf-8", "replace"), mode))
    if not entries:
        raise PrepareError(
            f"không thấy {rel!r} ở {git_ref} của {repo}: "
            f"không thể phục hồi bản gốc cho probe"
        )
    return entries


def _safe_rel(rel: str) -> str:
    path = Path(rel)
    if path.is_absolute() or ".." in path.parts:
        raise PrepareError(f"đường dẫn file gốc phải nằm trong repo: {rel!r}")
    return rel.rstrip("/")


def _collect(
    repo: Path, task_id: str, files: Iterable[str], git_ref: str
) -> dict[str, tuple[bytes, str]]:
    """Đọc toàn bộ nội dung cần ghi trước khi ghi, để lỗi không để lại bản sao dở."""
    pending: dict[str, tuple[bytes, str]] = {}
    for rel in files:
        rel = _safe_rel(rel)
        try:
            entries = _head_entries(repo, rel, git_ref)
        except PrepareError as exc:
            raise PrepareError(f"task {task_id!r}: {exc}") from exc
        for name, mode in entries:
            try:
                pending[name] = (_git(repo, "show", f"{git_ref}:{name}"), mode)
            except PrepareError as exc:
                raise PrepareError(f"task {task_id!r}: {exc}") from exc
    if not pending:
        raise PrepareError(f"task {task_id!r} không có file nào để dựng bản sao")
    return pending


def _bundle(repo: Path) -> dict[str, tuple[bytes, int]]:
    """Đọc `EXECUTOR_BUNDLE` từ repo gốc trước khi ghi, để bản sao không dở dang.

    File bắt buộc thiếu là `PrepareError`; file tuỳ chọn thiếu thì bỏ qua.
    Mode giữ nguyên file gốc (0755 khi còn bit thực thi, ngược lại 0644).
    """
    files: dict[str, tuple[bytes, int]] = {}
    for rel, required in EXECUTOR_BUNDLE:
        source = repo / rel
        if not source.is_file():
            if required:
                raise PrepareError(f"bản sao thiếu {rel} (executor bundle)")
            continue
        mode = 0o755 if os.access(source, os.X_OK) else 0o644
        try:
            files[rel] = (source.read_bytes(), mode)
        except OSError as exc:
            raise PrepareError(f"không đọc được {rel} trong {repo}: {exc}") from exc
    return files


def prepare_workspace(
    task_id: str,
    *,
    repo_root: Path | str | None = None,
    work_root: Path | str | None = None,
    git_ref: str | None = None,
    run_id: str | None = None,
) -> Path:
    """Dựng ``<work_root>/<task_id>/<run_id>/`` từ file gốc ở ``git_ref`` của repo.

    ``git_ref`` mặc định lấy từ spec task (``git_ref:`` trong md, hiện là mốc
    ngay trước commit sửa ``d4cdc68``), nên bản sao khởi đầu ở đúng bản lỗi.
    Truyền ``git_ref=`` để chọn mốc khác, ví dụ ``"HEAD"`` cho bản đã sửa.

    ``run_id=None`` dựng bản base ``__base__`` cho ``task_files()``; mỗi rollout
    truyền ``run_id`` riêng nên hai rollout song song không xoá bản sao của nhau.

    Gọi nhiều lần cho cùng task/run_id là idempotent: mọi file được ghi đè bằng
    đúng nội dung ``git show <git_ref>:<file>``, không sinh thêm bản copy.

    Bản sao luôn có executor bundle (`EXECUTOR_BUNDLE`): ``.agents/bin/cc-task``
    (giữ bit thực thi), ``.agents/config/cc-routing.json`` và ``.agents/config.env``
    nếu repo gốc có. `cc-task` lấy ``ROOT = dirname($0)/../..`` nên nó ghi
    ``.agents/runs``/``.agents/state`` trong bản sao, không rò ra repo thật.
    File bundle bắt buộc thiếu thì báo lỗi trước khi ``os.replace``, nên không
    để lại bản sao nửa vời.

    Bản sao có marker ``.h2-base.json`` (``git_ref``, ``task``, ``files``) để
    ``task_files()`` nhận ra bản base đã đúng và không dựng lại. Marker bị bỏ
    qua khi so workspace với bản sạch.
    """
    spec = _spec(task_id)
    repo = Path(repo_root) if repo_root is not None else DEFAULT_REPO_ROOT
    work = Path(work_root) if work_root is not None else DEFAULT_WORK_ROOT
    ref = _resolve_ref(task_id, git_ref)
    pending = _collect(repo, task_id, spec.files, ref)
    bundle = _bundle(repo)

    dest = workspace_path(task_id, run_id, work_root=work)
    with _TASK_LOCKS[task_id]:
        dest.parent.mkdir(parents=True, exist_ok=True)
        staging = Path(tempfile.mkdtemp(prefix=f".{dest.name}.tmp-", dir=str(dest.parent)))
        try:
            for name, (data, mode) in sorted(pending.items()):
                target = staging / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(data)
                target.chmod(0o755 if mode == "100755" else 0o644)
            for rel, (data, mode) in sorted(bundle.items()):
                target = staging / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(data)
                target.chmod(mode)
            for rel in RUNTIME_DIRS:
                (staging / rel).mkdir(parents=True, exist_ok=True)
            marker = {"git_ref": ref, "task": task_id, "files": list(spec.files)}
            (staging / BASE_MARKER).write_text(
                json.dumps(marker, ensure_ascii=False, sort_keys=True) + "\n",
                encoding="utf-8",
            )
            if dest.is_dir():
                shutil.rmtree(dest)
            elif dest.exists():
                dest.unlink()
            os.replace(staging, dest)
        except BaseException:
            shutil.rmtree(staging, ignore_errors=True)
            raise
    return dest


def _read_tree(directory: Path, surface) -> dict[str, str]:
    return harness_tree.read_tree(surface, directory)


def _run_cc_task(task_md: Path, workspace: Path, *, timeout: float) -> subprocess.CompletedProcess:
    """Chạy `cc-task` trong bản sao; tách riêng để test patch được.

    `start_new_session=True` + killpg để timeout không bỏ lại process con.
    """
    executor = workspace / ".agents/bin/cc-task"
    if not executor.is_file():
        raise FileNotFoundError(f"không thấy executor {executor}")
    cmd = ["bash", str(executor), "run", str(task_md), "--role", "code"]
    proc = subprocess.Popen(
        cmd,
        cwd=str(workspace),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        start_new_session=True,
    )
    try:
        out, err = proc.communicate(timeout=timeout)
    except subprocess.TimeoutExpired:
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
        except (ProcessLookupError, PermissionError):
            proc.kill()
        try:
            out, err = proc.communicate(timeout=KILL_WAIT)
        except subprocess.TimeoutExpired:
            proc.kill()
            try:
                out, err = proc.communicate(timeout=KILL_WAIT)
            except subprocess.TimeoutExpired:
                out, err = "", ""
        raise subprocess.TimeoutExpired(cmd, timeout, output=out, stderr=err) from None
    return subprocess.CompletedProcess(cmd, proc.returncode, out, err)


def _sha256(path: Path) -> str:
    """SHA-256 của một file, đọc theo khối để không nạp cả file lớn."""
    digest = hashlib.sha256()
    with Path(path).open("rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _skipped(rel: str, skip: tuple[str, ...]) -> bool:
    """``rel`` (dạng posix) khớp một mục bị bỏ qua, hoặc nằm dưới một mục đó."""
    parts = rel.split("/")
    for item in skip:
        entry = item.strip("/")
        if not entry:
            continue
        if rel == entry or rel.startswith(entry + "/"):
            return True
        if entry in parts:
            return True
    return False


def _files_under(root: Path, skip: tuple[str, ...]) -> dict[str, Path]:
    """Map đường dẫn tương đối (posix) -> file, bỏ qua mọi mục trong ``skip``."""
    found: dict[str, Path] = {}
    base = Path(root)
    if not base.is_dir():
        return found
    for path in base.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(base).as_posix()
        if _skipped(rel, skip):
            continue
        found[rel] = path
    return found


def _changed_paths(
    workspace: Path, pristine: Path, *, skip: tuple[str, ...]
) -> list[str]:
    """Đường dẫn (posix, đã sắp xếp) khác nhau giữa workspace rollout và bản sạch.

    File chỉ có ở một bên cũng tính là đổi; so nội dung bằng SHA-256.
    """
    left = _files_under(workspace, skip)
    right = _files_under(pristine, skip)
    changed: list[str] = []
    for rel in sorted(set(left) | set(right)):
        here, there = left.get(rel), right.get(rel)
        if here is None or there is None:
            changed.append(rel)
            continue
        try:
            if _sha256(here) != _sha256(there):
                changed.append(rel)
        except OSError:
            changed.append(rel)
    return changed


def _in_scope(rel: str, scope: tuple[str, ...]) -> bool:
    """``rel`` khớp tiền tố (sau khi bỏ ``/`` thừa) của một mục trong write_scope."""
    for item in scope:
        prefix = item.strip().strip("/")
        if not prefix:
            continue
        if rel == prefix or rel.startswith(prefix + "/"):
            return True
    return False


def _run_qc(
    cmd: str, workspace: Path, *, timeout: float | None = None
) -> tuple[bool, float]:
    """Chạy một lệnh qc trong ``workspace``; trả ``(ok, sec)``, không raise.

    Timeout/OSError đều tính là lệnh fail nhưng vẫn ghi thời gian thật.
    ``start_new_session=True`` + killpg để timeout không bỏ lại process con.
    """
    limit = QC_BUDGET if timeout is None else float(timeout)
    started = time.monotonic()
    try:
        proc = subprocess.Popen(
            ["bash", "-c", cmd],
            cwd=str(workspace),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            start_new_session=True,
        )
    except OSError:
        return False, time.monotonic() - started
    try:
        proc.communicate(timeout=limit)
    except subprocess.TimeoutExpired:
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
        except (ProcessLookupError, PermissionError):
            proc.kill()
        try:
            proc.communicate(timeout=KILL_WAIT)
        except subprocess.TimeoutExpired:
            proc.kill()
            try:
                proc.communicate(timeout=KILL_WAIT)
            except subprocess.TimeoutExpired:
                pass
        return False, time.monotonic() - started
    except OSError:
        return False, time.monotonic() - started
    return proc.returncode == 0, time.monotonic() - started


def _run_checks(commands: Iterable[str], workspace: Path) -> list[dict]:
    """Chạy toàn bộ lệnh qc của một spec trong ``workspace``."""
    checks: list[dict] = []
    for cmd in commands:
        ok, sec = _run_qc(cmd, workspace)
        checks.append({"cmd": cmd, "ok": ok, "sec": sec})
    return checks


BASE_HARNESS = {
    "systemprompt.md": (
        "# Repo harness\n\n"
        "You are fixing one defect in a local Python/bash tool of this repository.\n\n"
        "Work in the provided copy. Read the task goal and write_scope, run the qc\n"
        "command from the copy root, then stop. Keep the change minimal.\n"
    ),
    "guardrails.md": (
        "- Never edit files outside write_scope; that is a failed run.\n"
        "- Never edit tests, fixtures, the qc command, or this harness to make a check pass.\n"
        "- Do not call cc-task or start another agent session.\n"
        "- No network: work from the files in the copy only.\n"
        "- If the qc command fails, report the exact command and the last error.\n"
    ),
    "tool_descriptions/tool_guidance.md": (
        "- bash: run the qc command exactly as written from the repository root.\n"
        "- python3: the copy uses Python 3.12; no third-party packages.\n"
        "- git: `git diff` shows your change; do not commit or reset.\n"
        "- grep/rg: find the code that produces the failing output before editing.\n"
    ),
    "LongTermMEMORY.md": (
        "- Every check is a shell/python command run from the repository root.\n"
        "- Test suites use `python3 -m unittest`; never rewrite assertions.\n"
        "- `/tmp` is the only other writable area; the repo itself is a copy.\n"
        "- A run that changes nothing still reports qc pass/fail honestly.\n"
    ),
}


class CodeAdapter:
    """`BenchmarkAdapter` cho 3 task code của repo này."""

    def __init__(
        self,
        root: Path | str,
        *,
        dry: bool = False,
        repo_root: Path | str | None = None,
        work_root: Path | str | None = None,
        git_ref: str | None = None,
        model: str = "deepseek/deepseek-v4.1-flash",
    ) -> None:
        self.root = Path(root).expanduser()
        self.dry = dry
        self.repo_root = Path(repo_root) if repo_root is not None else DEFAULT_REPO_ROOT
        self.work_root = Path(work_root) if work_root is not None else DEFAULT_WORK_ROOT
        self.git_ref = git_ref
        self.runs_root = self.root / "runs"
        self.substrate = OpencodeSubstrate()
        channel = ChannelSpec("opencode", model)
        self.spec = BenchSpec(
            name="repo",
            runs_root=self.runs_root,
            install_mode="workspace_agents_md",
            prompts=BenchPrompts(
                work=(
                    "fix one real defect in a small Python or shell tool of this "
                    "repository while keeping every existing check green"
                ),
                domain_word="repository",
                inv_levers="keep the change minimal and inside the declared files",
                dom_levers="the repository runs on python3 and bash with no network",
                yardstick="the task's own check command must pass from the root",
                deliverable_word="patch",
                domain_guidance="Run the check command from the repository root before reporting.",
                selection_checks="Does the patch fix the defect without touching tests?",
                selection_lead="Pick the patch that fixes the defect with the smallest diff.",
            ),
            channels={"proposer": channel, "selector": channel},
            leak_globs=("reference_answer.txt",),
            allow_subagents=False,
        )
        self.cost_usd = 0.0
        self._base_dir: Path | None = None
        self._counted_runs: set[str] = set()

    # -- seam ---------------------------------------------------------------
    def tasks(self, split: str = "all") -> list[str]:
        return list(TASK_IDS)

    def domain_of(self, task_id: str) -> str:
        return "repo"

    def task_prompt(self, task_id: str) -> str:
        return _spec(task_id).goal

    def task_files(self, task_id: str) -> Path:
        """Bản base của task; dựng lại chỉ khi marker không khớp mốc/danh sách file.

        Các stage bằng chứng gọi phương thức này song song, nên bản base đã đúng
        được trả ngay: dựng lại giữa lúc stage khác đang ``rglob`` sẽ làm nó
        ``FileNotFoundError`` (thư mục bị ``rmtree`` rồi ``os.replace``).
        Khoá theo task chỉ để 4 thread gọi cùng lúc dựng đúng một lần.
        """
        spec = _spec(task_id)
        ref = _resolve_ref(task_id, self.git_ref)
        dest = workspace_path(task_id, None, work_root=self.work_root)
        with _TASK_LOCKS[task_id]:
            if _base_is_current(task_id, dest, ref):
                return dest
            return prepare_workspace(
                spec.task_id,
                repo_root=self.repo_root,
                work_root=self.work_root,
                git_ref=self.git_ref,
            )

    def base_harness(self) -> Path:
        base = self.root / "base"
        if self._base_dir is not None and base == self._base_dir:
            return base
        harness_tree.write_tree(
            self.substrate.surface(), dict(BASE_HARNESS), base, stubs=False
        )
        self._base_dir = base
        return base

    def validate_tree(self, harness: Mapping[str, str]) -> None:
        problems = []
        for rel in self.substrate.surface().always_on:
            text = harness.get(rel, "") if hasattr(harness, "get") else ""
            if not str(text).strip():
                problems.append(f"thiếu hoặc rỗng: {rel}")
        if "scripts/README.md" in harness:
            problems.append("scripts/README.md là stub, không được nằm trong harness")
        if problems:
            raise ValueError("Harness không hợp lệ: " + "; ".join(problems))

    def execute(
        self,
        task_id: str,
        harness_dir: Path | None,
        run_id: str,
        *,
        timeout: int | None = None,
        dry: bool | None = None,
    ) -> Path:
        spec = _spec(task_id)
        use_dry = self.dry if dry is None else bool(dry)
        run_dir = self.root / "executions" / run_id
        run_dir.mkdir(parents=True, exist_ok=True)

        if use_dry:
            (run_dir / "answer.txt").write_text("", encoding="utf-8")
            (run_dir / "trajectory.md").write_text(
                f"[DRY] task={task_id} run_id={run_id} harness={harness_dir or 'base'}\n",
                encoding="utf-8",
            )
            return run_dir

        with _TASK_LOCKS[task_id]:
            workspace = workspace_path(task_id, run_id, work_root=self.work_root)
            task_md = run_dir / "task.md"
            try:
                workspace = prepare_workspace(
                    task_id,
                    repo_root=self.repo_root,
                    work_root=self.work_root,
                    git_ref=self.git_ref,
                    run_id=run_id,
                )
                task_md.write_text(self._compose_task(spec, harness_dir), encoding="utf-8")
            except (PrepareError, ValueError, OSError) as exc:
                self._write_failure(
                    run_dir, workspace, f"{type(exc).__name__}: {exc}"
                )
                return run_dir

            base_limit = DEFAULT_TIMEOUT if timeout is None else int(timeout)
            limit = base_limit + QC_BUDGET
            runs_before = self._run_names(workspace)

            try:
                done = _run_cc_task(task_md, workspace, timeout=limit)
            except subprocess.TimeoutExpired as exc:
                self._write_failure(
                    run_dir,
                    workspace,
                    f"timeout sau {limit}s (cc-task {base_limit}s + qc {QC_BUDGET}s): {exc}",
                    stdout=exc.stdout,
                    stderr=exc.stderr,
                )
                return run_dir
            except (OSError, subprocess.SubprocessError) as exc:
                self._write_failure(run_dir, workspace, f"{type(exc).__name__}: {exc}")
                return run_dir

            log = (
                f"$ bash .agents/bin/cc-task run {task_md.name} --role code\n"
                f"rc={done.returncode}\n--- stdout ---\n{done.stdout or ''}\n"
                f"--- stderr ---\n{done.stderr or ''}\n"
            )
            (run_dir / "cc-task.log").write_text(log, encoding="utf-8")
            self._absorb_cost(workspace, runs_before)

            result = self._latest_result(workspace, exclude=runs_before)
            if done.returncode == 0 and result is not None:
                text = result.read_text(encoding="utf-8", errors="replace")
                (run_dir / "answer.txt").write_text(text, encoding="utf-8")
                (run_dir / "trajectory.md").write_text(
                    f"[ACTION] bash .agents/bin/cc-task run {task_md.name} --role code\n"
                    f"[OBSERVATION] rc=0, RESULT.md {len(text)} ký tự\n\n{text}\n",
                    encoding="utf-8",
                )
            else:
                (run_dir / "trajectory.md").write_text(
                    f"[ERROR] cc-task rc={done.returncode}; không có RESULT.md dùng được\n"
                    f"{log}",
                    encoding="utf-8",
                )
            return run_dir

    def delivered(self, run_dir: Path) -> bool:
        return (Path(run_dir) / "answer.txt").is_file()

    def trajectory(self, run_dir: Path, obs_trunc: int = 50_000) -> str:
        path = Path(run_dir) / "trajectory.md"
        if not path.is_file():
            return ""
        text = path.read_text(encoding="utf-8", errors="replace")
        return text[: max(0, int(obs_trunc))]

    def deliverable_text(self, run_dir: Path) -> str:
        path = Path(run_dir) / "answer.txt"
        if not path.is_file():
            return ""
        return path.read_text(encoding="utf-8", errors="replace")

    def deliverable_files(self, run_dir: Path) -> dict[str, str]:
        return {"answer.txt": self.deliverable_text(run_dir)}

    def score(self, run_dir: Path, task_id: str) -> dict | None:
        """Chấm một rollout: chạy qc trong bản sao rồi so với mốc trên ``HEAD``.

        Trả dict đúng khoá `judge` đọc (``n_passed``, ``n_criteria``,
        ``all_pass``, ``score``, ``signals``, ``checks``,
        ``baseline_checks``, ``changed_paths``). Không chấm được (thiếu
        workspace, sai task, lỗi dựng bản sao) thì trả ``None``: judge coi là
        fail chứ không phải 0 điểm.
        """
        try:
            spec = _spec(task_id)
            run_id = Path(run_dir).name
            workspace = workspace_path(task_id, run_id, work_root=self.work_root)
        except (OSError, ValueError):
            return None
        if not workspace.is_dir():
            return None

        # So lint TRƯỚC khi chạy qc: qc của task có thể tự ghi file trong workspace.
        lint_error = ""
        changed: list[str] = []
        lint_clean = False
        try:
            pristine = prepare_workspace(
                spec.task_id,
                repo_root=self.repo_root,
                work_root=self.root / "lint-work",
                git_ref=spec.git_ref,
                run_id=f"{run_id}-lint",
            )
            changed = _changed_paths(workspace, pristine, skip=COMPARE_SKIP)
            lint_clean = all(_in_scope(rel, spec.write_scope) for rel in changed)
        except (OSError, ValueError, PrepareError) as exc:
            lint_error = f"{type(exc).__name__}: {exc}"

        checks = _run_checks(spec.qc, workspace)

        baseline_error = ""
        try:
            baseline = self._baseline_checks(spec)
        except (OSError, ValueError, PrepareError) as exc:
            baseline = []
            baseline_error = f"{type(exc).__name__}: {exc}"

        probe_passed = sum(1 for check in checks if check["ok"])
        base_passed = sum(1 for check in baseline if check.get("ok"))
        probe_sec = sum(float(check["sec"]) for check in checks)
        base_sec = sum(float(check["sec"]) for check in baseline)

        time_ratio_fallback = False
        if base_sec > 0:
            time_ratio = probe_sec / base_sec
        elif probe_sec <= 0:
            time_ratio = 1.0
        else:
            time_ratio = BASELINE_FALLBACK_RATIO
            time_ratio_fallback = True

        signals = {
            "tests_pass": all(check["ok"] for check in checks),
            "no_regression": probe_passed >= base_passed,
            "time_ratio": time_ratio,
            "lint_clean": lint_clean,
        }
        try:
            raw = verify_code.score(signals)
        except (KeyError, TypeError, ValueError):
            return None

        result: dict = {
            "n_passed": int(round(raw)),
            "n_criteria": 10,
            "all_pass": raw >= 10.0,
            "score": raw,
            "signals": signals,
            "checks": checks,
            "baseline_checks": baseline,
            "changed_paths": changed,
        }
        if baseline_error:
            result["baseline_error"] = baseline_error
        if lint_error:
            result["lint_error"] = lint_error
        if time_ratio_fallback:
            result["time_ratio_fallback"] = True
        return result

    # -- nội bộ -------------------------------------------------------------
    def _baseline_checks(self, spec: TaskSpec) -> list[dict]:
        """Chạy qc trên bản sao sạch ở ``HEAD``; cache JSON để không chạy lại."""
        cache = self.root / "baseline" / f"{spec.task_id}.json"
        if cache.is_file():
            try:
                payload = json.loads(cache.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                payload = None
            if (
                isinstance(payload, dict)
                and payload.get("git_ref") == BASELINE_REF
                and isinstance(payload.get("checks"), list)
            ):
                return payload["checks"]

        workspace = prepare_workspace(
            spec.task_id,
            repo_root=self.repo_root,
            work_root=self.root / "baseline-work",
            git_ref=BASELINE_REF,
            run_id="__baseline__",
        )
        checks = _run_checks(spec.qc, workspace)
        payload = {
            "checks": checks,
            "git_ref": BASELINE_REF,
            "created": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
        try:
            cache.parent.mkdir(parents=True, exist_ok=True)
            cache.write_text(
                json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
        except OSError:
            pass
        return checks

    def _compose_task(self, spec: TaskSpec, harness_dir: Path | None) -> str:
        surface = self.substrate.surface()
        source = Path(harness_dir) if harness_dir is not None else self.base_harness()
        tree = _read_tree(source, surface)
        self.validate_tree(tree)
        lines = [
            "<!-- meta",
            "role=code",
            f"timeout_min={spec.timeout_min}",
            *[f"write_scope={item}" for item in spec.write_scope],
            *[f"qc={item}" for item in spec.qc],
            "-->",
            "",
            "# Harness (always-on)",
            "",
            harness_tree.always_on_text(surface, tree).strip(),
            "",
            f"# Nhiệm vụ: {spec.task_id}",
            "",
            spec.goal,
            "",
            "## write_scope",
            "",
            *[f"- `{item}`" for item in spec.write_scope],
            "",
            "## qc",
            "",
            *[f"- `{item}`" for item in spec.qc],
            "",
            "## File gốc",
            "",
            *[f"- `{item}`" for item in spec.files],
            "",
            "Kết thúc bằng khối `## RESULT` ngắn: đã sửa gì, qc pass/fail, còn thiếu gì.",
            "",
        ]
        return "\n".join(lines)

    def _run_names(self, workspace: Path) -> set[str]:
        runs = workspace / ".agents/runs"
        if not runs.is_dir():
            return set()
        return {p.name for p in runs.iterdir() if p.is_dir()}

    def _latest_result(self, workspace: Path, *, exclude: set[str]) -> Path | None:
        runs = workspace / ".agents/runs"
        if not runs.is_dir():
            return None
        results = [
            p
            for p in runs.glob("*/RESULT.md")
            if p.is_file() and p.parent.name not in exclude
        ]
        if not results:
            return None
        return max(results, key=lambda p: p.stat().st_mtime_ns)

    def _absorb_cost(self, workspace: Path, exclude: set[str]) -> None:
        runs = workspace / ".agents/runs"
        if not runs.is_dir():
            return
        metas = [
            p
            for p in runs.glob("*/meta.json")
            if p.is_file() and p.parent.name not in exclude
        ]
        if not metas:
            return
        newest = max(metas, key=lambda p: p.stat().st_mtime_ns)
        key = str(newest)
        if key in self._counted_runs:
            return
        try:
            payload = json.loads(newest.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return
        self._counted_runs.add(key)
        try:
            self.cost_usd += float(payload.get("cost_usd") or 0.0)
        except (TypeError, ValueError):
            return

    def _write_failure(
        self,
        run_dir: Path,
        workspace: Path,
        error: str,
        *,
        stdout: str | bytes | None = None,
        stderr: str | bytes | None = None,
    ) -> None:
        def text(value: str | bytes | None) -> str:
            if value is None:
                return ""
            if isinstance(value, bytes):
                return value.decode("utf-8", "replace")
            return str(value)

        log = (
            f"$ bash .agents/bin/cc-task (cwd={workspace})\n"
            f"{error}\n--- stdout ---\n{text(stdout)}\n--- stderr ---\n{text(stderr)}\n"
        )
        (run_dir / "cc-task.log").write_text(log, encoding="utf-8")
        (run_dir / "trajectory.md").write_text(f"[ERROR] {error}\n{log}", encoding="utf-8")
