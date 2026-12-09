#!/usr/bin/env python3
"""Stub server cho e2e test của gen-anh.sh.

Dùng: python3 stub-server.py <port> <mode>
mode: ok | 429x2-ok | always-429 | empty-b64 | garbage-b64
Server chỉ chấp nhận Bearer test-key (để test nhánh 401).
"""
import base64
import json
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

PNG_B64 = (
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8AAAwABpwF0BQAAAABJRU5ErkJggg=="
)
PNG = base64.b64decode(PNG_B64)
RESET_MSG = "The usage limit has been reached (reset after 1s)"


def make_handler(mode: str):
    state = {"n": 0}

    class H(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *a):  # im lặng
            pass

        def _json(self, code, obj):
            body = json.dumps(obj).encode()
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self):
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length) if length else b""
            state["n"] += 1

            if self.headers.get("Authorization") != "Bearer test-key":
                return self._json(
                    401,
                    {"error": {"message": "Invalid 'Authorization' header or token.",
                               "type": "authentication_error"}},
                )

            if mode == "403-entitled":
                return self._json(403, {"error": {"message":
                    "[codex/gpt-image-2] No account entitled to image generation "
                    "(ChatGPT Free plans are not supported) (reset after 3s)"}})
            if mode == "429-with-key":
                token = (self.headers.get("Authorization") or "").replace("Bearer ", "")
                return self._json(429, {"error": {"message": "Incorrect API key provided: " + token}})
            if mode == "hang" and state["n"] >= 1:
                import time as _t
                _t.sleep(30)
                return self._json(200, {"data": [{"b64_json": PNG_B64}]})
            if mode == "429-then-drop" and state["n"] == 1:
                return self._json(429, {"error": {"message": RESET_MSG}})
            if mode == "429-then-drop" and state["n"] > 1:
                # giả lập mạng đứt: đóng socket, không gửi byte nào
                self.close_connection = True
                try:
                    self.connection.close()
                except Exception:
                    pass
                return
            if mode == "always-429":
                return self._json(429, {"error": {"message": RESET_MSG}})
            if mode == "429x2-ok" and state["n"] < 3:
                return self._json(429, {"error": {"message": RESET_MSG}})

            if self.path.endswith("/images/edits"):
                ctype = self.headers.get("Content-Type") or ""
                if "multipart/form-data" not in ctype:
                    return self._json(400, {"error": {"message": "expected multipart"}})
            else:
                try:
                    json.loads(raw or b"{}")
                except Exception as exc:  # JSON hỏng thì báo lỗi, test sẽ bắt
                    return self._json(400, {"error": {"message": "json hong: %s" % exc}})

            if mode == "empty-b64":
                return self._json(200, {"data": [{"b64_json": ""}]})
            if mode == "garbage-b64":
                return self._json(
                    200,
                    {"data": [{"b64_json": base64.b64encode(b"day khong phai png" * 4).decode()}]},
                )
            return self._json(200, {"data": [{"b64_json": PNG_B64}]})

    return H


if __name__ == "__main__":
    port = int(sys.argv[1])
    mode = sys.argv[2] if len(sys.argv) > 2 else "ok"
    HTTPServer(("127.0.0.1", port), make_handler(mode)).serve_forever()
