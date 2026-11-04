#!/usr/bin/env python3
"""review-gemini.py — reviewer AI cho SoKinL studio bằng Gemini local (agy, 2 account xoay vòng).

    python3 tools/review-gemini.py <packet.md>      # cwd = thư mục project

- Không gọi API trả tiền: chạy `agy` (Antigravity CLI) headless, quota free của 2 account Google.
- Account: chọn qua `.agents/bin/gem_cred.py select` → `write` (nạp chứng thư vào keychain),
  lỗi/hết quota thì đánh cooldown và thử account kế.
- In JSON verdict ra stdout để `app/reviewer.mjs` parse; log ra stderr.
"""
from __future__ import annotations

import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import time

WORKSPACE = pathlib.Path(__file__).resolve().parent.parent
AGY = os.environ.get("GEM_AGY_PATH", "/Applications/Gemini.app/Contents/Helpers/agy")
CRED = WORKSPACE / ".agents" / "bin" / "gem_cred.py"
PY = sys.executable or "python3"
MODEL = os.environ.get("REVIEW_GEMINI_MODEL", "")  # rỗng = auto (nhanh hơn bản -high)
EFFORT = os.environ.get("REVIEW_GEMINI_EFFORT", "")
TIMEOUT = int(os.environ.get("REVIEW_TIMEOUT_S", "180"))
MAX_ACCOUNTS = int(os.environ.get("REVIEW_ACCOUNTS", "2"))

SYSTEM = """Bạn là reviewer độc lập cho video dọc 1080x1920 (TikTok/Reels).
Bạn nhận packet: mô tả cảnh, lời thoại, thời lượng, số liệu QC và (nếu có) ảnh frame.
Soi 4 thứ: (1) chữ tràn/che/khuất vùng an toàn 320px dưới; (2) số liệu/nhãn tự mâu thuẫn;
(3) tiếng Việt sai chính tả/dấu; (4) claim không có chứng cứ (bịa số, bịa nguồn).
Quy tắc: KHÔNG đọc/khám phá file nào khác ngoài packet và các ảnh được liệt kê (đừng quét repo,
đừng chạy lệnh) — chỉ đọc packet + ảnh rồi kết luận ngay trong 1 lượt. Nếu có ảnh thì PHẢI mở ảnh xem trước.
CHỈ trả về đúng một JSON object, không text ngoài JSON:
{"verdict":"pass"|"fail","notes":"<=400 ký tự","defects":["..."]}"""

