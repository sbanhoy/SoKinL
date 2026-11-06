#!/usr/bin/env python3
"""Bác sĩ session DSH — quét và vá file session.v4.jsonl.zstd bị lỗi schema.

Lỗi thật gặp 2026-11-06: plugin @local/dsh-superpowers gọi agent.inject({content, source})
-> runtime ghi thẳng thành event user/message với data = {content} (thiếu id/role),
-> DSH 0.2.2-rc.1 validate khi nạp lịch sử và báo:
   "session event at seq N lacks an identified message (gateway/internal)".

Cách dùng:
  python3 tools/dsh-session-doctor.py scan                 # chỉ đọc, liệt kê file lỗi
  python3 tools/dsh-session-doctor.py fix --apply          # vá (tự backup trước khi ghi)
  python3 tools/dsh-session-doctor.py check <file.zstd>    # validate 1 file sau khi vá

Không dùng thư viện ngoài; chỉ cần `zstd` trong PATH.
"""
from __future__ import annotations

import argparse
import datetime as dt
import glob
import json
import os
import shutil
import subprocess
import sys
import uuid

SESSIONS_GLOB = os.path.expanduser("~/.dsh/sessions/*/*/session.v4.jsonl.zstd")
BACKUP_ROOT = os.path.expanduser("~/.dsh/session-backups")
MESSAGE_TYPES = {
    "developer/message": "developer",
    "system/message": "system",
    "user/message": "user",
    "assistant/message": "assistant",
    "tool/result": "tool",
}
SUPERPOWERS_MARK = "<EXTREMELY_IMPORTANT>"


def read_lines(path: str) -> list[bytes]:
    proc = subprocess.run(["zstd", "-dc", path], capture_output=True)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.decode("utf-8", "replace")[:200] or "zstd fail")
    return proc.stdout.splitlines()


def parse(lines: list[bytes]) -> list[dict]:
    out = []
    for line in lines:
        if not line.strip():
            continue
        out.append(json.loads(line))
    return out


def event_problem(ev: dict) -> str | None:
    """Trả về mô tả lỗi, hoặc None nếu event hợp lệ. Mirror validator của DSH."""
    typ = ev.get("type")
    role = MESSAGE_TYPES.get(typ)
    if role is None:
        return None
    data = ev.get("data")
    if not isinstance(data, dict):
        return "data không phải object"
    msg = data if typ == "user/message" else data.get("message")
    if not isinstance(msg, dict):
        return "thiếu message"
    if not isinstance(msg.get("id"), str) or msg["id"] == "":
        return "thiếu id"
    if msg.get("role") != role:
        return f'role phải là "{role}"'
    src = msg.get("source")
    if not isinstance(src, dict) or not isinstance(src.get("kind"), str) or src["kind"] == "":
        return "source không hợp lệ"
    if not isinstance(msg.get("content"), list):
        return "content không hợp lệ"
    if typ == "system/message" and src["kind"] != "system-prompt":
        return "system source phải là system-prompt"
    if typ == "assistant/message":
        if src["kind"] != "model" or not src.get("provider") or not src.get("model"):
            return "assistant source phải là model + provider/model"
    if typ == "tool/result":
        if src["kind"] != "tool" or not isinstance(src.get("callId"), str) or src["callId"] == "":
            return "tool source phải là tool + callId"
        if msg.get("toolCallId") != src["callId"]:
            return "toolCallId không khớp callId"
    return None


def text_of(msg: dict) -> str:
    parts = []
    for item in msg.get("content") or []:
        if isinstance(item, dict) and isinstance(item.get("text"), str):
            parts.append(item["text"])
    return "".join(parts)


