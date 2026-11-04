#!/usr/bin/env python3
"""Chạy 1 lệnh thành tiến trình tách hẳn (double-fork + setsid) để sống qua turn DSH.

Dùng: python3 detach.py <logfile> <cmd> [args...]
In ra PID của tiến trình con.
"""
import os
import sys

logfile = sys.argv[1]
cmd = sys.argv[2:]

if not cmd:
    sys.exit("dùng: detach.py <logfile> <cmd> [args...]")

pid = os.fork()
if pid > 0:
    print(pid)
    sys.exit(0)

os.setsid()

pid2 = os.fork()
if pid2 > 0:
    os._exit(0)  # con giữa thoát, cháu thành session leader, cha = launchd(1)

os.chdir(os.path.dirname(os.path.abspath(__file__)))

fd = os.open(logfile, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o644)
os.dup2(fd, 1)
os.dup2(fd, 2)
devnull = os.open(os.devnull, os.O_RDONLY)
os.dup2(devnull, 0)

os.execv(cmd[0], cmd)
