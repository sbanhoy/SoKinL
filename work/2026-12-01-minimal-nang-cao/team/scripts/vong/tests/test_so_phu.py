"""Test cho sổ phủ (Task 3).

Dựng cảnh giả bằng dict thuần, không đọc dữ liệu thật, không gọi mạng.
Cảnh giả theo đúng khuôn `cua_kiem.kiem_video` trả.
"""
import copy
import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import so_phu  # noqa: E402

NHOM = [
    "a-roll-chu", "broll-chu", "tranh-chu", "duong-chu", "duong-minh-hoa",
    "cau-trich", "minh-hoa-giua", "minh-hoa-ben", "vat-chu", "bieu-do",
]
CFG = {"nhom": NHOM, "can_moi_nhom": 3, "toi_thieu_video_moi_nhom": 2}


def canh(so, loai, dat=True, bat_dau=0.0):
    """Một phần tử cảnh như cửa kiểm trả."""
    return {
        "canh": so, "loai": loai, "dat": dat, "ly_do_truot": [],
        "bat_dau": bat_dau, "ket_thuc": bat_dau + 1.0,
        "to_khung": "to-khung/canh_%02d.jpg" % so,
    }


class TestSoPhu(unittest.TestCase):
    def test_cong_khong_trung(self):
        """Cộng cùng video hai lần -> số cảnh không đổi."""
        so = so_phu.so_rong()
        self.assertEqual(len(so["nhom"]), 13)
        for ma in NHOM:
            self.assertEqual(so["nhom"][ma], [])

        lan1 = so_phu.cong(so, "v1", [canh(1, "a-roll-chu"), canh(2, "bieu-do")])
        lan2 = so_phu.cong(lan1, "v1", [canh(1, "a-roll-chu"), canh(2, "bieu-do")])
        self.assertEqual(lan2, lan1)
        self.assertEqual(len(lan2["nhom"]["a-roll-chu"]), 1)
        self.assertEqual(lan2["nhom"]["bieu-do"][0]["bat_dau"], 0.0)

        # Mã cảnh trùng nhưng khác video vẫn là cảnh khác.
        lan3 = so_phu.cong(lan2, "v2", [canh(1, "a-roll-chu")])
        self.assertEqual(len(lan3["nhom"]["a-roll-chu"]), 2)

        # Cảnh chưa đạt, loại lạ, hoặc không phải dict thì không vào sổ.
        lan4 = so_phu.cong(lan3, "v3", [
            canh(3, "bieu-do", dat=False),
            canh(4, "loai-la"),
            {"loai": "bieu-do"},
            "khong-phai-dict",
        ])
        self.assertEqual(lan4, lan3)

    def test_hai_video_moi_nhom(self):
        """3 cảnh `bieu-do` cùng 1 video -> nhóm vẫn thiếu (cần >= 2 video)."""
        so = so_phu.so_rong()
        so = so_phu.cong(so, "v1", [canh(1, "bieu-do"), canh(2, "bieu-do"), canh(3, "bieu-do")])
        thieu = so_phu.nhom_thieu(so, CFG)
        self.assertIn("bieu-do", thieu)
        self.assertEqual(thieu, [ma for ma in NHOM if ma in thieu])
        self.assertFalse(so_phu.du_dich(so, CFG))

        # Thêm 1 cảnh cùng nhóm từ video thứ hai -> đủ, và nhóm thôi thiếu.
        so = so_phu.cong(so, "v2", [canh(1, "bieu-do")])
        self.assertNotIn("bieu-do", so_phu.nhom_thieu(so, CFG))

    def test_du_dich(self):
        """Đủ 13 x 3 cảnh, mỗi nhóm từ >= 2 video -> True."""
        so = so_phu.so_rong()
        for i, ma in enumerate(NHOM):
            # Mỗi nhóm 3 cảnh từ 2 video (số cảnh chỉ cần khác nhau trong cùng video).
            dau = i * 3 + 1
            so = so_phu.cong(so, "v1", [canh(dau, ma), canh(dau + 1, ma)])
            so = so_phu.cong(so, "v2", [canh(dau, ma)])
        self.assertEqual(so_phu.nhom_thieu(so, CFG), [])
        self.assertTrue(so_phu.du_dich(so, CFG))

        # Bỏ 1 cảnh của nhóm cuối -> nhóm đó thiếu lại.
        so["nhom"]["bieu-do"].pop()
        self.assertEqual(so_phu.nhom_thieu(so, CFG), ["bieu-do"])
        self.assertFalse(so_phu.du_dich(so, CFG))

    def test_bat_bien(self):
        """`cong` không sửa dict đầu vào (so, canh_dat, entry)."""
        so = so_phu.so_rong()
        so = so_phu.cong(so, "v1", [canh(2, "bieu-do")])
        canh_dat = [canh(1, "a-roll-chu"), canh(3, "bieu-do")]
        so_truoc = copy.deepcopy(so)
        canh_truoc = copy.deepcopy(canh_dat)

        moi = so_phu.cong(so, "v2", canh_dat)
        self.assertEqual(so, so_truoc)
        self.assertEqual(canh_dat, canh_truoc)
        self.assertEqual(len(moi["nhom"]["bieu-do"]), 2)

        # Sửa sổ mới không được chạm sổ cũ (deep copy).
        moi["nhom"]["bieu-do"][0]["canh"] = 99
        self.assertEqual(so, so_truoc)
        self.assertEqual(moi["nhom"]["bieu-do"][1]["canh"], 3)

    def test_ghi_nap(self):
        """Ghi/nạp qua thư mục tạm: tạo thư mục cha, không để lại file tạm."""
        so = so_phu.cong(so_phu.so_rong(), "v1", [canh(1, "cau-trich")])
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "chua", "co", "so-phu.json")
            so_phu.ghi(so, path)
            self.assertEqual(os.listdir(os.path.dirname(path)), ["so-phu.json"])
            with open(path, encoding="utf-8") as f:
                self.assertEqual(json.load(f), so)
            self.assertEqual(so_phu.nap(path), so)

            # Nạp file không tồn tại -> sổ rỗng, không raise.
            self.assertEqual(so_phu.nap(os.path.join(tmp, "khong-co.json")), so_phu.so_rong())

            # Ghi đè sổ cũ vẫn đọc lại đúng, không còn file tạm.
            so_phu.ghi(so_phu.so_rong(), path)
            self.assertEqual(so_phu.nap(path), so_phu.so_rong())
            self.assertEqual(os.listdir(os.path.dirname(path)), ["so-phu.json"])


if __name__ == "__main__":
    unittest.main()
