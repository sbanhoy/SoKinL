#!/usr/bin/env python3
"""Nối lại danh sách chat DSH: thêm session có file trên đĩa nhưng rơi khỏi
`sessionIds` của workspace, và xếp lại theo NGÀY TẠO giảm dần.

Vì sao cần: DSH lưu thứ tự chat trong `~/.dsh/storages/workspace.json`
(tables.workspaces.<id>.sessionIds). Khi session hỏng/không nạp được, id bị rơi
khỏi danh sách này; file vẫn còn trên đĩa nên chat "mất tích" khỏi sidebar dù
đã vá xong. Script này đối chiếu file thật với danh sách và xếp lại.

Dùng:
  python3 tools/dsh-workspace-relink.py            # dry-run, in ra sẽ thêm bao nhiêu
  python3 tools/dsh-workspace-relink.py --apply    # ghi (tự backup trước)

Lưu ý: DSH phải khởi động lại (hoặc ít nhất không ghi đè workspace.json) để đọc
bản mới. Script giữ nguyên pinnedSessionIds và archivedSessionIds.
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

STORAGE = os.path.expanduser("~/.dsh/storages/workspace.json")
SESSIONS = os.path.expanduser("~/.dsh/sessions/*/*/session.v4.jsonl.zstd")


def session_meta() -> dict[str, dict]:
    """id -> {cwd, createdAt, path} cho mọi file session trên đĩa."""
    out: dict[str, dict] = {}
    for path in glob.glob(SESSIONS):
        sid = os.path.basename(os.path.dirname(path))
        try:
            raw = subprocess.run(["zstd", "-dc", path], capture_output=True, timeout=30).stdout
            first = json.loads(raw.splitlines()[0])
        except Exception:  # noqa: BLE001
            continue
        out[sid] = {"cwd": first.get("cwd"), "createdAt": first.get("createdAt") or 0, "path": path}
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()

    storage = json.load(open(STORAGE, encoding="utf-8"))
    meta = session_meta()
    workspaces = storage["tables"]["workspaces"]

    added_total = 0
    for wid, rec in workspaces.items():
        path = rec.get("path") or ""
        canonical = os.path.realpath(path)
        ids = list(rec.get("sessionIds") or [])
        have = set(ids)

        # mọi session có cwd thuộc workspace này (so theo đường dẫn thật để bắt cả symlink)
        candidates = [
            sid for sid, m in meta.items()
            if m["cwd"] and os.path.realpath(m["cwd"]) == canonical
        ]
        missing = [sid for sid in candidates if sid not in have]
        dead = [sid for sid in ids if sid not in meta]
        if missing:
            added_total += len(missing)
        print(f"{rec.get('title', wid[:8]):22s} hiện {len(ids):3d} · file khớp {len(candidates):3d} "
              f"· thiếu trong list {len(missing):3d} · id mất file {len(dead):3d}")
        if not (missing or args.apply):
            continue

        merged = [sid for sid in ids if sid in meta] + missing
        merged.sort(key=lambda sid: -meta[sid]["createdAt"])
        rec["sessionIds"] = merged

    if not args.apply:
        print(f"~ sẽ thêm {added_total} session. Chạy lại với --apply để ghi.")
        return 0

    stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    backup = STORAGE + ".bak-relink-" + stamp
    shutil.copy2(STORAGE, backup)
    tmp = STORAGE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(storage, fh, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, STORAGE)
    print(f"đã ghi {STORAGE} (backup: {os.path.basename(backup)}) · thêm {added_total} session")
    return 0


if __name__ == "__main__":
    sys.exit(main())