def fix_events(events: list[dict]) -> list[tuple[int, str, str]]:
    """Vá tại chỗ. Trả về danh sách (seq, loại lỗi cũ, cách vá)."""
    changes = []
    for ev in events:
        if ev.get("type") != "user/message":
            continue
        problem = event_problem(ev)
        if problem is None:
            continue
        data = ev.get("data")
        if not isinstance(data, dict):
            continue
        if not isinstance(data.get("id"), str) or data["id"] == "":
            data["id"] = str(uuid.uuid4())
        if data.get("role") != "user":
            data["role"] = "user"
        src = data.get("source")
        if not isinstance(src, dict) or not isinstance(src.get("kind"), str) or src["kind"] == "":
            kind = "superpowers" if SUPERPOWERS_MARK in text_of(data) else "legacy-injected"
            data["source"] = {"kind": kind}
        if not isinstance(data.get("content"), list):
            data["content"] = [{"type": "text", "text": ""}]
        changes.append((ev.get("seq"), problem, "thêm id/role/source"))
    return changes


RUN_STAMP = dt.datetime.now().strftime("%Y%m%d-%H%M%S")


def backup(path: str) -> str:
    stamp = RUN_STAMP
    sess_dir = os.path.basename(os.path.dirname(path))
    dest_dir = os.path.join(BACKUP_ROOT, stamp)
    os.makedirs(dest_dir, exist_ok=True)
    dest = os.path.join(dest_dir, sess_dir + ".zstd")
    shutil.copy2(path, dest)
    return dest


def write_atomic(path: str, events: list[dict]) -> None:
    """Ghi lại file nhưng GIỮ NGUYÊN mtime/atime của file và thư mục.

    DSH sắp lịch sử chat theo thời gian file/thư mục session; vá file mà đổi mtime thì
    danh sách chat nhảy loạn (mọi session vừa vá thành "mới nhất"). Vì vậy chép lại
    timestamp gốc sau khi ghi.
    """
    dir_path = os.path.dirname(path)
    file_stat = os.stat(path)
    dir_stat = os.stat(dir_path)
    plain = "\n".join(json.dumps(ev, ensure_ascii=False, separators=(",", ":")) for ev in events) + "\n"
    tmp_plain = path + ".tmp"
    with open(tmp_plain, "w", encoding="utf-8") as fh:
        fh.write(plain)
    tmp_zst = path + ".new"
    proc = subprocess.run(["zstd", "-q", "-19", "-f", "-o", tmp_zst, tmp_plain], capture_output=True)
    os.remove(tmp_plain)
    if proc.returncode != 0:
        raise RuntimeError("zstd nén lỗi: " + proc.stderr.decode("utf-8", "replace")[:200])
    os.replace(tmp_zst, path)
    os.utime(path, (file_stat.st_atime, file_stat.st_mtime))
    os.utime(dir_path, (dir_stat.st_atime, dir_stat.st_mtime))


def cmd_scan(args) -> int:
    files = sorted(glob.glob(args.glob or SESSIONS_GLOB))
    bad, kinds = [], {}
    for path in files:
        try:
            events = parse(read_lines(path))
        except Exception as exc:  # noqa: BLE001
            bad.append((path, "không đọc được", str(exc)))
            continue
        problems = [(ev.get("seq"), event_problem(ev)) for ev in events]
        problems = [(seq, why) for seq, why in problems if why]
        if problems:
            bad.append((path, problems[0][1], ""))
            for _, why in problems:
                kinds[why] = kinds.get(why, 0) + 1
    print(f"quét {len(files)} file · lỗi {len(bad)}")
    for why, n in sorted(kinds.items(), key=lambda kv: -kv[1]):
        print(f"  {n:4d} × {why}")
    if args.verbose:
        for path, why, extra in bad:
            print(" -", os.path.basename(os.path.dirname(path)), "|", why, extra)
    return 0 if not bad else 1


