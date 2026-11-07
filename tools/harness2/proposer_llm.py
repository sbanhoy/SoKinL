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
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from harness2.core.proposer import Proposer, Reply
from harness2.core.spec import ChannelSpec

__all__ = [
    "ENDPOINT",
    "MODEL",
    "MAX_TOKENS",
    "TIMEOUT_S",
    "CHANNEL",
    "CMD_ENV_FILE",
    "ROUTING_FILE",
    "LLMProposer",
    "cost_of",
    "parse_choice",
    "parse_edits",
]

#: Repo này (…/tools/harness2/proposer_llm.py -> …).
REPO_ROOT = Path(__file__).resolve().parents[2]

ENDPOINT = "https://api.commandcode.ai/provider/v1/chat/completions"
MODEL = "deepseek/deepseek-v4.1-flash"
MAX_TOKENS = 2000
TIMEOUT_S = 120

#: Nhãn kênh ghi vào `Reply.channel`.
CHANNEL = "commandcode"

#: File key API; đổi được khi test để không đọc file thật.
CMD_ENV_FILE = REPO_ROOT / ".agents/state/cmdcode.env"

#: Bảng giá model; thiếu file hoặc JSON hỏng thì coi như không có giá.
ROUTING_FILE = REPO_ROOT / ".agents/config/cc-routing.json"

#: Trần ký tự nội dung context nối vào prompt.
CONTEXT_MAX_CHARS = 60_000

#: Trần số dòng liệt kê file trong context.
CONTEXT_MAX_FILES = 100

_CHOICE = re.compile(r"```choice\s*\n?\s*([A-Za-z0-9_-]+)\s*\n?\s*```", re.S)
_EDITS = re.compile(r"<edits>(.*?)</edits>", re.S)
_EDIT_LINE = re.compile(r"^(component|change)\s*:\s*(.*)$", re.I)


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

        `harvest` được nhận cho khớp chữ ký upstream nhưng bỏ qua: endpoint này
        không có thư mục làm việc để copy ra.
        """
        started = time.time()
        key = _api_key()
        if not key:
            return self._fail(label, "thiếu CMD_API_KEY", started)

        messages: list[dict[str, str]] = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": _user_prompt(mission, context_dir)})

        body = json.dumps(
            {"model": MODEL, "messages": messages, "max_tokens": MAX_TOKENS}
        ).encode("utf-8")
        request = urllib.request.Request(
            ENDPOINT,
            data=body,
            headers={
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
            },
            method="POST",
        )
        limit = float(timeout or TIMEOUT_S)
        try:
            with urllib.request.urlopen(request, timeout=limit) as response:
                raw = response.read()
        except urllib.error.HTTPError as exc:
            return self._fail(
                label, f"HTTPError: {exc.code} {_snippet(exc.read())}", started
            )
        except Exception as exc:  # URLError, timeout, OSError, lỗi transport khác
            return self._fail(label, f"{type(exc).__name__}: {exc}", started)

        try:
            payload = json.loads(raw or b"{}")
            content = payload["choices"][0]["message"]["content"]
        except (ValueError, KeyError, IndexError, TypeError) as exc:
            return self._fail(label, f"{type(exc).__name__}: {exc}", started)

        cost = cost_of(_routing(), MODEL, _usage(payload), peak=_peak_now())
        if not isinstance(content, str) or not content.strip():
            return self._fail(label, "reply rỗng", started, cost_usd=cost)

        reply = Reply(
            label=label,
            text=content,
            ok=True,
            cost_usd=cost,
            wall_s=round(time.time() - started, 2),
            attempts=1,
            channel=CHANNEL,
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
        )
        self._calls.append(reply)
        return reply


def _user_prompt(mission: str, context_dir: Path | str | None) -> str:
    context = _context_text(context_dir)
    return f"{mission}\n\n{context}" if context else mission


def _snippet(raw: Any, limit: int = 300) -> str:
    if isinstance(raw, bytes):
        text = raw.decode("utf-8", "replace")
    else:
        text = str(raw or "")
    return text[:limit]
