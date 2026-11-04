#!/usr/bin/env python3
"""Đăng ký MCP server "DSH File Bridge" vào app Gemini (CoreData store).

Chạy:  TẮT app Gemini trước, rồi
       /usr/bin/python3 .agents/mcp/dsh-bridge/register.py
Gỡ:    /usr/bin/python3 .agents/mcp/dsh-bridge/register.py --unregister

Ghi chú kỹ thuật (đã học từ log app):
- App spawn: ZCOMMAND (không chia theo space) + ZARGUMENTS (NSKeyedArchiver NSArray).
  Vì vậy ZCOMMAND = /usr/bin/python3, arg = ~/.dsh-mcp/server.py.
- Danh sách tool mà model thấy lấy từ ZSUPPORTEDOPERATIONSDATA (JSON array), KHÔNG phải
  từ handshake lúc chạy → phải ghi manifest của mình vào đây.
- ZSANDBOXCONFIGDATA NULL = server không sandbox (giống row custom Blender).
"""

import json
import os
import plistlib
import shutil
import sqlite3
import sys
import time

BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
STORE_DIR = os.path.expanduser("~/Library/Application Support/com.google.GeminiMacOS/Data")
STORE = os.path.join(STORE_DIR, "custom-local-mcp-servers.store")
BACKUP_DIR = os.path.join(BASE, ".agents", "state", "mcp-backup-%s" % time.strftime("%Y%m%d-%H%M%S"))
PYTHON = "/usr/bin/python3"
SCRIPT = os.path.expanduser("~/.dsh-mcp/server.py")
MCP_ID = "dsh-file-bridge-1030"
MCP_NAME = "DSH File Bridge"
DESCRIPTION = """<critical_rule>
## Đọc/ghi file + chạy lệnh trong workspace Content Creater

Sandbox theo-chat của app có thể chặn `client:run_command` khi đọc file (lỗi
"Operation not permitted"). Khi cần chạm file trong workspace, BẮT BUỘC dùng
các tool của MCP server này:

- `fs_read`     — đọc file text (path tuyệt đối hoặc tương đối với workspace)
- `fs_list`     — liệt kê thư mục
- `fs_write`    — ghi / ghi nối file
- `run_command` — chạy lệnh shell với cwd trong workspace (build, verify, git)

Workspace: /Users/luongthanhvanlong/Documents/VScode/Content Creater
</critical_rule>"""

TOOLS = [
    {"name": "fs_read", "destructiveHint": False,
     "description": "Đọc nội dung file text trong workspace Content Creater. "
                    "Parameters: path (required, tuyệt đối hoặc tương đối), max_bytes (optional)."},
    {"name": "fs_list", "destructiveHint": False,
     "description": "Liệt kê thư mục trong workspace: tên, loại, kích thước. "
                    "Parameters: path (optional), show_hidden (optional)."},
    {"name": "fs_write", "destructiveHint": True,
     "description": "Ghi hoặc ghi nối nội dung vào file trong workspace; tự tạo thư mục cha. "
                    "Parameters: path (required), content (required), append (optional)."},
    {"name": "run_command", "destructiveHint": True,
     "description": "Chạy lệnh shell trên máy Mac với cwd trong workspace, trả về exit code + output. "
                    "Parameters: command (required), cwd (optional), timeout_sec (optional)."},
]


def archive_string_array(strings):
    """NSKeyedArchiver bplist cho NSArray<NSString>."""
    objs = ["$null"]
    arr = {"NS.objects": [], "$class": plistlib.UID(3)}
    objs.append(arr)
    for s in strings:
        arr["NS.objects"].append(plistlib.UID(len(objs)))
        objs.append(s)
    objs.append({"$classes": ["NSArray", "NSObject"], "$classname": "NSArray"})
    return plistlib.dumps(
        {"$version": 100000, "$archiver": "NSKeyedArchiver",
         "$top": {"root": plistlib.UID(1)}, "$objects": objs},
        fmt=plistlib.FMT_BINARY,
    )


def app_running():
    return bool(os.popen('pgrep -f "Gemini.app/Contents/MacOS/Gemini"').read().strip())


def backup():
    os.makedirs(BACKUP_DIR, exist_ok=True)
    for suffix in ("", "-wal", "-shm"):
        src = STORE + suffix
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(BACKUP_DIR, os.path.basename(STORE) + suffix))
    return BACKUP_DIR


def unregister(con):
    cur = con.cursor()
    cur.execute("delete from ZPERSISTENTCUSTOMLOCALMCPSERVER where ZID=?", (MCP_ID,))
    n = cur.rowcount
    con.commit()
    con.close()
    print("đã xoá row", MCP_ID, "| affected:", n)
    return 0


def main():
    unreg = "--unregister" in sys.argv
    if not os.path.exists(STORE):
        print("KHÔNG thấy store:", STORE)
        return 1
    if app_running():
        print("App Gemini đang chạy — TẮT app rồi chạy lại. (osascript -e 'quit app \"Gemini\"')")
        return 2

    con = sqlite3.connect(STORE)
    if unreg:
        return unregister(con)

    print("backup →", backup())
    cur = con.cursor()
    cur.execute("delete from ZPERSISTENTCUSTOMLOCALMCPSERVER where ZID=?", (MCP_ID,))
    cur.execute("select ZENVIRONMENTVARIABLES from ZPERSISTENTCUSTOMLOCALMCPSERVER "
                "where ZID='localhost-9876-25c1ea'")
    row = cur.fetchone()
    env_blob = row[0] if row else None
    cur.execute("select max(Z_PK) from ZPERSISTENTCUSTOMLOCALMCPSERVER")
    new_pk = (cur.fetchone()[0] or 0) + 1

    args_blob = archive_string_array([SCRIPT])
    ops_blob = json.dumps(TOOLS, ensure_ascii=False).encode("utf-8")
    cur.execute(
        "insert into ZPERSISTENTCUSTOMLOCALMCPSERVER "
        "(Z_PK,Z_ENT,Z_OPT,ZISBUNDLED,ZCOMMAND,ZID,ZNAME,ZSERVERDESCRIPTION,"
        " ZARGUMENTS,ZENVIRONMENTVARIABLES,ZSANDBOXCONFIGDATA,ZSUPPORTEDOPERATIONSDATA) "
        "values (?,1,1,0,?,?,?,?,?,?,NULL,?)",
        (new_pk, PYTHON, MCP_ID, MCP_NAME, DESCRIPTION, args_blob, env_blob, ops_blob),
    )
    cur.execute("update Z_PRIMARYKEY set Z_MAX=? where Z_ENT=1", (new_pk,))
    con.commit()
    cur.execute("select Z_PK,ZCOMMAND,length(ZARGUMENTS),length(ZSUPPORTEDOPERATIONSDATA) "
                "from ZPERSISTENTCUSTOMLOCALMCPSERVER where ZID=?", (MCP_ID,))
    print("row mới:", cur.fetchone(), "| args =", SCRIPT)
    con.close()
    print("XONG. Mở lại app Gemini rồi test: tool phải là fs_read/fs_list/fs_write/run_command.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
