"""Test cho bản 3.1 của vòng (06/12): cổng phong cách, nhóm chu-thuan, hàng chờ Opus soi."""
import json
import os
import sys
import tempfile
import unittest

S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, S)

import chon_video  # noqa: E402
import khoa  # noqa: E402
import so_phu  # noqa: E402
import sinh_phieu  # noqa: E402
import vong  # noqa: E402


def doc_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


class TestV31(unittest.TestCase):
    def setUp(self):
        self.td = tempfile.TemporaryDirectory(prefix="test-v31-")
        self.d = self.td.name
        self.v_dir = os.path.join(self.d, "vong")
        self.tasks_dir = os.path.join(self.d, "tasks")
        self.khoa_dir = os.path.join(self.d, "khoa")
        os.makedirs(self.khoa_dir)
        self._kiem_make_cu = khoa.KIEM_MAKE
        khoa.KIEM_MAKE = lambda: False
        self._l1_cu = vong._dsn_gia_lap_l1
        self._l2_cu = vong._dsn_gia_lap_l2
        self.goi = []
        self.cfg = chon_video.nap_cau_hinh(os.path.join(S, "cau_hinh.json"))

    def tearDown(self):
        vong._dsn_gia_lap_l1, vong._dsn_gia_lap_l2 = self._l1_cu, self._l2_cu
        khoa.KIEM_MAKE = self._kiem_make_cu
        sinh_phieu.TIEN_TO = "mnc-v-"  # chay() đặt tiền tố toàn cục, trả lại cho test khác
        self.td.cleanup()

    def _gan_l1(self, dat, opus_canh=None):
        goc = self._l1_cu

        def l1(video, cfg, v_dir):
            self.goi.append((video, "l1"))
            out = os.path.join(v_dir, video, "l1")
            os.makedirs(out, exist_ok=True)
            vong._ghi_json({"dat": dat, "ly_do": "gia lap"}, os.path.join(out, "phong_cach.json"))
            if not dat:
                return 0
            rc = goc(video, cfg, v_dir)
            if opus_canh:
                p = os.path.join(out, "canh.json")
                canh = doc_json(p)
                for c in canh:
                    c["can_opus_soi"] = c.get("canh") in opus_canh
                vong._ghi_json(canh, p)
            return rc

        def l2(video, cfg, v_dir):
            self.goi.append((video, "l2"))
            return self._l2_cu(video, cfg, v_dir)

        vong._dsn_gia_lap_l1, vong._dsn_gia_lap_l2 = l1, l2

    def chay(self, hang):
        return vong.chay(self.cfg, None, True, v_dir=self.v_dir, tasks_dir=self.tasks_dir,
                         khoa_dir=self.khoa_dir, stop_path=os.path.join(self.d, "STOP"),
                         ngu=lambda g: None, hang_cho=lambda cfg, da: hang)

    def test_truot_phong_cach_bo_qua_khong_cong_so(self):
        self._gan_l1(False)
        self.assertEqual(self.chay(["p1", "p2", "p3", "p4"]), "het-video")
        tt = doc_json(os.path.join(self.v_dir, "trang-thai.json"))
        self.assertEqual(tt["da_xu_ly"], ["p1", "p2", "p3", "p4"])
        self.assertEqual(tt.get("truot_phong_cach"), ["p1", "p2", "p3", "p4"])
        self.assertEqual([g for g in self.goi if g[1] == "l2"], [], "video trượt phong cách không được chạy lớp 2")
        so = doc_json(os.path.join(self.v_dir, "so-phu.json"))
        self.assertEqual(sum(len(x) for x in so["nhom"].values()), 0)

    def test_hang_cho_opus_video_dau_va_canh_bat_dong(self):
        self._gan_l1(True, opus_canh={2})
        self.chay(["a"])
        p = os.path.join(self.v_dir, "opus-soi.tsv")
        self.assertTrue(os.path.exists(p))
        dong = open(p, encoding="utf-8").read().strip().splitlines()
        self.assertTrue(any(d.startswith("a\t") and "dau" in d for d in dong))
        self.assertTrue(any(d.startswith("a\t") and "bat-dong:2" in d for d in dong))

    def test_ly_do_opus(self):
        self.assertIn("dau", vong.ly_do_opus(1, []))
        self.assertIn("mau-1/5", vong.ly_do_opus(6, []))
        self.assertEqual(vong.ly_do_opus(3, []), [])
        self.assertIn("bat-dong:4,9", vong.ly_do_opus(3, [4, 9]))

    def test_nhom_co_chu_thuan(self):
        self.assertIn("chu-thuan", so_phu.NHOM_MAC_DINH)
        self.assertIn("chu-thuan", self.cfg["nhom"])
        self.assertEqual(len(so_phu.so_rong()["nhom"]), 13)


if __name__ == "__main__":
    unittest.main()
