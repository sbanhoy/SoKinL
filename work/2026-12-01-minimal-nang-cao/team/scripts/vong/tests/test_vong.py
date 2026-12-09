"""Test cho vòng chính + sinh phiếu (Task 5).

Mọi test dùng thư mục tạm cho `v_dir`, `tasks_dir`, `khoa_dir`; file STOP giả
cũng nằm trong thư mục tạm. Không gọi DSH, baton, Telegram thật; không đụng
`agentvid-kits-2026-10/.claims/render` và không tạo `vong/trang-thai.json` thật.
"""
import json
import os
import sys
import tempfile
import unittest

S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, S)

import chon_video  # noqa: E402
import khoa  # noqa: E402
import sinh_phieu  # noqa: E402
import so_phu  # noqa: E402
import vong  # noqa: E402


def doc_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


class TestVong(unittest.TestCase):
    def setUp(self):
        self.td = tempfile.TemporaryDirectory(prefix="test-vong-")
        self.d = self.td.name
        self.v_dir = os.path.join(self.d, "vong")
        self.tasks_dir = os.path.join(self.d, "tasks")
        self.khoa_dir = os.path.join(self.d, "khoa")
        self.stop = os.path.join(self.d, "STOP")
        os.makedirs(self.khoa_dir)

        # Không phụ thuộc tiến trình `make.sh .* render` của máy.
        self._kiem_make_cu = khoa.KIEM_MAKE
        khoa.KIEM_MAKE = lambda: False

        # Đếm số lần "DSH giả" được gọi, để chứng minh không chạy lại video cũ.
        self.goi = []
        self._l1_cu, self._l2_cu = vong._dsn_gia_lap_l1, vong._dsn_gia_lap_l2

        def l1(video, cfg, v_dir):
            self.goi.append((video, "l1"))
            return self._l1_cu(video, cfg, v_dir)

        def l2(video, cfg, v_dir):
            self.goi.append((video, "l2"))
            return self._l2_cu(video, cfg, v_dir)

        vong._dsn_gia_lap_l1, vong._dsn_gia_lap_l2 = l1, l2

        self.cfg = chon_video.nap_cau_hinh(os.path.join(S, "cau_hinh.json"))

    def tearDown(self):
        vong._dsn_gia_lap_l1, vong._dsn_gia_lap_l2 = self._l1_cu, self._l2_cu
        khoa.KIEM_MAKE = self._kiem_make_cu
        sinh_phieu.TIEN_TO = "mnc-v-"  # chay() đặt tiền tố toàn cục, trả lại cho test khác
        self.td.cleanup()

    def chay(self, thu=None, hang_cho=None):
        return vong.chay(
            self.cfg, thu, True,
            v_dir=self.v_dir, tasks_dir=self.tasks_dir, khoa_dir=self.khoa_dir,
            stop_path=self.stop, ngu=lambda giay: None, hang_cho=hang_cho,
        )

    def trang_thai(self):
        return doc_json(os.path.join(self.v_dir, "trang-thai.json"))

    def so_phu(self):
        return doc_json(os.path.join(self.v_dir, "so-phu.json"))

    def test_gia_lap_thu_1(self):
        """--thu 1: chạy đúng 1 video giả rồi dừng `thu-xong`; khoá đã nhả."""
        ly_do = self.chay(thu=1)

        self.assertEqual(ly_do, "thu-xong")
        tt = self.trang_thai()
        self.assertEqual(tt["da_xu_ly"], [vong.VIDEO_GIA_LAP])
        self.assertEqual(len(tt["da_xu_ly"]), 1)

        so = self.so_phu()
        tong = sum(len(ds) for ds in so["nhom"].values())
        self.assertEqual(tong, 22, "fixture có 22 cảnh đạt (cảnh 7 nghi-ngo, 17 mất chữ)")
        self.assertTrue(khoa.khoa_trong(self.khoa_dir), "khoá render còn sót")
        self.assertEqual(len(self.goi), 2, "phải chạy đủ lớp 1 + lớp 2")

    def test_chay_lai_khong_trung(self):
        """Review Focus 3: chạy lại không đếm trùng, không chạy lại video đã xong."""
        hang = lambda cfg, da: ["a", "b"]

        self.assertEqual(self.chay(hang_cho=hang), "het-video")
        tt1 = self.trang_thai()
        so1 = self.so_phu()
        self.assertEqual(tt1["da_xu_ly"], ["a", "b"])
        self.assertEqual(len(self.goi), 4, "2 video × 2 lớp")

        # Lần 2: cả hai đã xong -> không gọi DSH, sổ không đổi.
        self.assertEqual(self.chay(hang_cho=hang), "het-video")
        tt2 = self.trang_thai()
        so2 = self.so_phu()

        self.assertEqual(tt2["da_xu_ly"], ["a", "b"])
        self.assertEqual(len(self.goi), 4, "video đã xong bị chạy lại")
        self.assertEqual(so1, so2, "sổ bị đếm trùng")
        for ds in so2["nhom"].values():
            khoa_dong = [(d["video"], d["canh"]) for d in ds]
            self.assertEqual(len(khoa_dong), len(set(khoa_dong)))

    def _fail2_cho(self, hong):
        """Thay _mot_video: video trong `hong` trả fail2, video khác chạy như cũ."""
        goc = vong._mot_video

        def gia(cfg, video, so, tt, *a, **kw):
            if video in hong:
                tt["hong"][video] = 2
                return {"ly_do": "fail2", "so_dat": 0, "so": so}
            return goc(cfg, video, so, tt, *a, **kw)
        vong._mot_video = gia
        self.addCleanup(setattr, vong, "_mot_video", goc)

    def test_fail2_mot_video_bo_qua(self):
        """Một video hỏng 2 lần: bỏ video đó, vòng chạy tiếp video sau."""
        self._fail2_cho({"x"})
        ly_do = self.chay(hang_cho=lambda cfg, da: ["x", "a"])
        self.assertEqual(ly_do, "het-video")
        self.assertEqual(self.trang_thai()["da_xu_ly"], ["x", "a"])
        self.assertIn(("a", "l1"), self.goi)

    def test_fail2_ba_video_lien_thi_dung(self):
        """Đủ `fail2_lien` video liền nhau fail2 -> dừng fail2; video thường ở giữa thì đếm lại."""
        self._fail2_cho({"x", "y", "z", "w"})
        hang = lambda cfg, da: ["x", "a", "y", "z", "w", "b"]
        self.assertEqual(self.chay(hang_cho=hang), "fail2")
        self.assertEqual(self.trang_thai()["da_xu_ly"], ["x", "a", "y", "z", "w"])

    def test_stop(self):
        """Có file STOP trước lần lặp -> dừng `stop`, không chạy phiếu nào."""
        with open(self.stop, "w", encoding="utf-8") as f:
            f.write("dung\n")

        self.assertEqual(self.chay(thu=1), "stop")
        self.assertEqual(self.goi, [])
        self.assertEqual(self.trang_thai()["da_xu_ly"], [])
        self.assertTrue(khoa.khoa_trong(self.khoa_dir))

    def test_l2_chi_nhom_thieu(self):
        """Lớp 2 chỉ kiểm cảnh thuộc nhóm còn thiếu: a-roll-chu đã đủ -> không có cảnh đó."""
        so = so_phu.so_rong()
        so = so_phu.cong(so, "v1", [
            {"canh": 1, "loai": "a-roll-chu", "dat": True, "bat_dau": 0.0, "ket_thuc": 1.0},
            {"canh": 3, "loai": "a-roll-chu", "dat": True, "bat_dau": 1.0, "ket_thuc": 2.0},
        ])
        so = so_phu.cong(so, "v2", [
            {"canh": 5, "loai": "a-roll-chu", "dat": True, "bat_dau": 0.0, "ket_thuc": 1.0},
        ])
        self.assertNotIn("a-roll-chu", so_phu.nhom_thieu(so, self.cfg))

        canh_l1 = doc_json(os.path.join(S, "tests", "fx", "canh.json"))
        can_moi = vong.canh_can_kiem(canh_l1, so, self.cfg)

        aroll = [c["canh"] for c in canh_l1 if c["loai"] == "a-roll-chu"]
        self.assertTrue(aroll)
        self.assertEqual(set(can_moi) & set(aroll), set(), "lớp 2 vẫn kiểm cảnh a-roll-chu")
        self.assertEqual(set(can_moi) & {2, 4, 7, 12, 17}, {2, 4, 7, 12, 17})

        phieu = sinh_phieu.sinh_l2("_thu", self.cfg, self.tasks_dir, can_moi, v_dir=self.v_dir)
        self.assertEqual(phieu, "mnc-v-_thu-l2")
        with open(os.path.join(self.tasks_dir, phieu + ".md"), encoding="utf-8") as f:
            noi_dung = f.read()
        self.assertIn(", ".join(str(x) for x in can_moi), noi_dung)
        self.assertIn("HUONG-DAN-DSH-KIEM-CHUNG.md", noi_dung)
        self.assertIn("§2b", noi_dung)

    def test_sinh_phieu_khong_de(self):
        """Phiếu đã có thì giữ nguyên; phiếu mới mang meta lấy từ cấu hình."""
        os.makedirs(self.tasks_dir)
        path = os.path.join(self.tasks_dir, "mnc-v-x-l1.md")
        with open(path, "w", encoding="utf-8") as f:
            f.write("GIU-NGUYEN\n")

        self.assertEqual(sinh_phieu.sinh_l1("x", self.cfg, self.tasks_dir), "mnc-v-x-l1")
        with open(path, encoding="utf-8") as f:
            self.assertEqual(f.read(), "GIU-NGUYEN\n")

        phieu = sinh_phieu.sinh_l1("y", self.cfg, self.tasks_dir)
        with open(os.path.join(self.tasks_dir, phieu + ".md"), encoding="utf-8") as f:
            moi = f.read()
        for dong in ("risk=R1", "approved_by=anh-long-0612-vong2",
                     "approved_at=2026-12-06T20:40+07:00",
                     "muc_tieu_cha=M2412-4X4",
                     "timeout_min=%d" % (self.cfg["timeout_l1_s"] // 60)):
            self.assertIn(dong, moi)
        self.assertNotIn("{{", moi, "còn chỗ trống chưa thay")

        phieu2 = sinh_phieu.sinh_l2("y", self.cfg, self.tasks_dir, [2, 4], v_dir=self.v_dir)
        with open(os.path.join(self.tasks_dir, phieu2 + ".md"), encoding="utf-8") as f:
            moi2 = f.read()
        self.assertIn("timeout_min=180", moi2)
        self.assertIn("depends_on=mnc-v-y-l1", moi2)


if __name__ == "__main__":
    unittest.main()
