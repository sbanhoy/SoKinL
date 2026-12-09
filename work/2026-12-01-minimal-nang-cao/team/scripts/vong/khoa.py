#!/usr/bin/env python3
"""Khoá render + gậy chỉ huy cho vòng (Task 4).

Cùng luật với `busy()` của `tools/core/render-ab.sh`:
- bận khi có file `.lock` trong thư mục khoá mà pid dòng đầu còn sống (`kill -0`),
- hoặc có tiến trình `make.sh .* render` đang chạy,
- file khoá có pid chết là mồ côi: không tính bận, nhưng **không ai được xoá**.

Chỉ thư viện chuẩn. Hai chỗ đụng máy được đặt sau biến module để test thay:
`KIEM_MAKE` (kiểm `make.sh .* render`), `NGU` (hàm ngủ), `CHAY_LENH` (chạy lệnh gậy).

Luật an toàn: thà coi là bận còn hơn chạy ffmpeg chồng. Kiểm lỗi -> coi như bận.
"""
import os
import subprocess
import time

# Thư mục khoá mặc định, tính từ gốc workspace.
THU_MUC_KHOA = os.path.join("agentvid-kits-2026-10", ".claims", "render")
TEN_KHOA = "vong-mnc.lock"
TEN_GAY = "vong-mnc"
TTL_PHUT = 30


def _tim_goc():
    """Gốc workspace: thư mục cha gần nhất có `tools/brain/baton.mjs`."""
    d = os.path.dirname(os.path.abspath(__file__))
    while True:
        if os.path.exists(os.path.join(d, "tools", "brain", "baton.mjs")):
            return d
        cha = os.path.dirname(d)
        if cha == d:
            # Không thấy (máy lạ): lùi 5 cấp theo vị trí file trong repo.
            goc = os.path.dirname(os.path.abspath(__file__))
            for _ in range(5):
                goc = os.path.dirname(goc)
            return goc
        d = cha


# Gốc workspace, tính theo vị trí file (không hard-code đường dẫn máy).
GOC = _tim_goc()


def _kiem_make_that():
    """Có tiến trình `make.sh .* render` đang chạy? (cùng mẫu với render-ab.sh)"""
    try:
        r = subprocess.run(
            ["pgrep", "-f", "make.sh .* render"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=5,
        )
    except (OSError, subprocess.SubprocessError):
        return False
    return r.returncode == 0


def _chay_that(argv, cwd):
    """Chạy lệnh, trả mã thoát. Không nối stdout/stderr vào log của vòng."""
    try:
        r = subprocess.run(argv, cwd=cwd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except OSError:
        return 127
    return r.returncode


def _ngu_that(giay):
    time.sleep(giay)


# Ba điểm đụng máy, test được phép thay.
KIEM_MAKE = _kiem_make_that
CHAY_LENH = _chay_that
NGU = _ngu_that


def _doc_pid(path):
    """pid dòng đầu file khoá; không đọc được / không phải số dương -> None."""
    try:
        with open(path, encoding="utf-8", errors="replace") as f:
            dong = f.readline().strip()
    except OSError:
        return None
    phan = dong.split()
    if not phan:
        return None
    try:
        pid = int(phan[0])
    except ValueError:
        return None
    return pid if pid > 0 else None


def _pid_song(pid):
    """pid còn sống? (EPERM = có tiến trình nhưng không phải của mình -> vẫn sống)"""
    if not isinstance(pid, int) or pid <= 0:
        return False
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    except OSError:
        return False
    return True


def khoa_trong(dir, kiem_make=None):
    """Thư mục khoá có trống không (True = được giữ).

    File `.lock` có pid sống, hoặc tiến trình render đang chạy -> bận (False).
    File mồ côi (pid chết) không tính bận và không bị đụng tới.
    """
    thu_muc = os.path.abspath(dir)
    try:
        ten = sorted(os.listdir(thu_muc))
    except OSError:
        ten = []

    for t in ten:
        if not t.endswith(".lock"):
            continue
        path = os.path.join(thu_muc, t)
        if not os.path.isfile(path):
            continue
        if _pid_song(_doc_pid(path)):
            return False

    kiem = kiem_make if kiem_make is not None else KIEM_MAKE
    try:
        co_make = bool(kiem())
    except Exception:
        # Không kiểm được thì coi là bận: thà chờ còn hơn render chồng.
        return False
    return not co_make


def giu(dir, viec, kiem_make=None):
    """Giữ khoá `<dir>/vong-mnc.lock`; trả đường dẫn, hoặc None nếu bận/đã có file."""
    thu_muc = os.path.abspath(dir)
    try:
        os.makedirs(thu_muc, exist_ok=True)
    except OSError:
        return None

    if not khoa_trong(thu_muc, kiem_make=kiem_make):
        return None

    path = os.path.join(thu_muc, TEN_KHOA)
    mot_dong = " ".join(str(viec).split())
    dong = "%d %d %s %s\n" % (os.getpid(), int(time.time()), TEN_GAY, mot_dong)

    try:
        fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o644)
    except FileExistsError:
        # Khoá của chính vòng (vòng cũ bị kill) mà pid đã chết thì dọn rồi thử lại 1 lần.
        if not _don_khoa_minh_mo_coi(path):
            return None
        try:
            fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o644)
        except OSError:
            return None
    except OSError:
        return None

    try:
        os.write(fd, dong.encode("utf-8"))
        os.fsync(fd)
    except OSError:
        try:
            os.close(fd)
        except OSError:
            pass
        _xoa_bo(path)  # chỉ file vừa tạo bằng O_EXCL ở trên
        return None
    try:
        os.close(fd)
    except OSError:
        pass
    return path


