#!/usr/bin/env python3
"""DSH File Bridge — MCP stdio server.

Mục đích: cho app Gemini (kể cả chat mới tạo từ điện thoại) đọc/ghi file và chạy
lệnh trong workspace mà KHÔNG bị sandbox-theo-chat của app chặn.

Giao thức: MCP JSON-RPC 2.0 qua stdin/stdout, mỗi message 1 dòng JSON.

Chạy thử tay:
    echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' | \
        /usr/bin/python3 .agents/mcp/dsh-bridge/server.py

Ghi log: .agents/state/mcp-dsh-bridge.log
"""

import json
import os
import subprocess
import sys
import time
import traceback

WORKSPACE = os.path.realpath(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
)
EXTRA_ROOTS = [os.path.realpath(os.path.expanduser("~/dsh-bus"))]
ROOTS = [WORKSPACE] + EXTRA_ROOTS
LOG_PATH = os.path.join(WORKSPACE, ".agents", "state", "mcp-dsh-bridge.log")
MAX_READ = 400_000
SERVER_NAME = "dsh-file-bridge"
SERVER_VERSION = "1.0.0"
PROTOCOL_VERSION = "2024-11-05"


def log(msg):
    try:
        os.makedirs(os.path.dirname(LOG_PATH), exist_ok=True)
        with open(LOG_PATH, "a", encoding="utf-8") as fh:
            fh.write("%s %s\n" % (time.strftime("%Y-%m-%d %H:%M:%S"), msg))
    except Exception:
        pass


def resolve_path(raw):
    if not raw:
        raise ValueError("thiếu 'path'")
    path = raw if os.path.isabs(raw) else os.path.join(WORKSPACE, raw)
    real = os.path.realpath(path)
    allowed = any(real == root or real.startswith(root + os.sep) for root in ROOTS)
    if not allowed:
        raise ValueError("ngoài vùng cho phép: %s (roots: %s)" % (real, ", ".join(ROOTS)))
    return real


def tool_fs_read(args):
    path = resolve_path(args.get("path"))
    limit = int(args.get("max_bytes") or MAX_READ)
    if not os.path.isfile(path):
        raise ValueError("không phải file: %s" % path)
    size = os.path.getsize(path)
    with open(path, "rb") as fh:
        data = fh.read(limit)
    if b"\x00" in data:
        raise ValueError("file nhị phân (%d bytes) — dùng fs_list/run_command" % size)
    text = data.decode("utf-8", "replace")
    if size > limit:
        text += "\n...[cắt còn %d/%d bytes]" % (limit, size)
    return text


def tool_fs_list(args):
    path = resolve_path(args.get("path") or ".")
    if not os.path.isdir(path):
        raise ValueError("không phải thư mục: %s" % path)
    show_hidden = bool(args.get("show_hidden"))
    lines = []
    for name in sorted(os.listdir(path)):
        if name.startswith(".") and not show_hidden:
            continue
        full = os.path.join(path, name)
        try:
            if os.path.isdir(full):
                lines.append("DIR  %s/" % name)
            else:
                lines.append("FILE %8d  %s" % (os.path.getsize(full), name))
        except OSError:
            lines.append("?    %s" % name)
    return "\n".join(lines) or "(trống)"


def tool_fs_write(args):
    path = resolve_path(args.get("path"))
    content = args.get("content")
    if content is None:
        raise ValueError("thiếu 'content'")
    append = bool(args.get("append"))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    mode = "a" if append else "w"
    with open(path, mode, encoding="utf-8") as fh:
        fh.write(content)
    return "đã ghi %d ký tự → %s" % (len(content), path)


def tool_run_command(args):
    command = args.get("command")
    if not command:
        raise ValueError("thiếu 'command'")
    cwd = resolve_path(args.get("cwd") or ".")
    timeout = int(args.get("timeout_sec") or 120)
    env = dict(os.environ)
    env.setdefault("PATH", "/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin")
    try:
        proc = subprocess.run(
            command, shell=True, cwd=cwd, env=env, timeout=timeout,
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        )
        out = proc.stdout.decode("utf-8", "replace")
        if len(out) > 40_000:
            out = out[:40_000] + "\n...[cắt log]"
        return "exit=%d\ncwd=%s\n%s" % (proc.returncode, cwd, out)
    except subprocess.TimeoutExpired:
        return "TIMEOUT sau %ds: %s" % (timeout, command)


