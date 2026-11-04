#!/usr/bin/env python3
"""gem_cred.py — quản lý "cổng" tài khoản Google cho cầu DSH → Gemini (agy).

agy (Antigravity CLI) giữ đăng nhập trong MỘT slot keychain cố định:
    service = gemini , account = antigravity
Giá trị là chuỗi `go-keyring-base64:<base64(JSON)>` gồm {token, auth_method, id_token_email}.

File này cho phép:
  - đọc slot ra file  -> .agents/accounts/<email>.json  (600)
  - ghi file vào slot -> để mỗi worker chạy bằng tài khoản của mình
  - đọc email/token expiry, quản lý last_used / cooldown trong .agents/state/accounts.json

Lệnh:
  slot-info                      in JSON chứng thư hiện trong slot (rỗng nếu chưa login)
  slot-email                     in email đang nằm trong slot
  capture <out-file> [--expect EMAIL]   đọc slot -> ghi file (chỉ ghi khi khớp --expect)
  write <file>                   ghi file -> slot keychain (verify đọc lại)
  info <file>                    in JSON {email, expiry, expires_in, valid}
  email <file>                   in email của file
  list [--busy e1,e2]            in JSON danh sách account + trạng thái
  select [--busy e1,e2]          in đường dẫn file account nên dùng cho worker mới
  touch <email>                  cập nhật last_used
  cooldown <email> <minutes> <reason>   đặt cooldown
  clear-cooldown <email>         xoá cooldown
  available-count                số account không bị cooldown
  state                          in JSON state

Mã trả về: 0 ok · 2 chưa login/keychain lỗi · 3 sai tài khoản · 9 không có account khả dụng.
"""

import argparse
import base64
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone

# Resolve ROOT = thư mục workspace (cha của .agents)
BIN_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(BIN_DIR))
AGENTS = os.path.join(ROOT, ".agents")
ACCOUNTS_DIR = os.path.join(AGENTS, "accounts")
STATE_DIR = os.path.join(AGENTS, "state")
STATE_FILE = os.path.join(STATE_DIR, "accounts.json")

KEYCHAIN_SERVICE = "gemini"
KEYCHAIN_ACCOUNT = "antigravity"
KEYCHAIN_PREFIX = "go-keyring-base64:"

SECURITY = "/usr/bin/security"


# ---------- keychain ----------
def _run_security(args):
    return subprocess.run(
        [SECURITY] + args, capture_output=True, text=True, timeout=30
    )


def read_slot():
    """Đọc blob trong slot keychain. Trả (blob, email_info) hoặc (None, None)."""
    try:
        p = _run_security(
            ["find-generic-password", "-s", KEYCHAIN_SERVICE,
             "-a", KEYCHAIN_ACCOUNT, "-w"]
        )
    except Exception:
        return None, None
    if p.returncode != 0 or not p.stdout.strip():
        return None, None
    blob = p.stdout.rstrip("\n")
    return blob, decode_blob(blob)


def write_slot(blob):
    blob = blob.strip()
    if not blob.startswith(KEYCHAIN_PREFIX):
        raise SystemExit("gem_cred: blob không đúng định dạng " + KEYCHAIN_PREFIX)
    if "\n" in blob:
        raise SystemExit("gem_cred: blob chứa newline, từ chối ghi")
    p = _run_security(
        ["add-generic-password", "-U", "-s", KEYCHAIN_SERVICE,
         "-a", KEYCHAIN_ACCOUNT, "-w", blob]
    )
    if p.returncode != 0:
        raise SystemExit("gem_cred: ghi keychain lỗi: " + (p.stderr or "").strip()[-300:])
    back, info = read_slot()
    if back != blob:
        raise SystemExit("gem_cred: verify keychain lỗi (đọc lại không khớp)")
    return info


def delete_slot():
    _run_security(["delete-generic-password", "-s", KEYCHAIN_SERVICE,
                   "-a", KEYCHAIN_ACCOUNT])