def _mo_coi(path):
    """File khoá ghi pid hợp lệ mà pid đó đã chết (chưa ghi xong/đọc lỗi thì không tính)."""
    pid = _doc_pid(path)
    return pid is not None and not _pid_song(pid)


def _don_khoa_minh_mo_coi(path):
    """Dọn `vong-mnc.lock` mồ côi (pid chết). True nếu đã dọn.

    Đổi tên sang file tạm riêng trước rồi mới kiểm pid, để không xoá nhầm khoá
    mà một vòng khác vừa tạo lại giữa lúc đọc và lúc xoá; sai thì trả về chỗ cũ.
    """
    if os.path.basename(path) != TEN_KHOA or not _mo_coi(path):
        return False
    tam = "%s.don-%d" % (path, os.getpid())
    try:
        os.rename(path, tam)
    except OSError:
        return False
    if not _mo_coi(tam):
        try:
            os.link(tam, path)  # trả lại chỗ cũ, không đè nếu đã có khoá mới
        except OSError:
            pass
        _xoa_bo(tam)
        return False
    _xoa_bo(tam)
    return True


def _xoa_bo(path):
    try:
        os.unlink(path)
    except OSError:
        pass


def nha(path):
    """Nhả khoá: chỉ xoá `vong-mnc.lock` mà pid dòng đầu là pid của chính mình."""
    if not path:
        return
    path = os.path.abspath(path)
    if os.path.basename(path) != TEN_KHOA:
        return
    if _doc_pid(path) != os.getpid():
        return
    _xoa_bo(path)


def cho_giu(dir, viec, cho_s, dung_khi, ngu=None, kiem_make=None):
    """Lặp `giu` tới khi được khoá; `dung_khi()` True (STOP/hết giờ) thì trả None."""
    ngu = ngu if ngu is not None else NGU
    try:
        cho = max(0.0, float(cho_s))
    except (TypeError, ValueError):
        cho = 0.0

    while True:
        path = giu(dir, viec, kiem_make=kiem_make)
        if path is not None:
            return path
        try:
            dung = bool(dung_khi())
        except Exception:
            dung = True  # không hỏi được thì dừng, không treo vòng
        if dung:
            return None
        ngu(cho)


def _lenh_gay(dong_tu):
    return [
        "node",
        os.path.join("tools", "brain", "baton.mjs"),
        dong_tu,
        "--as", TEN_GAY,
        "--ttl-min", str(TTL_PHUT),
    ]


def _chay_gay(dong_tu, chay=None):
    ham = chay if chay is not None else CHAY_LENH
    try:
        rc = ham(_lenh_gay(dong_tu), GOC)
    except Exception:
        return False
    return rc == 0


def nhan_gay(chay=None):
    """Nhận gậy `vong-mnc` (30 phút). True khi rc == 0."""
    return _chay_gay("take", chay)


def nha_gay(chay=None):
    """Nhả gậy `vong-mnc`. True khi rc == 0 (baton release vẫn trả 0 khi không giữ)."""
    return _chay_gay("release", chay)