TOOLS = [
    {
        "name": "fs_read",
        "description": "Đọc nội dung file text trong workspace Content Creater (hoặc ~/dsh-bus). "
                       "Dùng tool này thay cho client:run_command khi cần đọc file, vì sandbox "
                       "theo chat của app có thể chặn.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Đường dẫn tuyệt đối hoặc tương đối với workspace"},
                "max_bytes": {"type": "integer", "description": "Giới hạn byte đọc (mặc định 400000)"},
            },
            "required": ["path"],
        },
    },
    {
        "name": "fs_list",
        "description": "Liệt kê thư mục trong workspace: tên, loại, kích thước.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Thư mục cần liệt kê (mặc định workspace)"},
                "show_hidden": {"type": "boolean", "description": "Hiện cả file bắt đầu bằng dấu chấm"},
            },
        },
    },
    {
        "name": "fs_write",
        "description": "Ghi/ghi nối nội dung vào file trong workspace; tự tạo thư mục cha.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Đường dẫn file cần ghi"},
                "content": {"type": "string", "description": "Nội dung UTF-8"},
                "append": {"type": "boolean", "description": "true = ghi nối vào cuối file"},
            },
            "required": ["path", "content"],
        },
    },
    {
        "name": "run_command",
        "description": "Chạy lệnh shell trên máy Mac với cwd trong workspace, trả về exit code + output. "
                       "Dùng cho build/verify/git (tool này chạy ngoài sandbox theo chat của app).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "command": {"type": "string", "description": "Lệnh shell cần chạy"},
                "cwd": {"type": "string", "description": "Thư mục làm việc (mặc định workspace)"},
                "timeout_sec": {"type": "integer", "description": "Timeout, mặc định 120s"},
            },
            "required": ["command"],
        },
    },
]

HANDLERS = {
    "fs_read": tool_fs_read,
    "fs_list": tool_fs_list,
    "fs_write": tool_fs_write,
    "run_command": tool_run_command,
}


def send(payload):
    sys.stdout.write(json.dumps(payload, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def error(msg_id, code, message):
    send({"jsonrpc": "2.0", "id": msg_id, "error": {"code": code, "message": message}})


def handle(msg):
    method = msg.get("method")
    msg_id = msg.get("id")
    params = msg.get("params") or {}

    if method == "initialize":
        return send({
            "jsonrpc": "2.0", "id": msg_id,
            "result": {
                "protocolVersion": params.get("protocolVersion") or PROTOCOL_VERSION,
                "capabilities": {"tools": {"listChanged": False}},
                "serverInfo": {"name": SERVER_NAME, "version": SERVER_VERSION},
            },
        })
    if method in ("notifications/initialized", "initialized"):
        log("initialized")
        return
    if method == "ping":
        return send({"jsonrpc": "2.0", "id": msg_id, "result": {}})
    if method == "tools/list":
        return send({"jsonrpc": "2.0", "id": msg_id, "result": {"tools": TOOLS}})
    if method == "tools/call":
        name = params.get("name")
        args = params.get("arguments") or {}
        handler = HANDLERS.get(name)
        log("call %s %s" % (name, json.dumps(args, ensure_ascii=False)[:300]))
        if not handler:
            return error(msg_id, -32602, "tool không tồn tại: %s" % name)
        try:
            text = handler(args)
            is_error = False
        except Exception as exc:  # noqa: BLE001
            text = "LỖI: %s" % exc
            is_error = True
            log("error %s: %s" % (name, traceback.format_exc(limit=2)))
        return send({
            "jsonrpc": "2.0", "id": msg_id,
            "result": {"content": [{"type": "text", "text": text}], "isError": is_error},
        })
    if msg_id is not None:
        return error(msg_id, -32601, "method không hỗ trợ: %s" % method)


def main():
    log("=== start pid=%d cwd=%s workspace=%s" % (os.getpid(), os.getcwd(), WORKSPACE))
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except json.JSONDecodeError:
            log("JSON lỗi: %s" % line[:200])
            continue
        try:
            handle(msg)
        except Exception:  # noqa: BLE001
            log("handle lỗi: %s" % traceback.format_exc(limit=3))
    log("=== stdin đóng, thoát")


if __name__ == "__main__":
    main()
