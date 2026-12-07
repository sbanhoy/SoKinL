#!/usr/bin/env python3
"""Tải thêm reel khi hết 66 reel có sẵn (Task 6 của vòng DSH tự học).

Chỉ thư viện chuẩn. Không cookie, không đăng nhập.

Hai hàm công khai:
  liet_ke(da_co)  -> id mới, giữ thứ tự yt-dlp; lỗi trả [] (không raise).
  tai(id, out_dir, nghi=(20, 40), so_lan_429=3)
                  -> "ok" | "can-dang-nhap" | "429-het-luot" | "loi".

Để test không gọi mạng, không ngủ thật, ba mối nối nằm ở biến module, thay được:
  CHAY     hàm chạy lệnh (mặc định subprocess.run)
  NGU      hàm ngủ (mặc định time.sleep)
  FFPROBE  tên lệnh đo (mặc định "ffprobe")

CHAN_DOAN giữ rc + lỗi của lần gọi `liet_ke` gần nhất để ghi log, không dùng
để quyết định gì.

CLI (tiện chạy tay, chỉ đọc danh sách):
  python3 tai_them.py --reels-dir <reels>   -> in mỗi id mới một dòng
"""
import argparse
import json
import os
import random
import subprocess
import sys
import time

URL_DANH_SACH = "https://www.instagram.com/arthurcbrooks/reels/"
URL_REEL = "https://www.instagram.com/reel/%s/"
NGHI_MAC_DINH = (20, 40)
SO_LAN_429_MAC_DINH = 3
TIMEOUT_LIET_KE_S = 180
TIMEOUT_TAI_S = 600
TIMEOUT_FFPROBE_S = 60

CHAY = subprocess.run
NGU = time.sleep
FFPROBE = "ffprobe"

CHAN_DOAN = {"rc": None, "loi": ""}


def _chay(args, timeout):
    """Một chỗ duy nhất gọi lệnh; test thay CHAY là đủ."""
    return CHAY(args, capture_output=True, text=True, timeout=timeout)


def _stderr(kq):
    return (getattr(kq, "stderr", "") or "").strip()


def _stdout(kq):
    return (getattr(kq, "stdout", "") or "")


def _ngan(err):
    """Gộp stderr thành một dòng ngắn để ghi log."""
    return " ".join(err.split())[:300]


def liet_ke(da_co):
    """Id reel mới chưa có trong `da_co`. Lỗi mạng/bị chặn thì trả [].

    Ghi rc + lỗi vào CHAN_DOAN để người gọi ghi được log thật.
    """
    CHAN_DOAN["rc"] = None
    CHAN_DOAN["loi"] = ""
    lenh = [
        "uvx",
        "yt-dlp@latest",
        "--flat-playlist",
        "--print",
        "id",
        URL_DANH_SACH,
    ]
    try:
        kq = _chay(lenh, TIMEOUT_LIET_KE_S)
    except Exception as exc:  # noqa: BLE001 - không được raise ra ngoài
        CHAN_DOAN["rc"] = -1
        CHAN_DOAN["loi"] = "%s: %s" % (type(exc).__name__, exc)
        return []
    rc = getattr(kq, "returncode", 1)
    CHAN_DOAN["rc"] = rc
    if rc != 0:
        CHAN_DOAN["loi"] = _ngan(_stderr(kq)) or ("rc=%s" % rc)
        return []
    toan_bo = _stdout(kq)
    if not toan_bo.strip():
        return []
    ket_qua = []
    for dong in toan_bo.splitlines():
        vid = dong.strip()
        if not vid or vid in da_co or vid in ket_qua:
            continue
        ket_qua.append(vid)
    return ket_qua


def _ffprobe_dat(path):
    """Có luồng hình và thời lượng > 0 thì đạt."""
    lenh = [
        FFPROBE,
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=codec_type:format=duration",
        "-of",
        "json",
        path,
    ]
    try:
        kq = _chay(lenh, TIMEOUT_FFPROBE_S)
    except Exception:  # noqa: BLE001 - coi như hỏng
        return False
    if getattr(kq, "returncode", 1) != 0:
        return False
    try:
        du_lieu = json.loads(_stdout(kq) or "")
    except (TypeError, ValueError):
        return False
    if not isinstance(du_lieu, dict):
        return False
    streams = du_lieu.get("streams") or []
    if not any(isinstance(s, dict) and s.get("codec_type") == "video" for s in streams):
        return False
    try:
        giay = float((du_lieu.get("format") or {}).get("duration"))
    except (TypeError, ValueError):
        return False
    return giay > 0


