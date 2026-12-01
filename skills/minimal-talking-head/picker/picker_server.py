#!/usr/bin/env python3
"""picker_server.py - trang chon khung "Bang Gu". Chi nghe 127.0.0.1 (mo ngay tren Mac mini).
Chay: python3 picker/picker_server.py [port=4331]
Luu:  bang-gu/picks.json ; moi khung duoc chon duoc chep vao bang-gu/<nhom>/ref_NN_fXXX.jpg
"""
import json, os, re, shutil, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BOARD = os.path.join(ROOT, "bang-gu")
PICKS = os.path.join(BOARD, "picks.json")
GROUPS = {"0": "0-dep-chua-xep", "1": "1-hook-text", "2": "2-body-text", "3": "3-b-roll", "4": "4-image-graphic", "5": "5-full-screen"}
TYPES = {".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8",
         ".jpg": "image/jpeg", ".mp4": "video/mp4", ".js": "text/javascript; charset=utf-8"}
SAFE = re.compile(r"^(Reference folder|skill_knowledge/frames)/[A-Za-z0-9_./ -]+$")


def load():
    if os.path.exists(PICKS):
        with open(PICKS, encoding="utf-8") as f:
            return json.load(f)
    return {"stars": {}, "picks": {}}


def sync_folders(state):
    """bang-gu/<nhom>/ chi chua dung cac khung dang duoc chon."""
    want = {}
    for key, p in state.get("picks", {}).items():
        g = GROUPS.get(str(p.get("group")))
        m = re.match(r"^(ref_\d+)/(\d+)$", key)
        if g and m:
            want[os.path.join(BOARD, g, "%s_f%03d.jpg" % (m.group(1), int(m.group(2))))] = \
                os.path.join(ROOT, "skill_knowledge", "frames", m.group(1), "f_%03d.jpg" % int(m.group(2)))
    for g in GROUPS.values():
        d = os.path.join(BOARD, g)
        os.makedirs(d, exist_ok=True)
        for name in os.listdir(d):
            full = os.path.join(d, name)
            if re.match(r"^ref_\d+_f\d+\.jpg$", name) and full not in want:
                os.remove(full)  # chi go ban chep do chinh trang nay tao ra
    for dst, src in want.items():
        if not os.path.exists(dst) and os.path.exists(src):
            shutil.copyfile(src, dst)
    lines = ["# Ghi chu bang Gu (tu trang chon khung)", ""]
    for gk, g in GROUPS.items():
        lines.append("## " + g)
        for key, p in sorted(state.get("picks", {}).items()):
            if str(p.get("group")) == gk:
                lines.append("- %s: %s" % (key, (p.get("note") or "").strip() or "(khong ghi chu)"))
        lines.append("")
    lines.append("## Top 10 video")
    lines += ["- " + k for k, v in sorted(state.get("stars", {}).items()) if v]
    with open(os.path.join(BOARD, "ghi-chu.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", TYPES[".json"])
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, path):
        if not os.path.isfile(path):
            return self.send_json({"error": "not found"}, 404)
        size = os.path.getsize(path)
        start, end = 0, size - 1
        rng = re.match(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
        if rng and (rng.group(1) or rng.group(2)):
            if rng.group(1):
                start = int(rng.group(1))
                end = min(int(rng.group(2)), size - 1) if rng.group(2) else size - 1
            else:
                start = max(0, size - int(rng.group(2)))
            if start > end or start >= size:
                self.send_response(416)
                self.send_header("Content-Range", "bytes */%d" % size)
                self.end_headers()
                return
            self.send_response(206)
            self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
        else:
            self.send_response(200)
        self.send_header("Content-Type", TYPES.get(os.path.splitext(path)[1].lower(), "application/octet-stream"))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        with open(path, "rb") as f:
            f.seek(start)
            left = end - start + 1
            while left > 0:
                chunk = f.read(min(262144, left))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    return
                left -= len(chunk)

    def do_GET(self):
        path = unquote(self.path.split("?", 1)[0])
        if path in ("/", "/index.html"):
            return self.send_file(os.path.join(HERE, "index.html"))
        if path == "/api/refs":
            return self.send_file(os.path.join(ROOT, "refs.json"))
        if path == "/api/picks":
            return self.send_json(load())
        if path.startswith("/media/"):
            rel = path[len("/media/"):]
            if SAFE.match(rel) and ".." not in rel:
                return self.send_file(os.path.join(ROOT, rel))
        self.send_json({"error": "not found"}, 404)

    def do_POST(self):
        if self.path != "/api/picks":
            return self.send_json({"error": "not found"}, 404)
        n = int(self.headers.get("Content-Length", "0"))
        if n > 2_000_000:
            return self.send_json({"error": "too large"}, 413)
        try:
            state = json.loads(self.rfile.read(n).decode("utf-8"))
            assert isinstance(state.get("stars"), dict) and isinstance(state.get("picks"), dict)
        except Exception:
            return self.send_json({"error": "bad json"}, 400)
        os.makedirs(BOARD, exist_ok=True)
        tmp = PICKS + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(state, f, ensure_ascii=False, indent=1)
        os.replace(tmp, PICKS)
        sync_folders(state)
        self.send_json({"ok": True, "picks": len(state["picks"]), "stars": sum(1 for v in state["stars"].values() if v)})


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4331
    ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