def cmd_fix(args) -> int:
    files = sorted(glob.glob(args.glob or SESSIONS_GLOB))
    skip = {s for s in (os.environ.get("DSH_SESSION_ID"), os.environ.get("DSH_SKIP_SESSION")) if s}
    fixed = skipped = clean = 0
    for path in files:
        sess = os.path.basename(os.path.dirname(path))
        if any(s in sess for s in skip):
            skipped += 1
            continue
        try:
            events = parse(read_lines(path))
        except Exception as exc:  # noqa: BLE001
            print(f"BỎ QUA (không đọc được) {sess}: {exc}")
            skipped += 1
            continue
        changes = fix_events(events)
        if not changes:
            clean += 1
            continue
        remaining = [(ev.get("seq"), event_problem(ev)) for ev in events]
        remaining = [(seq, why) for seq, why in remaining if why]
        if remaining:
            print(f"BỎ QUA (còn lỗi khác) {sess}: seq {remaining[0][0]} {remaining[0][1]}")
            skipped += 1
            continue
        if not args.apply:
            print(f"DRY {sess}: vá {len(changes)} event")
            fixed += 1
            continue
        dest = backup(path)
        write_atomic(path, events)
        again = [(ev.get("seq"), event_problem(ev)) for ev in parse(read_lines(path))]
        again = [(seq, why) for seq, why in again if why]
        if again:
            print(f"LỖI sau khi vá {sess}: {again[:2]} (backup: {dest})")
            return 1
        print(f"OK {sess}: vá {len(changes)} event (backup: {os.path.basename(dest)})")
        fixed += 1
    print(f"tổng: vá {fixed} · sạch {clean} · bỏ qua {skipped} · dry={not args.apply}")
    return 0


def cmd_restore_mtime(args) -> int:
    """Vá file làm mtime nhảy về 'bây giờ' -> trả lại mtime gốc lấy từ backup."""
    backups = sorted(glob.glob(os.path.join(BACKUP_ROOT, "*", "*.zstd")))
    if not backups:
        print("không thấy backup nào trong", BACKUP_ROOT)
        return 1
    live = {}
    for path in glob.glob(SESSIONS_GLOB):
        live[os.path.basename(os.path.dirname(path))] = path
    done = miss = 0
    for backup_path in backups:
        sess = os.path.basename(backup_path)[: -len(".zstd")]
        target = live.get(sess)
        if not target:
            miss += 1
            continue
        st = os.stat(backup_path)
        if args.apply:
            os.utime(target, (st.st_atime, st.st_mtime))
            os.utime(os.path.dirname(target), (st.st_atime, st.st_mtime))
        done += 1
    print(f"{(len(backups))} backup · {'đã trả' if args.apply else 'sẽ trả'} {done} · không tìm thấy {miss} · apply={args.apply}")
    return 0


def cmd_check(args) -> int:
    for path in args.files:
        try:
            events = parse(read_lines(path))
        except Exception as exc:  # noqa: BLE001
            print(f"FAIL {path}: {exc}")
            return 1
        problems = [(ev.get("seq"), event_problem(ev)) for ev in events]
        problems = [(seq, why) for seq, why in problems if why]
        if problems:
            print(f"FAIL {path}: {problems[:3]}")
            return 1
        print(f"OK   {os.path.basename(os.path.dirname(path))}: {len(events)} event hợp lệ")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Quét/vá session DSH lỗi schema")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_scan = sub.add_parser("scan", help="liệt kê file lỗi")
    p_scan.add_argument("--glob", default="")
    p_scan.add_argument("-v", "--verbose", action="store_true")
    p_scan.set_defaults(func=cmd_scan)

    p_fix = sub.add_parser("fix", help="vá file lỗi (mặc định dry-run)")
    p_fix.add_argument("--apply", action="store_true")
    p_fix.add_argument("--glob", default="")
    p_fix.set_defaults(func=cmd_fix)

    p_mtime = sub.add_parser("restore-mtime", help="trả mtime file+thư mục session về như bản backup")
    p_mtime.add_argument("--apply", action="store_true")
    p_mtime.set_defaults(func=cmd_restore_mtime)

    p_check = sub.add_parser("check", help="validate 1 hoặc nhiều file")
    p_check.add_argument("files", nargs="+")
    p_check.set_defaults(func=cmd_check)

    args = ap.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