def _xoa_cua_lan(nhung_file):
    """Chỉ xoá file do chính lần vừa rồi tạo ra, không đụng file cũ."""
    for path, co_truoc in nhung_file:
        if co_truoc or not os.path.exists(path):
            continue
        try:
            os.remove(path)
        except OSError:
            pass


def _nghi_ngau_nhien(nghi):
    """Nghỉ ngẫu nhiên trong khoảng nghi; test thay NGU nên không ngủ thật."""
    try:
        a, b = float(nghi[0]), float(nghi[1])
    except (TypeError, ValueError, IndexError):
        a, b = float(NGHI_MAC_DINH[0]), float(NGHI_MAC_DINH[1])
    if b < a:
        a, b = b, a
    giay = random.uniform(a, b)
    if giay > 0:
        NGU(giay)


def tai(id, out_dir, nghi=NGHI_MAC_DINH, so_lan_429=SO_LAN_429_MAC_DINH):
    """Tải một reel về out_dir/<id>.mp4 (kèm <id>.info.json).

    Trả "ok" khi file tải qua ffprobe. Trả "can-dang-nhap" khi bị chặn đăng nhập,
    "429-het-luot" khi hết lượt thử 429, "loi" với lỗi khác.
    """
    os.makedirs(out_dir, exist_ok=True)
    mp4 = os.path.join(out_dir, id + ".mp4")
    info = os.path.join(out_dir, id + ".info.json")
    lenh = [
        "uvx",
        "yt-dlp@latest",
        "-o",
        mp4,
        "--write-info-json",
        "--no-playlist",
        URL_REEL % id,
    ]
    try:
        so_lan = max(1, int(so_lan_429))
    except (TypeError, ValueError):
        so_lan = SO_LAN_429_MAC_DINH
    for lan in range(1, so_lan + 1):
        co_truoc = os.path.exists(mp4)
        co_info_truoc = os.path.exists(info)
        try:
            kq = _chay(lenh, TIMEOUT_TAI_S)
        except Exception:  # noqa: BLE001 - treo/timeout cũng là lỗi
            return "loi"
        rc = getattr(kq, "returncode", 1)
        err = _stderr(kq)
        if rc == 0 and os.path.exists(mp4):
            if _ffprobe_dat(mp4):
                return "ok"
            _xoa_cua_lan(((mp4, co_truoc), (info, co_info_truoc)))
            return "loi"
        if "login" in err.lower():
            return "can-dang-nhap"
        if "429" in err:
            if lan >= so_lan:
                return "429-het-luot"
            _nghi_ngau_nhien(nghi)
            continue
        return "loi"
    return "429-het-luot"


def _ids_trong_reels(reels_dir):
    """Id các reel đã có sẵn (theo .mp4), để CLI lọc như vòng sẽ làm."""
    ket_qua = set()
    try:
        ten = os.listdir(reels_dir)
    except OSError:
        return frozenset()
    for f in ten:
        if f.endswith(".mp4"):
            ket_qua.add(f[: -len(".mp4")])
    return frozenset(ket_qua)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Liệt kê reel mới của @arthurcbrooks")
    parser.add_argument("--reels-dir", required=True, help="thư mục reel đã có (.mp4)")
    args = parser.parse_args(argv)
    da_co = _ids_trong_reels(args.reels_dir)
    ids = liet_ke(da_co)
    for vid in ids:
        print(vid)
    if CHAN_DOAN["rc"] not in (0, None) or CHAN_DOAN["loi"]:
        print(
            "rc=%s · %s" % (CHAN_DOAN["rc"], CHAN_DOAN["loi"]),
            file=sys.stderr,
        )
    return 0 if ids else 1


if __name__ == "__main__":
    sys.exit(main())
