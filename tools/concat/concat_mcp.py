#!/usr/bin/env python3
"""Client MCP tối giản cho Concat (không cần SDK).

Concat 0.2.8 nhúng sẵn MCP server: `Concat.app/Contents/MacOS/concat --mcp`.
Nói chuyện bằng JSON-RPC 2.0 newline-delimited trên stdio.

Dùng:
  python3 concat_mcp.py tools                  # liệt kê tool + tham số bắt buộc
  python3 concat_mcp.py call <tool> '<json>'   # gọi 1 tool
  python3 concat_mcp.py script <file.jsonl>    # chạy nhiều lệnh: {"tool":..,"args":{..}}

Biến môi trường:
  CONCAT_BIN   đường dẫn binary (mặc định tools/concat/Concat.app/Contents/MacOS/concat)
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_BIN = os.path.join(HERE, "Concat.app/Contents/MacOS/concat")


class ConcatMCP:
    def __init__(self, binary=None):
        self.binary = binary or os.environ.get("CONCAT_BIN") or DEFAULT_BIN
        self.proc = subprocess.Popen(
            [self.binary, "--mcp"],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            bufsize=1,
        )
        self.next_id = 0
        self._handshake()

    def _send(self, obj):
        self.proc.stdin.write(json.dumps(obj) + "\n")
        self.proc.stdin.flush()

    def _read(self):
        while True:
            line = self.proc.stdout.readline()
            if not line:
                err = self.proc.stderr.read()[-2000:] if self.proc.stderr else ""
                raise RuntimeError("MCP server đóng stdout. stderr: " + err)
            line = line.strip()
            if not line:
                continue
            return json.loads(line)

    def request(self, method, params=None):
        self.next_id += 1
        rid = self.next_id
        self._send({"jsonrpc": "2.0", "id": rid, "method": method, "params": params or {}})
        while True:
            msg = self._read()
            if msg.get("id") == rid:
                if "error" in msg:
                    raise RuntimeError(json.dumps(msg["error"], ensure_ascii=False))
                return msg.get("result")

    def notify(self, method, params=None):
        self._send({"jsonrpc": "2.0", "method": method, "params": params or {}})

    def _handshake(self):
        self.request(
            "initialize",
            {
                "protocolVersion": "2025-06-18",
                "capabilities": {},
                "clientInfo": {"name": "dsh-concat", "version": "1.0"},
            },
        )
        self.notify("notifications/initialized")

    def tools(self):
        return self.request("tools/list")["tools"]

    def call(self, name, args=None):
        res = self.request("tools/call", {"name": name, "arguments": args or {}})
        out = []
        for c in res.get("content", []):
            if c.get("type") == "image":
                import base64, os, time
                d = c.get("data") or ""
                ext = "png" if "png" in (c.get("mimeType") or "") else "jpg"
                fp = os.path.join("/tmp", f"concat-frame-{int(time.time()*1000)}.{ext}")
                with open(fp, "wb") as fh:
                    fh.write(base64.b64decode(d))
                out.append({"image": fp})
            elif c.get("type") == "text":
                txt = c.get("text", "")
                try:
                    out.append(json.loads(txt))
                except Exception:
                    out.append(txt)
            else:
                out.append({c.get("type"): "<binary>"})
        if res.get("isError"):
            raise RuntimeError(json.dumps(out, ensure_ascii=False)[:2000])
        return out[0] if len(out) == 1 else out

    def close(self):
        try:
            self.proc.stdin.close()
        except Exception:
            pass
        try:
            self.proc.wait(timeout=10)
        except Exception:
            self.proc.kill()


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    cmd = argv[1]
    c = ConcatMCP()
    try:
        if cmd == "tools":
            for t in c.tools():
                req = (t.get("inputSchema") or {}).get("required") or []
                print(f"{t['name']:<26} req={','.join(req) or '-'}")
        elif cmd == "call":
            print(json.dumps(c.call(argv[2], json.loads(argv[3]) if len(argv) > 3 else {}),
                             ensure_ascii=False, indent=2))
        elif cmd == "script":
            with open(argv[2]) as fh:
                for line in fh:
                    line = line.strip()
                    if not line or line.startswith("#"):
                        continue
                    step = json.loads(line)
                    res = c.call(step["tool"], step.get("args", {}))
                    print(f"✓ {step['tool']}: {json.dumps(res, ensure_ascii=False)[:400]}")
        else:
            print(__doc__)
            return 2
    finally:
        c.close()
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
