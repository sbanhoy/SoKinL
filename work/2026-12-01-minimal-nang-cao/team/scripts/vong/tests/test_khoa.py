"""Test cho khoá render + gậy (Task 4).

Mọi test dùng thư mục tạm; không đụng `agentvid-kits-2026-10/.claims/render`,
không gọi baton thật, không phụ thuộc tiến trình render đang chạy trên máy.
"""
import os
import subprocess
import sys
import tempfile
import time
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import khoa  # noqa: E402

KHOA_MINH = "vong-mnc.lock"
KHOA_NGUOI = "claude-rab-x.lock"


def ghi_khoa(thu_muc, ten, pid, viec="thu"):
    """Ghi một file khoá đúng khuôn `render-ab.sh` và trả đường dẫn."""
    path = os.path.join(thu_muc, ten)
    with open(path, "w", encoding="utf-8") as f:
        f.write("%d %d vong-mnc %s\n" % (pid, int(time.time()), viec))
    return path


def pid_da_chet():
    """pid của một tiến trình con đã thoát thật (không đoán số)."""
    p = subprocess.Popen([sys.executable, "-c", "pass"])
    p.wait()
    return p.pid


def goc_workspace():
    """Gốc workspace: thư mục có `tools/brain/baton.mjs`."""
    d = os.path.dirname(os.path.abspath(khoa.__file__))
    while True:
        if os.path.exists(os.path.join(d, "tools", "brain", "baton.mjs")):
            return d
        cha = os.path.dirname(d)
        if cha == d:
            raise AssertionError("không tìm thấy gốc workspace")
        d = cha


