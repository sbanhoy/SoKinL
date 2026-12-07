#!/usr/bin/env python3
"""Sinh phiếu lớp 1 / lớp 2 cho vòng DSH tự học (Task 5).

Mẫu nằm cạnh file này (`mau-l1.md`, `mau-l2.md`). Mọi đường dẫn tính theo vị
trí file, không theo cwd. Phiếu đã có thì **giữ nguyên**, không đè (luật của
kế hoạch: chạy lại đúng ID cũ, không sinh phiếu mới).

Chỉ thư viện chuẩn.
"""
import os

# Thư mục script này: <goc>/work/<du-an>/team/scripts/vong
S = os.path.dirname(os.path.abspath(__file__))
# Gốc dự án (nơi có reels/, team/, vong/)
P = os.path.dirname(os.path.dirname(os.path.dirname(S)))
# Gốc workspace (nơi có .agents/, tools/)
WS = os.path.dirname(os.path.dirname(P))

V_MAC_DINH = os.path.join(P, "vong")
MAU = {"l1": os.path.join(S, "mau-l1.md"), "l2": os.path.join(S, "mau-l2.md")}
LOP = ("l1", "l2")


TIEN_TO = "mnc-v-"  # vong.chay() đặt lại từ cau_hinh "tien_to_phieu" (vòng 2: mnc-v2-)


def ma_phieu(video_id, lop):
    """Tên phiếu: `<tiền tố><video>-<lớp>` (mặc định `mnc-v-`)."""
    if lop not in LOP:
        raise ValueError("lớp phải là l1 hoặc l2, nhận: %r" % (lop,))
    return "%s%s-%s" % (TIEN_TO, video_id, lop)


def _kiem_video_id(video_id):
    """ID dùng làm tên thư mục/phiếu: không rỗng, không có dấu phân cách đường dẫn."""
    if not isinstance(video_id, str) or not video_id.strip():
        raise ValueError("video_id rỗng")
    if "/" in video_id or "\\" in video_id or video_id in (".", ".."):
        raise ValueError("video_id có dấu đường dẫn: %r" % (video_id,))
    return video_id


def _tuong_doi(path):
    """Đường dẫn tương đối theo workspace khi nằm trong workspace, ngược lại tuyệt đối."""
    p = os.path.abspath(path)
    if p == WS or p.startswith(WS + os.sep):
        return os.path.relpath(p, WS)
    return p


def _noi_dung(video_id, cfg, lop, v_dir, canh_can_kiem):
    """Nội dung phiếu sau khi thay hết chỗ trống `{{...}}`."""
    cfg = cfg or {}
    out = os.path.join(v_dir, video_id, lop)
    l1 = os.path.join(v_dir, video_id, "l1")

    if lop == "l1":
        pham_vi = "toàn bộ reel, mọi cảnh"
    else:
        so = list(canh_can_kiem or [])
        pham_vi = ("các cảnh " + ", ".join(str(x) for x in so)) if so else "không có cảnh nào"

    thay = {
        "ID": video_id,
        "VIDEO": _tuong_doi(os.path.join(P, "reels", video_id + ".mp4")),
        "OUT": _tuong_doi(out),
        "L1": _tuong_doi(l1),
        "PHIEU_L1": ma_phieu(video_id, "l1"),
        "CANH_CAN_KIEM": pham_vi,
        "TIMEOUT_MIN": int(float(cfg.get("timeout_%s_s" % lop, 3600)) // 60),
        "RISK": cfg.get("risk", "R1"),
        "APPROVED_BY": cfg.get("approved_by", ""),
        "APPROVED_AT": cfg.get("approved_at", ""),
        "MUC_TIEU_CHA": cfg.get("muc_tieu_cha", ""),
    }

    with open(MAU[lop], encoding="utf-8") as f:
        mau = f.read()
    for khoa_thay, gia_tri in thay.items():
        mau = mau.replace("{{%s}}" % khoa_thay, str(gia_tri))
    return mau


def _sinh(video_id, cfg, tasks_dir, lop, v_dir=None, canh_can_kiem=None):
    """Ghi phiếu nếu chưa có; trả id phiếu."""
    video_id = _kiem_video_id(video_id)
    tasks_dir = os.path.abspath(tasks_dir)
    os.makedirs(tasks_dir, exist_ok=True)

    phieu = ma_phieu(video_id, lop)
    path = os.path.join(tasks_dir, phieu + ".md")
    if not os.path.exists(path):
        noi_dung = _noi_dung(video_id, cfg, lop, v_dir or V_MAC_DINH, canh_can_kiem)
        with open(path, "w", encoding="utf-8") as f:
            f.write(noi_dung)
    return phieu


def sinh_l1(video_id, cfg, tasks_dir, v_dir=None):
    """Sinh `.agents/tasks/mnc-v-<id>-l1.md`; phiếu đã có thì giữ nguyên. Trả id phiếu."""
    return _sinh(video_id, cfg, tasks_dir, "l1", v_dir=v_dir)


def sinh_l2(video_id, cfg, tasks_dir, canh_can_kiem, v_dir=None):
    """Sinh `.agents/tasks/mnc-v-<id>-l2.md`; phiếu đã có thì giữ nguyên. Trả id phiếu."""
    return _sinh(video_id, cfg, tasks_dir, "l2", v_dir=v_dir, canh_can_kiem=canh_can_kiem)
