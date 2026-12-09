#!/usr/bin/env python3
"""Vòng DSH tự học (Task 5): ghép các module đã có thành một vòng chạy nền.

Mỗi video: giữ khoá render → nhận gậy → `run-task.sh` (mã 4 thì nhả, chờ
`cho_khoa_s`, thử lại) → nhả gậy → `verify-task.sh` → cửa kiểm máy → nhả khoá
→ cộng sổ → ghi `trang-thai.json` + `log.txt` → nghỉ `nghi_giua_phieu_s`.

Chỉ thư viện chuẩn. Đường dẫn tính theo vị trí file, không theo cwd.

CLI:
  python3 vong.py [--thu N] [--gia-lap] [--v-dir DIR] [--tasks-dir DIR]
                  [--khoa-dir DIR] [--stop PATH]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

# Thư mục script này: <goc>/work/<du-an>/team/scripts/vong
S = os.path.dirname(os.path.abspath(__file__))
if S not in sys.path:
    sys.path.insert(0, S)

import chon_video  # noqa: E402
import cua_kiem  # noqa: E402
import khoa  # noqa: E402
import sinh_phieu  # noqa: E402
import so_phu  # noqa: E402

# Gốc dự án (reels/, team/, vong/) và gốc workspace (.agents/, tools/).
P = os.path.dirname(os.path.dirname(os.path.dirname(S)))
WS = os.path.dirname(os.path.dirname(P))

REELS = os.path.join(P, "reels")
FFPROBE = os.path.join(P, "team", "n12-ffprobe.tsv")
V_MAC_DINH = os.path.join(P, "vong")
TASKS_MAC_DINH = os.path.join(WS, ".agents", "tasks")
KHOA_MAC_DINH = os.path.join(WS, "agentvid-kits-2026-10", ".claims", "render")
STOP_MAC_DINH = os.path.join(WS, ".agents", "STOP")
RUN_TASK = os.path.join(os.path.expanduser("~"), "claude-bridge", "run-task.sh")
VERIFY_TASK = os.path.join(os.path.expanduser("~"), "claude-bridge", "verify-task.sh")
TG_SH = os.path.join(WS, "tools", "tg.sh")

TEN_GAY = "vong-mnc"
FX = os.path.join(S, "tests", "fx")
# ID video giả cho chế độ gia lập (dữ liệu chép từ tests/fx/).
VIDEO_GIA_LAP = "_mau-0112"

#: Thay được khi test: hàm ngủ mặc định.
NGU = time.sleep


def _la_so(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def _doc_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def _ghi_json(du_lieu, path):
    """Ghi JSON atomic: file tạm cùng thư mục rồi `os.replace`."""
    path = os.path.abspath(path)
    thu_muc = os.path.dirname(path)
    os.makedirs(thu_muc, exist_ok=True)
    fd, tam = tempfile.mkstemp(prefix=".vong-", suffix=".tmp", dir=thu_muc)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(du_lieu, f, ensure_ascii=False, indent=1)
            f.write("\n")
            f.flush()
            os.fsync(f.fileno())
        os.chmod(tam, 0o644)
        os.replace(tam, path)
    except BaseException:
        try:
            os.unlink(tam)
        except OSError:
            pass
        raise


def _duoi(chu, so_ky_tu=400):
    """Đuôi output lỗi để ghi log, không nuốt cả log DSH."""
    chu = (chu or "").strip()
    return chu[-so_ky_tu:] if chu else ""


def _lam_log(path):
    """Trả hàm ghi log: nối `log.txt` và in ra stdout (chạy nền: ra /tmp/vong-mnc.log)."""
    def ghi(msg):
        dong = "%s %s" % (time.strftime("%F %T"), msg)
        try:
            with open(path, "a", encoding="utf-8") as f:
                f.write(dong + "\n")
        except OSError:
            pass
        print(dong, flush=True)
    return ghi


# ---------------------------------------------------------------- trạng thái

def nap_trang_thai(path):
    """Đọc `trang-thai.json`; thiếu/hỏng thì trả khuôn rỗng. Không raise."""
    try:
        du_lieu = _doc_json(path)
    except (OSError, ValueError):
        du_lieu = {}
    if not isinstance(du_lieu, dict):
        du_lieu = {}

    da = du_lieu.get("da_xu_ly")
    hong = du_lieu.get("hong")
    tt = {
        "da_xu_ly": [x for x in da if isinstance(x, str)] if isinstance(da, list) else [],
        "hong": {},
        "truot_phong_cach": [x for x in (du_lieu.get("truot_phong_cach") or []) if isinstance(x, str)],
        "so_vao_so": int(du_lieu.get("so_vao_so") or 0),
    }
    if isinstance(hong, dict):
        for ma, so_lan in hong.items():
            if isinstance(ma, str) and isinstance(so_lan, int) and not isinstance(so_lan, bool) and so_lan > 0:
                tt["hong"][ma] = so_lan
    return tt


def _trang_thai_ra(tt, t0):
    """Khuôn ghi ra file: `chon_video.py` chỉ đọc `da_xu_ly`, phần còn lại để soi lại."""
    return {
        "da_xu_ly": list(tt["da_xu_ly"]),
        "hong": dict(tt["hong"]),
        "bat_dau": t0,
        "so_video": len(tt["da_xu_ly"]),
        "truot_phong_cach": list(tt.get("truot_phong_cach", [])),
        "so_vao_so": int(tt.get("so_vao_so", 0)),
    }


# ------------------------------------------------------------------ gia lập

def _fx(ten):
    return os.path.join(FX, ten)


def _dsn_gia_lap_l1(video, cfg, v_dir):
    """DSH giả lớp 1: chép `tests/fx/canh.json` + tạo tờ khung đủ số cảnh."""
    out = os.path.join(v_dir, video, "l1")
    os.makedirs(os.path.join(out, "to-khung"), exist_ok=True)
    canh = _doc_json(_fx("canh.json"))
    _ghi_json(canh, os.path.join(out, "canh.json"))
    for c in canh:
        if not isinstance(c, dict) or not isinstance(c.get("canh"), int):
            continue
        ten = os.path.join(out, "to-khung", "canh_%02d.jpg" % c["canh"])
        with open(ten, "wb"):
            pass
    _ghi_json({}, os.path.join(out, "loi_tu.json"))
    with open(os.path.join(out, "canh.md"), "w", encoding="utf-8") as f:
        f.write("# cảnh (giả lập)\n%d cảnh, chép từ tests/fx/canh.json\n" % len(canh))
    return 0


def _dsn_gia_lap_l2(video, cfg, v_dir):
    """DSH giả lớp 2: chép `tests/fx/kiem.json` + `bang_da_sua.json`."""
    out = os.path.join(v_dir, video, "l2")
    os.makedirs(out, exist_ok=True)
    for ten in ("kiem.json", "bang_da_sua.json"):
        _ghi_json(_doc_json(_fx(ten)), os.path.join(out, ten))
    kiem = _doc_json(_fx("kiem.json"))
    cho = os.path.join(out, "cho-claude")
    os.makedirs(cho, exist_ok=True)
    for c in kiem:
        if isinstance(c, dict) and c.get("muc_do") == "nghi-ngo":
            with open(os.path.join(cho, "canh_%02d.jpg" % c["canh"]), "wb"):
                pass
    with open(os.path.join(out, "kiem.md"), "w", encoding="utf-8") as f:
        f.write("# kiểm (giả lập)\nchép từ tests/fx/kiem.json — %d cảnh\n" % len(kiem))
    return 0


def _diem_do_gia_lap():
    """Điểm cắt giả: lấy đúng `bat_dau` của fixture (không gọi ffmpeg)."""
    return [c["bat_dau"] for c in _doc_json(_fx("canh.json"))
            if isinstance(c, dict) and _la_so(c.get("bat_dau")) and c["bat_dau"] > 0]


def _khong_render():
    """Gia lập không chạy ffmpeg nên không phải nhường tiến trình render."""
    return False


# ----------------------------------------------------------------- đầu ra

def truot_phong_cach(out_l1):
    """Cổng §0.5 (hướng dẫn 3.1): True khi `phong_cach.json` ghi rõ dat=false. Thiếu file = không chặn."""
    try:
        pc = _doc_json(os.path.join(out_l1, "phong_cach.json"))
    except (OSError, ValueError):
        return False
    return isinstance(pc, dict) and pc.get("dat") is False


def ly_do_opus(thu_tu_vao_so, canh_bat_dong, moi=5):
    """Lớp 3 Opus lấy mẫu: video đầu vào sổ, cứ `moi` video thêm 1, và mọi cảnh DSH/M3 bất đồng."""
    ra = []
    if thu_tu_vao_so == 1:
        ra.append("dau")
    elif moi and thu_tu_vao_so > 1 and (thu_tu_vao_so - 1) % int(moi) == 0:
        ra.append("mau-1/%d" % int(moi))
    if canh_bat_dong:
        ra.append("bat-dong:" + ",".join(str(x) for x in canh_bat_dong))
    return ra


def _ghi_hang_opus(v_dir, video, ly_do):
    with open(os.path.join(v_dir, "opus-soi.tsv"), "a", encoding="utf-8") as f:
        f.write("%s\t%s\t%s\tcho\n" % (video, " ".join(ly_do), time.strftime("%Y-%m-%d %H:%M")))


def _du_dau_ra(lop, out):
    """Đầu ra tối thiểu của một lớp đã có chưa (không thay cho qc=)."""
    try:
        if lop == "l1" and truot_phong_cach(out):
            return True
        if lop == "l1":
            canh = _doc_json(os.path.join(out, "canh.json"))
            return isinstance(canh, list) and len(canh) > 0
        kiem = _doc_json(os.path.join(out, "kiem.json"))
        sua = _doc_json(os.path.join(out, "bang_da_sua.json"))
        return (isinstance(kiem, list) and len(kiem) > 0
                and isinstance(sua, list) and len(sua) > 0)
    except (OSError, ValueError):
        return False


def _luu_tru(out, v_dir, video, lop):
    """Chuyển đầu ra dở vào `vong/<id>/_archive/lan-N/<lop>/`; trả đường dẫn mới."""
    if not os.path.isdir(out) or not os.listdir(out):
        return ""
    goc = os.path.join(v_dir, video, "_archive")
    os.makedirs(goc, exist_ok=True)
    n = 1
    while os.path.exists(os.path.join(goc, "lan-%d" % n)):
        n += 1
    dich = os.path.join(goc, "lan-%d" % n, lop)
    os.makedirs(os.path.dirname(dich), exist_ok=True)
    shutil.move(out, dich)
    return dich


# ------------------------------------------------------------- giao phiếu

def _moi_truong():
    """Môi trường cho wrapper: khai đúng tên người giữ gậy."""
    env = dict(os.environ)
    env["BATON_AS"] = TEN_GAY
    return env


def _chay_lenh(argv):
    """Chạy lệnh ở gốc workspace, gộp stderr vào stdout. Trả (rc, output)."""
    try:
        r = subprocess.run(
            argv, cwd=WS, env=_moi_truong(),
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            text=True, errors="replace",
        )
    except OSError as e:
        return 127, "khong chay duoc: %s" % e
    return r.returncode, (r.stdout or "")


def _nhan_gay(gia_lap, log):
    if gia_lap:
        return True
    ok = khoa.nhan_gay()
    if not ok:
        log("gay: dang o tay nguoi khac")
    return ok


def _nha_gay(gia_lap, log):
    if gia_lap:
        return
    if not khoa.nha_gay():
        log("gay: nha khong thanh cong")


def _chay_run_task(phieu, timeout_s, lop, video, cfg, v_dir, gia_lap):
    if gia_lap:
        if lop == "l1":
            return _dsn_gia_lap_l1(video, cfg, v_dir), ""
        return _dsn_gia_lap_l2(video, cfg, v_dir), ""
    if not os.path.exists(RUN_TASK):
        return 127, "khong thay %s" % RUN_TASK
    return _chay_lenh(["bash", RUN_TASK, phieu, str(int(timeout_s))])


def _chay_verify(phieu, lop, out, gia_lap):
    if gia_lap:
        return (0, "") if _du_dau_ra(lop, out) else (1, "gia-lap: thieu dau ra")
    if not os.path.exists(VERIFY_TASK):
        return 127, "khong thay %s" % VERIFY_TASK
    return _chay_lenh(["bash", VERIFY_TASK, phieu])


def _giao_phieu(phieu, lop, video, cfg, v_dir, khoa_dir, gia_lap,
                dung_khi, ngu, kiem_make, log, viec):
    """Giữ khoá → nhận gậy → run-task → nhả gậy → verify → nhả khoá.

    Trả `ok` | `hong` | `stop`. Mã 4 (bị chặn vì gậy/khoá) không tính là hỏng.
    """
    out = os.path.join(v_dir, video, lop)
    timeout = float(cfg.get("timeout_%s_s" % lop, 3600))
    cho_s = float(cfg.get("cho_khoa_s", 300))

    while True:
        if dung_khi():
            return "stop"
        khoa_path = khoa.cho_giu(khoa_dir, viec, cho_s, dung_khi, ngu=ngu, kiem_make=kiem_make)
        if not khoa_path:
            return "stop"

        cho_lai = False
        try:
            if not _nhan_gay(gia_lap, log):
                cho_lai = True
            else:
                try:
                    rc, ra = _chay_run_task(phieu, timeout, lop, video, cfg, v_dir, gia_lap)
                finally:
                    _nha_gay(gia_lap, log)

                if rc == 3:
                    log("%s: run-task ma 3 (co STOP) -> dung" % phieu)
                    return "stop"
                if rc == 4:
                    log("%s: run-task ma 4 (gay/khoa ban), cho %.0fs roi giao lai" % (phieu, cho_s))
                    cho_lai = True
                elif rc != 0:
                    log("%s: run-task ma %s: %s" % (phieu, rc, _duoi(ra)))
                    return "hong"
                else:
                    rcv, rav = _chay_verify(phieu, lop, out, gia_lap)
                    if rcv != 0 or not _du_dau_ra(lop, out):
                        log("%s: verify ma %s: %s" % (phieu, rcv, _duoi(rav)))
                        return "hong"
                    return "ok"
        finally:
            khoa.nha(khoa_path)

        if cho_lai:
            ngu(cho_s)


def _chay_lop(cfg, video, lop, tt, v_dir, tasks_dir, khoa_dir, gia_lap,
              dung_khi, ngu, kiem_make, log, canh_can_kiem=None):
    """Chạy một lớp, hỏng thì lưu đầu ra dở + chạy lại cùng ID; 2 lần hỏng -> fail2."""
    out = os.path.join(v_dir, video, lop)
    while True:
        if dung_khi():
            return "stop"

        cu = _luu_tru(out, v_dir, video, lop)
        if cu:
            log("%s-%s: luu dau ra do vao %s" % (video, lop, cu))

        if lop == "l1":
            phieu = sinh_phieu.sinh_l1(video, cfg, tasks_dir, v_dir=v_dir)
        else:
            phieu = sinh_phieu.sinh_l2(video, cfg, tasks_dir, canh_can_kiem or [], v_dir=v_dir)

        ket = _giao_phieu(phieu, lop, video, cfg, v_dir, khoa_dir, gia_lap,
                          dung_khi, ngu, kiem_make, log, "%s-%s" % (video, lop))
        if ket in ("ok", "stop"):
            return ket

        tt["hong"][video] = int(tt["hong"].get(video, 0)) + 1
        log("%s-%s: phieu hong lan %d" % (video, lop, tt["hong"][video]))
        if tt["hong"][video] >= 2:
            return "fail2"


# ---------------------------------------------------------------- cửa kiểm

def _cham(cfg, video, v_dir, khoa_dir, gia_lap, dung_khi, ngu, kiem_make, log):
    """Chạy cửa kiểm dưới khoá render (ffmpeg đo điểm cắt). Lỗi -> None, không sập."""
    l1 = os.path.join(v_dir, video, "l1")
    l2 = os.path.join(v_dir, video, "l2")
    cho_s = float(cfg.get("cho_khoa_s", 300))
    khoa_path = khoa.cho_giu(khoa_dir, "cua-kiem-%s" % video, cho_s,
                             dung_khi, ngu=ngu, kiem_make=kiem_make)
    if not khoa_path:
        return None
    try:
        if gia_lap:
            diem = _diem_do_gia_lap()
        else:
            diem = cua_kiem.do_diem_cat(
                os.path.join(REELS, video + ".mp4"), float(cfg["nguong_cat"]))
        kq = cua_kiem.kiem_video(l1, l2, video, cfg, diem)
        with open(os.path.join(v_dir, video, "cua_kiem.json"), "w", encoding="utf-8") as f:
            json.dump(kq, f, ensure_ascii=False, indent=1)
        return kq
    except (OSError, ValueError, RuntimeError) as e:
        log("cua-kiem loi %s: %s" % (video, e))
        return None
    finally:
        khoa.nha(khoa_path)


def canh_can_kiem(canh_l1, so, cfg):
    """Số cảnh lớp 1 thuộc các nhóm còn thiếu trong sổ (lớp 2 chỉ kiểm chừng đó)."""
    thieu = set(so_phu.nhom_thieu(so, cfg))
    ra = []
    for c in canh_l1 or ():
        if not isinstance(c, dict):
            continue
        canh, loai = c.get("canh"), c.get("loai")
        if isinstance(canh, int) and not isinstance(canh, bool) and isinstance(loai, str) and loai in thieu:
            ra.append(canh)
    return ra


# ----------------------------------------------------------------- một video

def _mot_video(cfg, video, so, tt, v_dir, tasks_dir, khoa_dir, gia_lap,
               dung_khi, ngu, kiem_make, log):
    """Chạy trọn một video. Trả {ly_do, so_dat, so}."""
    if int(tt["hong"].get(video, 0)) >= 2:
        log("%s: da hong 2 lan truoc -> fail2" % video)
        return {"ly_do": "fail2", "so_dat": 0, "so": so}

    ket = _chay_lop(cfg, video, "l1", tt, v_dir, tasks_dir, khoa_dir, gia_lap,
                    dung_khi, ngu, kiem_make, log)
    if ket != "ok":
        return {"ly_do": ket, "so_dat": 0, "so": so}

    if truot_phong_cach(os.path.join(v_dir, video, "l1")):
        log("%s: truot cong phong cach -> bo, khong cong so" % video)
        if video not in tt["da_xu_ly"]:
            tt["da_xu_ly"].append(video)
        tt.setdefault("truot_phong_cach", [])
        if video not in tt["truot_phong_cach"]:
            tt["truot_phong_cach"].append(video)
        return {"ly_do": None, "so_dat": None, "so": so}

    try:
        canh_l1 = _doc_json(os.path.join(v_dir, video, "l1", "canh.json"))
    except (OSError, ValueError) as e:
        log("%s: khong doc duoc canh.json lop 1: %s" % (video, e))
        canh_l1 = []
    can_moi = canh_can_kiem(canh_l1, so, cfg)

    if not can_moi:
        log("%s: khong con canh thuoc nhom thieu -> bo qua lop 2" % video)
        if video not in tt["da_xu_ly"]:
            tt["da_xu_ly"].append(video)
        return {"ly_do": None, "so_dat": None, "so": so}

    ket = _chay_lop(cfg, video, "l2", tt, v_dir, tasks_dir, khoa_dir, gia_lap,
                    dung_khi, ngu, kiem_make, log, canh_can_kiem=can_moi)
    if ket != "ok":
        return {"ly_do": ket, "so_dat": 0, "so": so}

    kq = _cham(cfg, video, v_dir, khoa_dir, gia_lap, dung_khi, ngu, kiem_make, log)
    if video not in tt["da_xu_ly"]:
        tt["da_xu_ly"].append(video)

    if kq is None:
        log("%s: cua kiem loi -> khong cong so" % video)
        return {"ly_do": None, "so_dat": 0, "so": so}

    so_dat = sum(1 for c in kq if c.get("dat"))
    so_moi = so_phu.cong(so, video, kq)
    if so_dat:
        tt["so_vao_so"] = int(tt.get("so_vao_so", 0)) + 1
        bat_dong = [c.get("canh") for c in canh_l1 if isinstance(c, dict) and c.get("can_opus_soi") is True]
        ly = ly_do_opus(tt["so_vao_so"], bat_dong, cfg.get("opus_mau_moi", 5))
        if ly:
            _ghi_hang_opus(v_dir, video, ly)
            log("%s: vao hang Opus soi (%s)" % (video, " ".join(ly)))
    log("%s: cua kiem DAT %d/%d, cong vao so" % (video, so_dat, len(kq)))
    return {"ly_do": None, "so_dat": so_dat, "so": so_moi}


# ------------------------------------------------------------------- hàng chờ

def _hang(cfg, tt, gia_lap, hang_cho, v_dir):
    da = frozenset(tt["da_xu_ly"])
    if hang_cho is not None:
        ds = hang_cho(cfg, da) or []
    elif gia_lap:
        ds = [VIDEO_GIA_LAP]
    else:
        ds = chon_video.hang_cho(REELS, FFPROBE, da, float(cfg.get("video_dai_s", 120)),
                                 float(cfg.get("video_ngan_s", 0)))
        ds = chon_video.uu_tien_loc(ds, chon_video.doc_diem_loc(os.path.join(v_dir, "loc")))
    return [v for v in ds if isinstance(v, str) and v not in da]


# ------------------------------------------------------------------ báo tin

def _bang_dem(so, cfg):
    """Một dòng đếm 10 nhóm: `mã cảnh/trần`."""
    can = int(cfg.get("can_moi_nhom", 3))
    nhom = (so or {}).get("nhom") if isinstance(so, dict) else {}
    nhom = nhom if isinstance(nhom, dict) else {}
    phan = []
    for ma in (cfg.get("nhom") or so_phu.NHOM_MAC_DINH):
        ds = nhom.get(ma) or []
        ds = ds if isinstance(ds, list) else []
        so_video = len({d.get("video") for d in ds if isinstance(d, dict)})
        phan.append("%s %d/%d (%d video)" % (ma, len(ds), can, so_video))
    return " · ".join(phan)


def _goi_dong_goi(so, cfg, ly_do, v_dir, log):
    """Gọi Task 7 nếu `dong_goi.py` đã có; chưa có thì ghi log, không sập."""
    try:
        import dong_goi  # noqa: F401  (Task 7, có thể chưa tồn tại)
    except ImportError:
        log("dong-goi: chua-co")
        return
    try:
        ban, anh = dong_goi.dong_goi(so, cfg, ly_do, v_dir)
        log("dong-goi: %s %s" % (ban, anh))
    except Exception as e:  # noqa: BLE001 - Task 7 lỗi không được làm sập vòng
        log("dong-goi loi: %s" % e)


def _bao_tin(cfg, so, ly_do, v_dir, gia_lap, log):
    """Dừng vì bất kỳ lý do gì: đóng gói (nếu có) + một dòng Telegram."""
    bang = _bang_dem(so, cfg)
    _goi_dong_goi(so, cfg, ly_do, v_dir, log)
    noi_dung = "%s · %s" % (ly_do, bang)
    if gia_lap:
        log("tg: (gia-lap, khong gui) %s" % noi_dung)
        return
    if not os.path.exists(TG_SH):
        log("tg: khong thay %s" % TG_SH)
        return
    # tg.sh dùng `notify`, không phải `text` (đọc tools/tg.sh).
    rc, ra = _chay_lenh(["bash", TG_SH, "notify", noi_dung])
    log("tg: rc=%s %s" % (rc, _duoi(ra, 200)))


# --------------------------------------------------------------------- vòng

def chay(cfg, thu=None, gia_lap=False, v_dir=None, tasks_dir=None, khoa_dir=None,
         stop_path=None, ngu=None, hang_cho=None, kiem_make=None, dong_ho=None):
    """Chạy vòng. Trả lý do dừng: du-dich | tran-video | tran-gio | fail2 |
    ba-video-trong | stop | het-video | thu-xong."""
    sinh_phieu.TIEN_TO = str(cfg.get("tien_to_phieu") or "mnc-v-")
    ngu = ngu if ngu is not None else NGU
    dong_ho = dong_ho if dong_ho is not None else time.time
    cfg = dict(cfg or {})

    v_dir = os.path.abspath(v_dir or V_MAC_DINH)
    if tasks_dir is None:
        tasks_dir = os.path.join(v_dir, "tasks") if gia_lap else TASKS_MAC_DINH
    if khoa_dir is None:
        khoa_dir = os.path.join(v_dir, "_khoa") if gia_lap else KHOA_MAC_DINH
    stop_path = stop_path or STOP_MAC_DINH
    if gia_lap and kiem_make is None:
        kiem_make = _khong_render

    os.makedirs(v_dir, exist_ok=True)
    os.makedirs(tasks_dir, exist_ok=True)

    so_path = os.path.join(v_dir, "so-phu.json")
    tt_path = os.path.join(v_dir, "trang-thai.json")
    log = _lam_log(os.path.join(v_dir, "log.txt"))

    so = so_phu.nap(so_path)
    tt = nap_trang_thai(tt_path)
    t0 = dong_ho()
    max_gio = float(cfg.get("max_gio", 48))

    def dung_khi():
        return os.path.exists(stop_path) or (dong_ho() - t0) >= max_gio * 3600

    log("vong bat dau: v_dir=%s thu=%s gia_lap=%s da_xu_ly=%d"
        % (v_dir, thu, gia_lap, len(tt["da_xu_ly"])))

    ly_do = None
    da_chay = 0
    trong_lien = 0
    fail2_lien = 0
    try:
        while True:
            if os.path.exists(stop_path):
                ly_do = "stop"
                break
            if thu is not None and da_chay >= int(thu):
                ly_do = "thu-xong"
                break
            if so_phu.du_dich(so, cfg):
                ly_do = "du-dich"
                break
            if len(tt["da_xu_ly"]) >= int(cfg.get("max_video", 40)):
                ly_do = "tran-video"
                break
            if (dong_ho() - t0) >= max_gio * 3600:
                ly_do = "tran-gio"
                break

            hang = _hang(cfg, tt, gia_lap, hang_cho, v_dir)
            if not hang:
                ly_do = "het-video"
                break

            video = hang[0]
            log("nhan %s (da xu ly %d video)" % (video, len(tt["da_xu_ly"])))
            ket = _mot_video(cfg, video, so, tt, v_dir, tasks_dir, khoa_dir, gia_lap,
                             dung_khi, ngu, kiem_make, log)
            da_chay += 1

            if ket.get("so") is not None:
                so = ket["so"]
                so_phu.ghi(so, so_path)
            _ghi_json(_trang_thai_ra(tt, t0), tt_path)

            if ket.get("ly_do") == "stop":
                ly_do = "stop"
                break
            if ket.get("ly_do") == "fail2":
                # Một video hỏng 2 lần: bỏ video đó, chạy tiếp; chỉ dừng khi N video liền nhau fail2.
                if video not in tt["da_xu_ly"]:
                    tt["da_xu_ly"].append(video)
                _ghi_json(_trang_thai_ra(tt, t0), tt_path)
                fail2_lien += 1
                log("%s: fail2 -> bo video, chay tiep (%d video fail2 lien)" % (video, fail2_lien))
                if fail2_lien >= int(cfg.get("fail2_lien", 3)):
                    ly_do = "fail2"
                    break
                ngu(float(cfg.get("nghi_giua_phieu_s", 180)))
                continue
            fail2_lien = 0

            so_dat = ket.get("so_dat")
            if so_dat == 0:
                trong_lien += 1
            elif so_dat:
                trong_lien = 0
            if trong_lien >= int(cfg.get("ba_video_trong_lien", 3)):
                ly_do = "ba-video-trong"
                break

            # Đừng nghỉ 3 phút nếu đợt đã đủ số video (vd `--thu 1`).
            if thu is not None and da_chay >= int(thu):
                ly_do = "thu-xong"
                break
            ngu(float(cfg.get("nghi_giua_phieu_s", 180)))
    except KeyboardInterrupt:
        ly_do = "stop"
        log("vong: bi ngat (KeyboardInterrupt) -> dung")

    _ghi_json(_trang_thai_ra(tt, t0), tt_path)
    so_phu.ghi(so, so_path)
    _bao_tin(cfg, so, ly_do or "stop", v_dir, gia_lap, log)
    log("vong dung: %s · %s" % (ly_do, _bang_dem(so, cfg)))
    print("vong: %s" % ly_do, flush=True)
    return ly_do


def main(argv=None):
    p = argparse.ArgumentParser(description="Vòng DSH tự học: chạy nền từng reel.")
    p.add_argument("--thu", type=int, default=None, help="chạy thử N video rồi dừng")
    p.add_argument("--gia-lap", action="store_true", help="không gọi DSH/baton/Telegram thật")
    p.add_argument("--v-dir", default=None, help="thư mục dữ liệu chạy (mặc định <du-an>/vong)")
    p.add_argument("--tasks-dir", default=None, help="thư mục phiếu (mặc định .agents/tasks)")
    p.add_argument("--khoa-dir", default=None, help="thư mục khoá render")
    p.add_argument("--stop", default=None, help="file STOP (mặc định .agents/STOP)")
    a = p.parse_args(argv)

    cfg = chon_video.nap_cau_hinh(os.path.join(S, "cau_hinh.json"))
    ly_do = chay(cfg, a.thu, a.gia_lap, v_dir=a.v_dir, tasks_dir=a.tasks_dir,
                 khoa_dir=a.khoa_dir, stop_path=a.stop)
    print("vong: %s" % ly_do, flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