SCHEMA = {
    "type": "object",
    "properties": {
        "verdict": {"type": "string", "enum": ["pass", "fail"]},
        "notes": {"type": "string"},
        "defects": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["verdict", "notes"],
    "additionalProperties": False,
}


def log(msg: str) -> None:
    sys.stderr.write(f"[review-gemini] {msg}\n")


def find_images(text: str, cwd: pathlib.Path) -> list[str]:
    out: list[str] = []
    for m in re.finditer(r"(?:^|[\s(\"'`\[])([A-Za-z0-9_\-./]+\.(?:png|jpe?g|webp))", text, re.I):
        rel = m.group(1)
        if rel in out:
            continue
        p = (cwd / rel).resolve()
        try:
            if p.is_file() and p.stat().st_size < 6 * 1024 * 1024:
                out.append(rel)
        except OSError:
            continue
        if len(out) >= 4:
            break
    return out


def cred(*args: str) -> str:
    try:
        r = subprocess.run([PY, str(CRED), *args], capture_output=True, text=True, timeout=90)
        return (r.stdout or "").strip()
    except Exception as exc:  # noqa: BLE001
        log(f"gem_cred {args[0]} lỗi: {exc}")
        return ""


KC_LOCK = WORKSPACE / ".agents" / ".locks" / "keychain"


def kc_acquire(timeout: int = 120) -> bool:
    """Giữ khoá keychain giống gem-task để không đè chứng thư khi worker khác đang chạy."""
    KC_LOCK.parent.mkdir(parents=True, exist_ok=True)
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            KC_LOCK.mkdir()
            (KC_LOCK / "pid").write_text(str(os.getpid()))
            return True
        except FileExistsError:
            try:
                pid = int((KC_LOCK / "pid").read_text().strip() or 0)
                os.kill(pid, 0)
            except (OSError, ValueError):
                try:
                    (KC_LOCK / "pid").unlink(missing_ok=True)
                    KC_LOCK.rmdir()
                except OSError:
                    pass
                continue
            time.sleep(1)
    return False


def kc_release() -> None:
    try:
        (KC_LOCK / "pid").unlink(missing_ok=True)
        KC_LOCK.rmdir()
    except OSError:
        pass


def pick_account() -> tuple[str, str]:
    path = cred("select", "--busy", "")
    if not path:
        return "", ""
    email = cred("email", path)
    return path, email


IMAGES_SEEN = False


def run_agy(prompt: str, schema_path: str, project_dir: pathlib.Path) -> tuple[int, str]:
    args = [
        AGY,
        "-p",
        prompt,
        "--output-format",
        "json",
        "--json-schema",
        schema_path,
        "--dangerously-skip-permissions",
        "--print-timeout",
        f"{TIMEOUT}s",
    ]
    if IMAGES_SEEN:
        args += ["--add-dir", str(project_dir)]
    if MODEL:
        args += ["--model", MODEL]
    if EFFORT:
        args += ["--effort", EFFORT]
    log(f"agy chạy (model={MODEL or 'auto'}, timeout={TIMEOUT}s)")
    try:
        r = subprocess.run(args, capture_output=True, text=True, timeout=TIMEOUT + 60, cwd=str(project_dir))
    except subprocess.TimeoutExpired:
        return 124, "timeout"
    return r.returncode, (r.stdout or "") + ("\n" + r.stderr if r.stderr else "")


def parse_response(raw: str) -> str:
    """agy in JSON {status, response, ...}; trả về phần response."""
    raw = raw.strip()
    try:
        obj = json.loads(raw)
        if isinstance(obj, dict):
            # agy wrapper: response rỗng + finished_reason print_timeout => coi như fail
            return str(obj.get("response") or obj.get("result") or "").strip()
    except json.JSONDecodeError:
        pass
    # có thể có dòng log trước JSON
    for line in reversed(raw.splitlines()):
        line = line.strip()
        if line.startswith("{") and line.endswith("}"):
            try:
                obj = json.loads(line)
                if isinstance(obj, dict) and obj.get("response"):
                    return str(obj["response"])
            except json.JSONDecodeError:
                continue
    return raw


def extract_verdict(resp: str):
    """Tìm object JSON có verdict trong output (model hay viết thêm chữ quanh JSON)."""
    resp = (resp or "").strip()
    if not resp:
        return None
    try:
        obj = json.loads(resp)
        if isinstance(obj, dict) and obj.get("verdict") in ("pass", "fail"):
            return obj
    except json.JSONDecodeError:
        pass
    for m in reversed(list(re.finditer(r"\{[^{}]*\}", resp))):
        try:
            obj = json.loads(m.group(0))
        except json.JSONDecodeError:
            continue
        if isinstance(obj, dict) and obj.get("verdict") in ("pass", "fail"):
            return obj
    return None


def main() -> int:
    if len(sys.argv) < 2:
        log("usage: review-gemini.py <packet.md>")
        return 2
    packet = pathlib.Path(sys.argv[1])
    cwd = pathlib.Path.cwd()
    try:
        text = packet.read_text(encoding="utf-8", errors="ignore")
    except OSError as exc:
        log(f"không đọc được packet: {exc}")
        return 2
    global IMAGES_SEEN
    images = find_images(text, cwd)
    IMAGES_SEEN = bool(images)
    body = text[:24000] + ("\n[...cắt bớt...]" if len(text) > 24000 else "")
    img_note = ""
    if images:
        img_note = "\n\nẢnh cần mở ra xem (đường dẫn tương đối):\n" + "\n".join(f"- {p}" for p in images)
    prompt = f"{SYSTEM}\n\n===== PACKET =====\n{body}{img_note}"

    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as fh:
        json.dump(SCHEMA, fh)
        schema_path = fh.name

    log(f"packet={packet.name} images={len(images)} accounts={MAX_ACCOUNTS}")
    for attempt in range(1, MAX_ACCOUNTS + 1):
        acc_path, email = pick_account()
        if acc_path:
            if not kc_acquire():
                log("không lấy được khoá keychain — dùng chứng thư hiện có")
            try:
                wrote = cred("write", acc_path)
            finally:
                kc_release()
            if not wrote:
                log(f"nạp chứng thư {email} lỗi — thử account kế")
                cred("cooldown", email, "10", "review: write fail")
                continue
            log(f"account {attempt}: {email}")
        code, raw = run_agy(prompt, schema_path, cwd)
        resp = parse_response(raw)
        verdict = extract_verdict(resp) if code == 0 else None
        if verdict is not None:
            log(f"✓ verdict={verdict['verdict']} từ {email or 'default'}")
            print(json.dumps(verdict, ensure_ascii=False))
            return 0
        log(f"✕ attempt {attempt} code={code}: {resp.strip()[:200]}")
        # chỉ đánh cooldown khi nghi hết quota — lỗi cấu hình/parse không được khoá account 10 phút
        low = f"{resp} {raw}".lower()
        quota_like = any(k in low for k in ("quota", "rate limit", "429", "resource_exhausted", "exhausted", "limit reached"))
        if email and quota_like:
            cred("cooldown", email, "10", f"review quota code={code}")
        elif email:
            log("lỗi không phải quota — giữ nguyên account")
        time.sleep(2)
    log("hết account khả dụng — không stamp gate")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