def decode_blob(blob):
    """Trả dict thông tin an toàn của blob; None nếu hỏng."""
    if not blob or not blob.startswith(KEYCHAIN_PREFIX):
        return None
    body = blob[len(KEYCHAIN_PREFIX):]
    try:
        pad = "=" * (-len(body) % 4)
        data = base64.b64decode(body + pad)
        obj = json.loads(data)
    except Exception:
        return None
    tok = obj.get("token") or {}
    email = obj.get("id_token_email") or ""
    if not email:
        idt = tok.get("id_token") or ""
        email = _email_from_id_token(idt)
    info = {
        "email": email,
        "auth_method": obj.get("auth_method", ""),
        "expiry": tok.get("expiry", ""),
        "expires_in": _expires_in(tok.get("expiry", "")),
        "has_refresh": bool(tok.get("refresh_token")),
        "expired": False,
    }
    if info["expires_in"] is not None:
        info["expired"] = info["expires_in"] <= 0
    return info


def _email_from_id_token(idt):
    try:
        payload = idt.split(".")[1]
        payload += "=" * (-len(payload) % 4)
        return json.loads(base64.urlsafe_b64decode(payload)).get("email", "")
    except Exception:
        return ""


def _expires_in(expiry):
    try:
        dt = datetime.fromisoformat(expiry)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return int((dt - datetime.now(timezone.utc)).total_seconds())
    except Exception:
        return None


# ---------- account files ----------
def accounts_dir():
    os.makedirs(ACCOUNTS_DIR, mode=0o700, exist_ok=True)
    return ACCOUNTS_DIR


def account_files():
    d = accounts_dir()
    out = []
    for name in sorted(os.listdir(d)):
        if name.endswith(".json"):
            out.append(os.path.join(d, name))
    return out


def file_info(path):
    try:
        blob = open(path).read().strip()
    except Exception:
        return None
    info = decode_blob(blob) or {}
    info["file"] = path
    info["name"] = os.path.basename(path)[:-5]
    return info


def find_by_email(email):
    for f in account_files():
        info = file_info(f)
        if info and info.get("email") == email:
            return info
    return None


def save_blob(blob, info, path=None):
    email = info.get("email") or ""
    if not email:
        raise SystemExit("gem_cred: blob không có email, không lưu")
    if not path:
        path = os.path.join(accounts_dir(), email + ".json")
    tmp = path + ".tmp"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as fh:
        fh.write(blob.strip() + "\n")
    os.replace(tmp, path)
    os.chmod(path, 0o600)
    return path


# ---------- state ----------
def load_state():
    try:
        with open(STATE_FILE) as fh:
            return json.load(fh)
    except Exception:
        return {}


def save_state(state):
    os.makedirs(STATE_DIR, mode=0o700, exist_ok=True)
    tmp = STATE_FILE + ".tmp"
    with open(tmp, "w") as fh:
        json.dump(state, fh, indent=1, sort_keys=True)
    os.replace(tmp, STATE_FILE)


def state_entry(state, email):
    e = state.get(email)
    if not isinstance(e, dict):
        e = {}
        state[email] = e
    return e


def cooldown_left(entry):
    until = entry.get("cooldown_until") or 0
    return max(0, int(until - time.time()))


# ---------- commands ----------
def cmd_slot_info(args):
    blob, info = read_slot()
    if not blob:
        print(json.dumps({"logged_in": False}, ensure_ascii=False))
        return 2
    out = dict(info or {})
    out["logged_in"] = True
    print(json.dumps(out, ensure_ascii=False, indent=1))
    return 0


def cmd_slot_email(args):
    blob, info = read_slot()
    if not blob or not info or not info.get("email"):
        return 2
    print(info["email"])
    return 0


def cmd_capture(args):
    blob, info = read_slot()
    if not blob or not info or not info.get("email"):
        print("gem_cred: slot keychain chưa có đăng nhập", file=sys.stderr)
        return 2
    expect = (args.expect or "").strip()
    if expect and info["email"] != expect:
        print(
            "gem_cred: slot đang là %s, không phải %s" % (info["email"], expect),
            file=sys.stderr,
        )
        return 3
    path = save_blob(blob, info, args.out)
    print(json.dumps({"saved": path, "email": info["email"],
                      "expires_in": info.get("expires_in")}, ensure_ascii=False))
    return 0


def cmd_write(args):
    path = args.file
    if not os.path.isfile(path):
        print("gem_cred: không thấy file " + path, file=sys.stderr)
        return 2
    blob = open(path).read().strip()
    info = decode_blob(blob)
    if not info or not info.get("email"):
        print("gem_cred: file không phải chứng thư hợp lệ: " + path, file=sys.stderr)
        return 2
    write_slot(blob)
    print(json.dumps({"written": path, "email": info["email"]}, ensure_ascii=False))
    return 0


