"""Test cho đóng gói bàn giao (Task 7).

Dựng sổ giả + tờ khung giả bằng PIL trong thư mục tạm; không đọc dữ liệu thật,
không gọi mạng, không đụng `vong/`.
"""
import copy
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from PIL import Image  # noqa: E402

import dong_goi  # noqa: E402

NHOM = [
    "a-roll-chu", "broll-chu", "tranh-chu", "duong-chu", "duong-minh-hoa",
    "cau-trich", "minh-hoa-giua", "minh-hoa-ben", "vat-chu", "bieu-do",
]
CFG = {"nhom": NHOM, "can_moi_nhom": 3, "toi_thieu_video_moi_nhom": 2, "max_gio": 48}


def _khung(path, mau):
    """Tờ khung giả: mỗi tờ một khổ khác nhau để thử co giãn."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.new("RGB", (320 + (len(mau) % 3) * 40, 180), mau).save(path, "JPEG")


def _so_day(goc, so_canh=4):
    """Sổ đủ 10 nhóm, mỗi nhóm `so_canh` cảnh, đủ 2 video mỗi nhóm."""
    so = {"nhom": {}}
    for i, ma in enumerate(NHOM):
        ds = []
        for j in range(so_canh):
            video = "_mau-a" if j < 2 else "_mau-b"
            path = os.path.join(goc, "khung", ma, "canh_%02d.jpg" % (j + 1))
            _khung(path, (30 + i * 20, 60 + j * 40, 90))
            ds.append({
                "video": video, "canh": j + 1,
                "bat_dau": j * 2.5, "ket_thuc": j * 2.5 + 2.5,
                "to_khung": path,
            })
        so["nhom"][ma] = ds
    return so


class TestDongGoi(unittest.TestCase):
    def setUp(self):
        self.td = tempfile.TemporaryDirectory(prefix="test-dong-goi-")
        self.d = self.td.name
        self.out = os.path.join(self.d, "ban-giao")

    def tearDown(self):
        self.td.cleanup()

    def test_md_40_dong(self):
        """Sổ đủ -> MD <= 40 dòng, có đủ 10 tên nhóm, ảnh <= 1800 px."""
        so = _so_day(self.d)
        md_path, jpg_path = dong_goi.dong_goi(so, CFG, "du-dich", self.out)

        self.assertTrue(os.path.isfile(md_path))
        with open(md_path, encoding="utf-8") as f:
            md = f.read()
        self.assertLessEqual(len(md.splitlines()), 40)
        for ma in NHOM:
            self.assertIn(ma, md, "mất tên nhóm %s" % ma)
        self.assertIn("du-dich", md)
        self.assertIn("cua_kiem.py", md)
        # Mỗi nhóm chỉ in 3 cảnh: cảnh thứ 4 không lên bảng.
        self.assertIn("canh_03.jpg", md)
        self.assertNotIn("canh_04.jpg", md)

        self.assertTrue(os.path.isfile(jpg_path))
        with Image.open(jpg_path) as im:
            self.assertLessEqual(im.width, 1800)
            self.assertEqual(im.width, dong_goi.NEN * 2 + 3 * dong_goi.O_RONG + 2 * dong_goi.KHE)
            self.assertEqual(im.height, 24 * 2 + 10 * 340 + 9 * 12)

    def test_goi_thieu(self):
        """Sổ thiếu `minh-hoa-ben` -> MD ghi rõ nhóm thiếu; ảnh vẫn được tạo."""
        so = _so_day(self.d)
        so["nhom"]["minh-hoa-ben"] = []
        md_path, jpg_path = dong_goi.dong_goi(so, CFG, "thu-xong", self.out)

        with open(md_path, encoding="utf-8") as f:
            md = f.read()
        self.assertLessEqual(len(md.splitlines()), 40)
        self.assertIn("Thiếu nhóm", md)
        dong_thieu = [d for d in md.splitlines() if d.startswith("- Thiếu nhóm")]
        self.assertEqual(len(dong_thieu), 1)
        self.assertIn("minh-hoa-ben", dong_thieu[0])
        self.assertIn("| minh-hoa-ben | 0/3 | 0 | thiếu |", md)

        self.assertTrue(os.path.isfile(jpg_path))
        with Image.open(jpg_path) as im:
            self.assertLessEqual(im.width, 1800)

    def test_to_khung_hong(self):
        """Tờ khung không tồn tại / không mở được vẫn ra ảnh, không raise."""
        so = _so_day(self.d)
        so["nhom"]["cau-trich"][0]["to_khung"] = os.path.join(self.d, "khong-co.jpg")
        hong = os.path.join(self.d, "khung", "hong.jpg")
        with open(hong, "wb") as f:
            f.write(b"khong phai anh")
        so["nhom"]["cau-trich"][1]["to_khung"] = hong

        md_path, jpg_path = dong_goi.dong_goi(so, CFG, "thu-xong", self.out)
        self.assertTrue(os.path.getsize(md_path) > 0)
        self.assertTrue(os.path.getsize(jpg_path) > 0)
        with Image.open(jpg_path) as im:
            self.assertLessEqual(im.width, 1800)

    def test_khong_sua_dau_vao(self):
        """Không sửa sổ/cfg đầu vào."""
        so = _so_day(self.d, so_canh=2)
        so_cu = copy.deepcopy(so)
        cfg_cu = copy.deepcopy(CFG)
        dong_goi.dong_goi(so, CFG, "thu-xong", self.out)
        self.assertEqual(so, so_cu)
        self.assertEqual(CFG, cfg_cu)

    def test_md_rong_van_ra_file(self):
        """Sổ rỗng vẫn ra MD <= 40 dòng và ảnh, không raise."""
        so = {"nhom": {}}
        md_path, jpg_path = dong_goi.dong_goi(so, CFG, "het-video", self.out)
        with open(md_path, encoding="utf-8") as f:
            md = f.read()
        self.assertLessEqual(len(md.splitlines()), 40)
        for ma in NHOM:
            self.assertIn(ma, md)
        with Image.open(jpg_path) as im:
            self.assertLessEqual(im.width, 1800)


if __name__ == "__main__":
    unittest.main()
