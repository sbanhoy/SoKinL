#!/usr/bin/env python3
"""Bảng đăng ký hàm vẽ theo `type` trong plan và hàm mô tả layout tương ứng.

Tự nạp mọi `fx_*.py` nằm cạnh file này, không liệt kê tay tên module:
module khai `RENDERERS = {type: fn}` thì lấy đúng bảng đó; module kiểu cũ chỉ có
hàm `draw_<type>` thì suy ra loại từ tên hàm. Trùng một loại ở hai module là lỗi
cấu hình, in rõ hai tên module. Catalog `catalog/*.json` cho biết `fullframe`
của từng loại; `describe()` gắn cờ đó vào sự kiện layout.
"""
import glob
import importlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

HIDE_WM = ("chu_sau_dau", "tuong_chu", "icon_dap", "the_pip", "the_qr")
RENDERERS, _DESCRIBE, _OWNERS, _FULLFRAME = {}, {}, {}, {}
LOAD_ERRORS = []


def _modules():
    for path in sorted(glob.glob(os.path.join(HERE, "fx_*.py"))):
        name = os.path.splitext(os.path.basename(path))[0]
        if name != "fx_registry":
            yield name


def _functions(mod):
    declared = getattr(mod, "RENDERERS", None)
    if isinstance(declared, dict) and declared:
        return dict(declared), "RENDERERS"
    found = {}
    for attr in dir(mod):
        fn = getattr(mod, attr)
        if (attr.startswith("draw_") and len(attr) > 5 and callable(fn)
                and getattr(fn, "__module__", "") == mod.__name__):
            found[attr[5:]] = fn
    return found, "draw_<type>"


def _catalog():
    frames = {}
    for path in sorted(glob.glob(os.path.join(HERE, "catalog", "*.json"))):
        try:
            data = json.load(open(path, encoding="utf-8"))
        except Exception as exc:  # noqa: BLE001
            LOAD_ERRORS.append((os.path.basename(path), "%s: %s" % (type(exc).__name__, exc)))
            sys.stderr.write("fx_registry: bo qua catalog %s (%s)\n" % (path, exc))
            continue
        if not isinstance(data, dict):
            continue
        for typ, spec in data.items():
            if isinstance(spec, dict):
                frames[typ] = bool(spec.get("fullframe"))
    return frames


def _load():
    _FULLFRAME.update(_catalog())
    for name in _modules():
        try:
            mod = importlib.import_module(name)
        except Exception as exc:  # noqa: BLE001
            LOAD_ERRORS.append((name, "%s: %s" % (type(exc).__name__, exc)))
            sys.stderr.write("fx_registry: bo qua %s (%s)\n" % (name, exc))
            continue
        found, how = _functions(mod)
        for typ, fn in found.items():
            if not isinstance(typ, str) or not typ or not callable(fn):
                sys.stderr.write("fx_registry: %s khai %r khong hop le, bo qua\n" % (name, typ))
                continue
            if typ in RENDERERS:
                raise RuntimeError("fx_registry: loai %r khai trung o %s va %s (kieu %s)" % (
                    typ, _OWNERS[typ], name, how))
            RENDERERS[typ] = fn
            _OWNERS[typ] = name
            if callable(getattr(mod, "describe", None)):
                _DESCRIBE[typ] = mod.describe


def describe(ev, ctx):
    fn = _DESCRIBE.get(ev.get("type"))
    res = fn(ev, ctx) if fn else None
    out = dict(res) if isinstance(res, dict) else {}
    out.setdefault("fullframe", _FULLFRAME.get(ev.get("type"), False))
    return out


_load()