def cmd_delete_slot(args):
    delete_slot()
    print("ok")
    return 0


def cmd_info(args):
    info = file_info(args.file)
    if not info:
        print("gem_cred: file không đọc được: " + args.file, file=sys.stderr)
        return 2
    print(json.dumps(info, ensure_ascii=False, indent=1))
    return 0


def cmd_email(args):
    info = file_info(args.file)
    if not info or not info.get("email"):
        return 2
    print(info["email"])
    return 0


def _busy_set(args):
    raw = (args.busy or "").strip()
    return {x for x in raw.split(",") if x}


def cmd_list(args):
    busy = _busy_set(args)
    state = load_state()
    out = []
    for f in account_files():
        info = file_info(f)
        if not info:
            continue
        entry = state.get(info["email"], {})
        left = cooldown_left(entry)
        out.append(
            {
                "file": f,
                "name": info.get("name", ""),
                "email": info.get("email", ""),
                "expires_in": info.get("expires_in"),
                "expired": info.get("expired"),
                "has_refresh": info.get("has_refresh"),
                "busy": info.get("email") in busy,
                "cooldown_seconds": left,
                "cooldown_reason": entry.get("cooldown_reason", "") if left else "",
                "last_used": entry.get("last_used", 0),
                "fail_count": entry.get("fail_count", 0),
            }
        )
    print(json.dumps(out, ensure_ascii=False, indent=1))
    return 0


def cmd_select(args):
    busy = _busy_set(args)
    state = load_state()
    accounts = [a for a in (file_info(f) for f in account_files()) if a]
    if not accounts:
        print("", end="")
        return 9

    def key(a):
        return (state.get(a["email"], {}).get("last_used", 0), a["name"])

    healthy = [a for a in accounts if cooldown_left(state.get(a["email"], {})) <= 0]
    free = [a for a in healthy if a["email"] not in busy]
    if free:
        print(sorted(free, key=key)[0]["file"])
        return 0
    reuse = [a for a in healthy]
    if reuse:
        print(sorted(reuse, key=key)[0]["file"])
        return 0
    # tất cả đang cooldown: vẫn trả account ít lỗi nhất để wrapper báo rõ ràng
    print(sorted(accounts, key=key)[0]["file"])
    return 9


def cmd_touch(args):
    state = load_state()
    entry = state_entry(state, args.email)
    entry["last_used"] = int(time.time())
    save_state(state)
    print("ok")
    return 0


def cmd_cooldown(args):
    state = load_state()
    entry = state_entry(state, args.email)
    entry["cooldown_until"] = int(time.time()) + args.minutes * 60
    entry["cooldown_reason"] = args.reason
    entry["fail_count"] = entry.get("fail_count", 0) + 1
    save_state(state)
    print("ok")
    return 0


def cmd_clear_cooldown(args):
    state = load_state()
    entry = state_entry(state, args.email)
    entry.pop("cooldown_until", None)
    entry.pop("cooldown_reason", None)
    entry["fail_count"] = 0
    save_state(state)
    print("ok")
    return 0


def sanitize_text(text):
    if not text:
        return text
    text = re.sub(r'1//[A-Za-z0-9_-]{20,}', '1//***MASKED***', text)
    text = re.sub(r'ya29\.[A-Za-z0-9_-]{20,}', 'ya29.***MASKED***', text)
    text = re.sub(r'go-keyring-base64:[A-Za-z0-9+/=]{20,}', 'go-keyring-base64:***MASKED***', text)
    return text


def cmd_sanitize(args):
    if args.input and os.path.isfile(args.input):
        with open(args.input) as f:
            content = f.read()
    else:
        content = args.input if args.input else sys.stdin.read()
    print(sanitize_text(content))
    return 0


def cmd_refresh_check(args):
    info = file_info(args.file)
    if not info:
        print("gem_cred: file không đọc được: " + args.file, file=sys.stderr)
        return 2
    out = {
        "email": info.get("email", ""),
        "file": args.file,
        "expired": info.get("expired", False),
        "expires_in": info.get("expires_in"),
        "has_refresh": info.get("has_refresh", False),
    }
    print(json.dumps(out, ensure_ascii=False, indent=1))
    return 0