class TestKhoa(unittest.TestCase):
    def setUp(self):
        self.td = tempfile.TemporaryDirectory(prefix="test-khoa-")
        self.d = self.td.name
        # Không cho test phụ thuộc tiến trình `make.sh .* render` của máy.
        self._kiem_make_cu = khoa.KIEM_MAKE
        khoa.KIEM_MAKE = lambda: False

    def tearDown(self):
        khoa.KIEM_MAKE = self._kiem_make_cu
        self.td.cleanup()

    def test_khong_xoa_khoa_nguoi_khac(self):
        """Review Focus 4: khoá bên khác (pid sống) -> giu None, nha không xoá."""
        khoa_nguoi = ghi_khoa(self.d, KHOA_NGUOI, os.getpid())

        self.assertFalse(khoa.khoa_trong(self.d))
        self.assertIsNone(khoa.giu(self.d, "thu"))
        self.assertTrue(os.path.exists(khoa_nguoi))
        self.assertFalse(os.path.exists(os.path.join(self.d, KHOA_MINH)))

        khoa.nha(khoa_nguoi)
        self.assertTrue(os.path.exists(khoa_nguoi))
        self.assertFalse(khoa.khoa_trong(self.d))

    def test_nha_chi_file_cua_minh(self):
        """`vong-mnc.lock` mang pid bên khác: nha không được xoá (chỉ tên file là chưa đủ)."""
        con = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(30)"])
        try:
            khoa_nguoi = ghi_khoa(self.d, KHOA_MINH, con.pid)
            self.assertFalse(khoa.khoa_trong(self.d))

            khoa.nha(khoa_nguoi)
            self.assertTrue(os.path.exists(khoa_nguoi))
            self.assertIsNone(khoa.giu(self.d, "thu"))
            self.assertTrue(os.path.exists(khoa_nguoi))
        finally:
            con.kill()
            con.wait()

    def test_cho_dung_khi_stop(self):
        """dung_khi (STOP/hết giờ) bật -> cho_giu trả None, không treo, ngủ 1 nhịp."""
        ghi_khoa(self.d, KHOA_NGUOI, os.getpid())
        dem = {"ngu": 0, "hoi": 0}

        def dung_khi():
            dem["hoi"] += 1
            return dem["hoi"] >= 2

        def ngu(giay):
            dem["ngu"] += 1
            self.assertEqual(giay, 0.01)

        t0 = time.time()
        ket = khoa.cho_giu(self.d, "thu", 0.01, dung_khi, ngu=ngu)
        mat = time.time() - t0

        self.assertIsNone(ket)
        self.assertEqual(dem["hoi"], 2)
        self.assertEqual(dem["ngu"], 1)
        self.assertLess(mat, 2.0)
        self.assertFalse(os.path.exists(os.path.join(self.d, KHOA_MINH)))

    def test_giu_nha(self):
        """Thư mục trống -> giữ được; đang giữ thì bận; nhả xong thì trống lại."""
        path = khoa.giu(self.d, "so-1")

        self.assertIsNotNone(path)
        self.assertTrue(os.path.isabs(path))
        self.assertEqual(os.path.dirname(path), os.path.abspath(self.d))
        self.assertEqual(os.path.basename(path), KHOA_MINH)

        with open(path, encoding="utf-8") as f:
            dong = f.readline().strip().split()
        self.assertEqual(len(dong), 4)
        self.assertEqual(int(dong[0]), os.getpid())
        self.assertGreater(int(dong[1]), 1600000000)
        self.assertEqual(dong[2:], ["vong-mnc", "so-1"])
        self.assertTrue(os.path.exists(path))

        # Tự giữ cũng tính là bận, và file đã có thì không ghi đè.
        self.assertFalse(khoa.khoa_trong(self.d))
        self.assertIsNone(khoa.giu(self.d, "so-2"))

        khoa.nha(path)
        self.assertFalse(os.path.exists(path))
        self.assertTrue(khoa.khoa_trong(self.d))

    def test_mo_coi_khong_xoa(self):
        """Khoá pid chết = mồ côi: không tính bận nhưng cũng không ai được xoá."""
        mo_coi = ghi_khoa(self.d, KHOA_NGUOI, pid_da_chet())

        self.assertTrue(khoa.khoa_trong(self.d))

        path = khoa.giu(self.d, "so-1")
        self.assertIsNotNone(path)
        self.assertTrue(os.path.exists(mo_coi))

        khoa.nha(mo_coi)
        self.assertTrue(os.path.exists(mo_coi))

        khoa.nha(path)
        self.assertFalse(os.path.exists(path))
        self.assertTrue(os.path.exists(mo_coi))
        self.assertTrue(khoa.khoa_trong(self.d))

    def test_khoa_minh_mo_coi_duoc_don(self):
        """`vong-mnc.lock` của vòng cũ đã chết (bị kill) -> giu dọn và giữ được, không treo."""
        cu = ghi_khoa(self.d, KHOA_MINH, pid_da_chet(), viec="vong-cu")

        self.assertTrue(khoa.khoa_trong(self.d))
        path = khoa.giu(self.d, "so-moi")

        self.assertEqual(path, cu)
        with open(path, encoding="utf-8") as f:
            self.assertEqual(int(f.readline().split()[0]), os.getpid())
        self.assertEqual(
            [t for t in os.listdir(self.d) if t != KHOA_MINH], [],
            "không để lại file tạm",
        )
        khoa.nha(path)
        self.assertFalse(os.path.exists(path))

    def test_gay_lenh_gia(self):
        """Gậy: thay hàm chạy lệnh, kiểm đúng argv/cwd và rc -> bool."""
        goi = []

        def chay(argv, cwd):
            goi.append((list(argv), cwd))
            return self.rc

        cu = khoa.CHAY_LENH
        khoa.CHAY_LENH = chay
        try:
            self.rc = 0
            self.assertTrue(khoa.nhan_gay())
            self.assertTrue(khoa.nha_gay())
            self.rc = 3
            self.assertFalse(khoa.nhan_gay())
        finally:
            khoa.CHAY_LENH = cu

        self.assertEqual(len(goi), 3)
        root = goc_workspace()
        for argv, cwd in goi:
            self.assertEqual(argv[0], "node")
            self.assertEqual(argv[1], os.path.join("tools", "brain", "baton.mjs"))
            self.assertEqual(argv[3:], ["--as", "vong-mnc", "--ttl-min", "30"])
            self.assertEqual(os.path.realpath(cwd), os.path.realpath(root))
        self.assertEqual([g[0][2] for g in goi], ["take", "release", "take"])


if __name__ == "__main__":
    unittest.main()
