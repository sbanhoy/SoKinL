"""Proposer gọi Command-Code API (DeepSeek V4.1 Flash) cho Harness^2.

Lớp `LLMProposer` cắm vào seam `harness2.core.proposer.Proposer`: cùng kiểu
`Reply`, cùng `audit_dir`/`attempts`, nhưng thay vì chạy OpenCode/Claude CLI thì
gọi thẳng endpoint chat completions của Command Code.

Chỉ stdlib. Hai hàm parse thuần (`parse_choice`, `parse_edits`) giữ đúng khuôn
đầu ra của upstream trong `harness2/core/selection.py`; `cost_of` tính tiền từ
`.agents/config/cc-routing.json`. `call` không bao giờ ném exception ra ngoài:
mọi lỗi mạng/HTTP/JSON đều thành `Reply(ok=False, error=...)`.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import tempfile
import time
import urllib.error
import urllib.request
import uuid
from collections.abc import Mapping
from pathlib import Path
from typing import Any

from harness2.core.proposer import Proposer, Reply
from harness2.core.spec import ChannelSpec

__all__ = [
    "ENDPOINT",
    "MODEL",
    "MAX_TOKENS",
    "REASONING_EFFORT",
    "TIMEOUT_S",
    "USER_AGENT",
    "ACCEPT",
    "CHANNEL",
    "CMD_ENV_FILE",
    "ROUTING_FILE",
    "AUDIT_DIR",
    "SYSTEM_PROPOSE",
    "FILE_HEADER",
    "FILE_FOOTER",
    "LLMProposer",
    "cost_of",
    "parse_choice",
    "parse_edits",
    "parse_files",
    "materialise",
]

#: Repo này (…/tools/harness2/proposer_llm.py -> …).
REPO_ROOT = Path(__file__).resolve().parents[2]

ENDPOINT = "https://api.commandcode.ai/provider/v1/chat/completions"
MODEL = "deepseek/deepseek-v4.1-flash"
MAX_TOKENS = 16_000
TIMEOUT_S = 120

#: Model luôn suy luận và tính `reasoning_tokens` vào `completion_tokens`; không
#: hạ mức này thì `max_tokens` bị ăn hết, `content` rỗng, `finish_reason=length`.
#: `"none"` bị API trả 400 — đừng dùng.
REASONING_EFFORT = "low"

#: Cloudflare chặn request không có User-Agent (HTTP 403, error code 1010).
USER_AGENT = "command-code/1.3 (dsh)"

#: Kiểu nội dung mong đợi ở reply.
ACCEPT = "application/json"

#: Nhãn kênh ghi vào `Reply.channel`.
CHANNEL = "commandcode"

#: File key API; đổi được khi test để không đọc file thật.
CMD_ENV_FILE = REPO_ROOT / ".agents/state/cmdcode.env"

#: Bảng giá model; thiếu file hoặc JSON hỏng thì coi như không có giá.
ROUTING_FILE = REPO_ROOT / ".agents/config/cc-routing.json"

#: Thư mục ghi audit cho mọi lần gọi nhánh propose; test monkey-patch được.
AUDIT_DIR = Path(tempfile.gettempdir()) / "h2-proposer"

#: Message system cho nhánh propose: upstream hay dặn "sửa file trên đĩa", model
#: không có công cụ nên phải nói rõ cách duy nhất để đề xuất là khối FILE.
SYSTEM_PROPOSE = (
    "Bạn KHÔNG có công cụ, KHÔNG sửa được file trên đĩa.\n"
    "Cách duy nhất để đề xuất là trả về nội dung đầy đủ của từng file trong khối "
    "`=== FILE: <relpath> === ... === END FILE ===`.\n"
    "Bỏ qua mọi hướng dẫn yêu cầu sửa file trên đĩa; khối `<edits>` vẫn nên có "
    "nhưng KHÔNG thay thế khối FILE.\n"
    "Nếu không có khối FILE nào, đề xuất coi như thất bại."
)

#: Trần ký tự nội dung context nối vào prompt.
CONTEXT_MAX_CHARS = 60_000

#: Trần số dòng liệt kê file trong context.
CONTEXT_MAX_FILES = 100

#: Mốc khối file trong reply propose: mở, đóng, và nhãn trong prompt.
FILE_HEADER = "=== FILE: <relpath> ==="
FILE_FOOTER = "=== END FILE ==="

_CHOICE = re.compile(r"```choice\s*\n?\s*([A-Za-z0-9_-]+)\s*\n?\s*```", re.S)
_EDITS = re.compile(r"<edits>(.*?)</edits>", re.S)
_EDIT_LINE = re.compile(r"^(component|change)\s*:\s*(.*)$", re.I)
_FILE_HEAD = re.compile(r"^===\s*FILE:\s*(.*?)\s*===\s*$", re.I)
_FILE_END = re.compile(r"^===\s*END\s+FILE\s*===\s*$", re.I)


def parse_files(text: str) -> dict[str, str]:
    """Các khối `=== FILE: rel ===` … `=== END FILE ===` -> {rel: nội dung}.

    Khối thiếu mốc đóng, relpath rỗng hoặc text không phải chuỗi đều bị bỏ. Không ném.
    """
    if not isinstance(text, str):
        return {}
    files: dict[str, str] = {}
    rel: str | None = None
    body: list[str] = []
    for raw in text.splitlines():
        match = _FILE_HEAD.match(raw.strip())
        if match is not None:
            name = match.group(1).strip()
            rel = name or None
            body = []
            continue
        if _FILE_END.match(raw.strip()):
            if rel:
                files[rel] = "\n".join(body)
            rel = None
            body = []
            continue
        if rel is not None:
            body.append(raw)
    return files


def materialise(
    harness_dir: Path, files: Mapping[str, str], dest: Path
) -> Path:
    """Copy `harness_dir` sang `dest` rồi ghi đè/thêm `files`; trả `dest`.

    Bỏ `__pycache__`. Relpath tuyệt đối, rỗng hoặc chứa `..` bị bỏ qua để không ghi
    ra ngoài `dest`. Lỗi đọc/ghi để `OSError` nổi lên cho `call` bắt.
    """
    dest = Path(dest)
    dest.mkdir(parents=True, exist_ok=True)

    src = Path(harness_dir)
    if src.is_dir():
        for path in sorted(p for p in src.rglob("*") if p.is_file()):
            rel = path.relative_to(src)
            if "__pycache__" in rel.parts:
                continue
            target = dest / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, target)

    for name, content in files.items():
        safe = _safe_rel(name)
        if safe is None:
            continue
        target = dest / safe
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")

    return dest


def _safe_rel(name: str) -> Path | None:
    """Relpath an toàn trong `dest`; tuyệt đối/rỗng/có `..` thì None."""
    if not isinstance(name, str):
        return None
    rel = name.strip().replace("\\", "/")
    if not rel:
        return None
    path = Path(rel)
    if path.is_absolute() or rel.startswith("/"):
        return None
    if any(part == ".." for part in path.parts):
        return None
    return path


def parse_choice(text: str) -> str | None:
    """Token trong khối ```choice``` đầu tiên; không có/rỗng/rác thì None."""
    if not isinstance(text, str):
        return None
    match = _CHOICE.search(text)
    if match is None:
        return None
    token = match.group(1).strip()
    return token or None


def parse_edits(text: str) -> list[tuple[str, str]]:
    """Các cặp (component, change) trong mọi khối `<edits>`; lỗi cấu trúc thì bỏ cụm."""
    if not isinstance(text, str):
        return []
    pairs: list[tuple[str, str]] = []
    for block in _EDITS.findall(text):
        component: str | None = None
        for raw in block.splitlines():
            match = _EDIT_LINE.match(raw.strip())
            if match is None:
                continue
            key, value = match.group(1).lower(), match.group(2).strip()
            if key == "component":
                component = value or None
            elif component is not None and value:
                pairs.append((component, value))
                component = None
    return pairs


def cost_of(
    routing: dict[str, Any],
    model_id: str,
    usage: dict[str, Any],
    *,
    peak: bool,
) -> float:
    """Tiền USD của một lần gọi, làm tròn 4 chữ số; model lạ/thiếu giá thì 0.0."""
    models = routing.get("models") if isinstance(routing, dict) else None
    entry = models.get(model_id) if isinstance(models, dict) else None
    if not isinstance(entry, dict):
        return 0.0
    peak_price = entry.get("peak_price")
    price = peak_price if (peak and isinstance(peak_price, list)) else entry.get("price")
    if not isinstance(price, list) or len(price) < 3:
        return 0.0
    try:
        rates = [float(price[0]), float(price[1]), float(price[2])]
        counts = [
            _count(usage, "inputTokens"),
            _count(usage, "outputTokens"),
            _count(usage, "cacheReadTokens"),
        ]
    except (TypeError, ValueError):
        return 0.0
    total = (counts[0] * rates[0] + counts[1] * rates[1] + counts[2] * rates[2]) / 1_000_000
    return round(total, 4)


def _count(usage: dict[str, Any], key: str) -> float:
    """Số token theo khoá, thiếu hoặc không phải số thì 0."""
    if not isinstance(usage, dict):
        return 0.0
    value = usage.get(key)
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return 0.0
    return float(value)


def _peak_now() -> bool:
    """Giờ cao điểm theo giờ máy: thứ 2..6, 8h–11h hoặc 13h–17h."""
    now = time.localtime()
    if now.tm_wday >= 5:
        return False
    return 8 <= now.tm_hour < 11 or 13 <= now.tm_hour < 17


def _api_key() -> str:
    """Key theo thứ tự: env `CMD_API_KEY`, rồi `CMD_ENV_FILE`."""
    key = os.environ.get("CMD_API_KEY", "").strip()
    if key:
        return key
    try:
        text = Path(CMD_ENV_FILE).read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""
    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith("export "):
            line = line[len("export ") :].strip()
        if not line.startswith("CMD_API_KEY="):
            continue
        value = line.partition("=")[2].strip().strip("'\"")
        if value:
            return value
    return ""


def _routing() -> dict[str, Any]:
    """Đọc bảng giá đã cấu hình; lỗi đọc/JSON thì trả {} để `cost_of` ra 0.0."""
    try:
        payload = json.loads(Path(ROUTING_FILE).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return payload if isinstance(payload, dict) else {}


def _usage(payload: dict[str, Any]) -> dict[str, float]:
    """Map usage của OpenAI sang khoá mà `cost_of` dùng."""
    usage = payload.get("usage") if isinstance(payload, dict) else None
    if not isinstance(usage, dict):
        return {}
    details = usage.get("prompt_tokens_details")
    cached = details.get("cached_tokens") if isinstance(details, dict) else None
    if cached is None:
        cached = usage.get("cached_tokens")
    return {
        "inputTokens": _count(usage, "prompt_tokens"),
        "outputTokens": _count(usage, "completion_tokens"),
        "cacheReadTokens": cached if isinstance(cached, (int, float)) else 0.0,
    }


def _context_text(context_dir: Path | str | None) -> str:
    """Danh sách file + nội dung .md/.txt/.json của `context_dir`, có trần ký tự."""
    if not context_dir:
        return ""
    root = Path(context_dir)
    if not root.is_dir():
        return ""
    try:
        files = sorted(p for p in root.rglob("*") if p.is_file())
    except OSError:
        return ""
    rels = [p.relative_to(root).as_posix() for p in files]
    parts: list[str] = []
    if rels:
        parts.append("# FILES\n" + "\n".join(rels[:CONTEXT_MAX_FILES]))
    budget = CONTEXT_MAX_CHARS
    blocks: list[str] = []
    for path, rel in zip(files, rels):
        if path.suffix.lower() not in (".md", ".txt", ".json"):
            continue
        header = f"--- {rel} ---\n"
        if len(header) >= budget:
            break
        try:
            body = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        body = body[: budget - len(header)]
        blocks.append(header + body)
        budget -= len(header) + len(body)
        if budget <= 0:
            break
    if blocks:
        parts.append("# CONTENTS\n" + "".join(blocks))
    return "\n\n".join(parts)


class LLMProposer(Proposer):
    """Proposer gọi Command-Code API; mọi lỗi trả `Reply(ok=False)`, không ném."""

    def __init__(self, spec: ChannelSpec | None = None) -> None:
        super().__init__(spec=spec or ChannelSpec(kind="opencode", model=MODEL))

    def call(
        self,
        mission: str,
        context_dir: Path | str | None,
        label: str,
        *,
        system: str = "",
        timeout: int | None = None,
        max_attempts: int | None = None,
        harvest: str | None = None,
        **kw: Any,
    ) -> Reply:
        """Một lần gọi chat completions và trả `Reply`.

        `harvest` khác None là nhánh propose: reply phải chứa các khối
        `=== FILE: rel ===`, adapter ghi chúng ra thư mục tạm và trả qua
        `Reply.workspace` để upstream đọc lại. `harvest` None (select/experience)
        giữ nguyên hành vi cũ, `workspace=None`.
        """
        started = time.time()
        prompt = _user_prompt(mission, context_dir, harvest=harvest)
        key = _api_key()
        if not key:
            error = "thiếu CMD_API_KEY"
            return self._fail(
                label,
                error,
                started,
                audit=_audit(label, prompt, harvest, None, error, ""),
            )

        messages: list[dict[str, str]] = []
        if harvest is not None:
            messages.append({"role": "system", "content": SYSTEM_PROPOSE})
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        body = json.dumps(
            {
                "model": MODEL,
                "messages": messages,
                "max_tokens": MAX_TOKENS,
                "reasoning_effort": REASONING_EFFORT,
            }
        ).encode("utf-8")
        request = urllib.request.Request(
            ENDPOINT,
            data=body,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": ACCEPT,
                "Authorization": f"Bearer {key}",
                "CommandCode-Session-Id": str(uuid.uuid4()),
                "Content-Type": "application/json",
            },
            method="POST",
        )
        limit = float(timeout or TIMEOUT_S)
        try:
            with urllib.request.urlopen(request, timeout=limit) as response:
                raw = response.read()
        except urllib.error.HTTPError as exc:
            error = f"HTTPError: {exc.code} {_snippet(exc.read())}"
            return self._fail(
                label,
                error,
                started,
                audit=_audit(label, prompt, harvest, None, error, ""),
            )
        except Exception as exc:  # URLError, timeout, OSError, lỗi transport khác
            error = f"{type(exc).__name__}: {exc}"
            return self._fail(
                label,
                error,
                started,
                audit=_audit(label, prompt, harvest, None, error, ""),
            )

        try:
            payload = json.loads(raw or b"{}")
            choice = payload["choices"][0]
            content = choice["message"]["content"]
            finish_reason = choice.get("finish_reason")
        except (ValueError, KeyError, IndexError, TypeError) as exc:
            error = f"{type(exc).__name__}: {exc}"
            return self._fail(
                label,
                error,
                started,
                audit=_audit(label, prompt, harvest, None, error, ""),
            )

        raw_text = content if isinstance(content, str) else ""
        audit = _audit(label, prompt, harvest, finish_reason, "", raw_text)
        cost = cost_of(_routing(), MODEL, _usage(payload), peak=_peak_now())
        if not isinstance(content, str) or not content.strip():
            if finish_reason == "length":
                return self._fail(
                    label,
                    "reply cụt: hết max_tokens "
                    f"({MAX_TOKENS}) trước khi có nội dung"
                    f" (finish_reason={finish_reason})",
                    started,
                    cost_usd=cost,
                    audit=audit,
                )
            return self._fail(
                label,
                f"reply rỗng (finish_reason={finish_reason})",
                started,
                cost_usd=cost,
                audit=audit,
            )

        workspace: Path | None = None
        if harvest is not None:
            blocks = parse_files(content)
            if not blocks:
                return self._fail(
                    label,
                    "reply không có khối === FILE: === "
                    f"(finish_reason={finish_reason}): {content[:120]}",
                    started,
                    cost_usd=cost,
                    audit=audit,
                )
            dest = Path(tempfile.mkdtemp(prefix="h2propose-"))
            try:
                workspace = materialise(_harness_dir(context_dir), blocks, dest)
            except OSError as exc:
                return self._fail(
                    label,
                    f"ghi workspace lỗi: {exc}",
                    started,
                    cost_usd=cost,
                    audit=audit,
                )

        reply = Reply(
            label=label,
            text=content,
            ok=True,
            cost_usd=cost,
            wall_s=round(time.time() - started, 2),
            attempts=1,
            channel=CHANNEL,
            workspace=workspace,
            audit=audit,
        )
        self._calls.append(reply)
        return reply

    def _fail(
        self,
        label: str,
        error: str,
        started: float,
        *,
        cost_usd: float = 0.0,
        audit: Path | None = None,
    ) -> Reply:
        reply = Reply(
            label=label,
            text="",
            ok=False,
            cost_usd=cost_usd,
            wall_s=round(time.time() - started, 2),
            attempts=1,
            channel=CHANNEL,
            error=error,
            audit=audit,
        )
        self._calls.append(reply)
        return reply


def _user_prompt(
    mission: str,
    context_dir: Path | str | None,
    *,
    harvest: str | None = None,
) -> str:
    """Prompt user: mission + context, kèm chỉ dẫn khối FILE khi là nhánh propose."""
    context = _context_text(context_dir)
    text = f"{mission}\n\n{context}" if context else mission
    if harvest is None:
        return text
    files_text = _harness_text(_harness_dir(context_dir))
    prompt = text + "\n\n" + _FILES_INSTRUCTIONS
    return prompt + ("\n\n" + files_text if files_text else "")


def _harness_dir(context_dir: Path | str | None) -> Path:
    """`<context_dir>/harness` nếu có thư mục con đó, ngược lại chính `context_dir`."""
    if not context_dir:
        return REPO_ROOT / "__khong_co_harness__"
    root = Path(context_dir)
    nested = root / "harness"
    return nested if nested.is_dir() else root


def _harness_text(harness_dir: Path, limit: int = CONTEXT_MAX_CHARS) -> str:
    """Danh sách + nội dung mọi file trong thư mục harness, có trần ký tự."""
    root = Path(harness_dir)
    if not root.is_dir():
        return ""
    try:
        files = sorted(
            p
            for p in root.rglob("*")
            if p.is_file() and "__pycache__" not in p.parts
        )
    except OSError:
        return ""
    rels = [p.relative_to(root).as_posix() for p in files]
    parts: list[str] = []
    if rels:
        parts.append("# HARNESS FILES\n" + "\n".join(rels[:CONTEXT_MAX_FILES]))
    budget = limit
    blocks: list[str] = []
    for path, rel in zip(files, rels):
        header = f"--- {rel} ---\n"
        if len(header) >= budget:
            break
        try:
            body = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        body = body[: budget - len(header)]
        blocks.append(header + body)
        budget -= len(header) + len(body)
        if budget <= 0:
            break
    if blocks:
        parts.append("# HARNESS CONTENTS\n" + "".join(blocks))
    return "\n\n".join(parts)


_FILES_INSTRUCTIONS = (
    "# CÁCH TRẢ LỜI (bắt buộc)\n"
    "Trả về toàn bộ nội dung của từng file bạn sửa hoặc thêm, mỗi file đúng 3 phần:\n\n"
    f"{FILE_HEADER}\n"
    "(toàn bộ nội dung file, giữ nguyên xuống dòng)\n"
    f"{FILE_FOOTER}\n\n"
    "- `relpath` là đường dẫn tương đối so với thư mục harness (ví dụ "
    "`systemprompt.md`, `tool_descriptions/tool_guidance.md`).\n"
    "- Chỉ trả các file bạn đổi; file không nhắc tới sẽ được giữ nguyên.\n"
    "- Không kèm lời giải thích nào khác ngoài các khối file."
)


def _audit(
    label: str,
    prompt: str,
    harvest: str | None,
    finish_reason: str | None,
    error: str,
    reply_text: str,
) -> Path | None:
    """Ghi prompt + finish_reason + lỗi + reply thô ra `AUDIT_DIR`; lỗi ghi thì None.

    Chỉ ghi cho nhánh propose (`harvest` khác None). Không bao giờ ném: audit hỏng
    không được làm hỏng `call`.
    """
    if harvest is None:
        return None
    stamp = time.strftime("%Y%m%d-%H%M%S")
    safe = re.sub(r"[^A-Za-z0-9_.-]+", "-", str(label)).strip("-") or "propose"
    text = (
        "# PROPOSER AUDIT\n\n"
        f"- label: {label}\n"
        f"- harvest: {harvest}\n"
        f"- finish_reason: {finish_reason}\n"
        f"- error: {error}\n\n"
        "## USER PROMPT\n\n"
        f"{prompt}\n\n"
        "## RAW REPLY\n\n"
        f"{reply_text}\n"
    )
    try:
        target_dir = Path(AUDIT_DIR)
        target_dir.mkdir(parents=True, exist_ok=True)
        path = target_dir / f"{safe}-{stamp}.md"
        path.write_text(text, encoding="utf-8")
    except OSError:
        return None
    return path


def _snippet(raw: Any, limit: int = 300) -> str:
    if isinstance(raw, bytes):
        text = raw.decode("utf-8", "replace")
    else:
        text = str(raw or "")
    return text[:limit]