def cmd_table(args):
    busy = _busy_set(args)
    state = load_state()
    files = account_files()
    blob, sinfo = read_slot()
    cur = (sinfo or {}).get("email", "")
    print("== tài khoản Gemini (cổng) ==")
    print("slot hiện tại :", cur or "(chưa đăng nhập)")
    rows = []
    for f in files:
        info = file_info(f)
        if not info:
            continue
        entry = state.get(info["email"], {})
        left = cooldown_left(entry)
        rows.append((info, entry, left))
    if not rows:
        print("chưa có tài khoản — chạy: bash .agents/bin/gem-account add")
        return 0
    print("%-32s %-16s %-9s %-14s %s" % ("email", "trạng thái", "refresh", "hết hạn sau", "dùng cuối"))
    for info, entry, left in rows:
        email = info["email"]
        if left > 0:
            st = "cooldown %dm" % (left // 60)
        elif email in busy:
            st = "đang chạy"
        else:
            st = "sẵn sàng"
        ref = "có" if info.get("has_refresh") else "không"
        exp = info.get("expires_in")
        tok = "—" if exp is None else ("hết hạn" if exp <= 0 else "%dm" % (exp // 60))
        last = entry.get("last_used") or 0
        last_s = time.strftime("%H:%M", time.localtime(last)) if last else "—"
        print("%-32s %-16s %-9s %-14s %s" % (email, st, ref, tok, last_s))
    avail = sum(1 for _, _, left in rows if left <= 0)
    print("khả dụng      : %d/%d tài khoản (chưa cooldown)" % (avail, len(rows)))
    print("tự làm mới token: bash .agents/bin/gem-account heal [--all]")
    return 0


def cmd_available_count(args):
    state = load_state()
    n = 0
    for f in account_files():
        info = file_info(f)
        if not info:
            continue
        if cooldown_left(state.get(info["email"], {})) <= 0:
            n += 1
    print(n)
    return 0


def cmd_state(args):
    print(json.dumps(load_state(), ensure_ascii=False, indent=1))
    return 0


def main():
    ap = argparse.ArgumentParser(prog="gem_cred.py")
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("slot-info").set_defaults(fn=cmd_slot_info)
    sub.add_parser("slot-email").set_defaults(fn=cmd_slot_email)
    sub.add_parser("delete-slot").set_defaults(fn=cmd_delete_slot)

    p = sub.add_parser("capture")
    p.add_argument("out", nargs="?", default=None)
    p.add_argument("--expect", default="")
    p.set_defaults(fn=cmd_capture)

    p = sub.add_parser("write")
    p.add_argument("file")
    p.set_defaults(fn=cmd_write)

    p = sub.add_parser("info")
    p.add_argument("file")
    p.set_defaults(fn=cmd_info)

    p = sub.add_parser("refresh-check")
    p.add_argument("file")
    p.set_defaults(fn=cmd_refresh_check)

    p = sub.add_parser("sanitize")
    p.add_argument("input", nargs="?", default="")
    p.set_defaults(fn=cmd_sanitize)

    p = sub.add_parser("email")
    p.add_argument("file")
    p.set_defaults(fn=cmd_email)

    p = sub.add_parser("list")
    p.add_argument("--busy", default="")
    p.set_defaults(fn=cmd_list)

    p = sub.add_parser("select")
    p.add_argument("--busy", default="")
    p.set_defaults(fn=cmd_select)

    p = sub.add_parser("touch")
    p.add_argument("email")
    p.set_defaults(fn=cmd_touch)

    p = sub.add_parser("cooldown")
    p.add_argument("email")
    p.add_argument("minutes", type=int)
    p.add_argument("reason")
    p.set_defaults(fn=cmd_cooldown)

    p = sub.add_parser("clear-cooldown")
    p.add_argument("email")
    p.set_defaults(fn=cmd_clear_cooldown)

    p = sub.add_parser("table")
    p.add_argument("--busy", default="")
    p.set_defaults(fn=cmd_table)

    sub.add_parser("available-count").set_defaults(fn=cmd_available_count)
    sub.add_parser("state").set_defaults(fn=cmd_state)

    args = ap.parse_args()
    try:
        rc = args.fn(args)
    except SystemExit:
        raise
    except Exception as exc:  # noqa: BLE001
        print("gem_cred: %s" % exc, file=sys.stderr)
        rc = 2
    sys.exit(rc)


if __name__ == "__main__":
    main()
