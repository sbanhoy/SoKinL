"""Test cho cửa kiểm máy (Task 2).

Chỉ đọc dữ liệu trong `tests/fx/` (bản chép của `dsh-hc/canh.json`,
`dsh-kc2/kiem.json`, `dsh-kc2/bang_da_sua.json`). Không gọi ffmpeg:
điểm cắt được truyền tay qua tham số `diem_do`.

`to-khung/` trong thư mục tạm chỉ cần đúng tên file (cửa kiểm chỉ hỏi có tờ
khung, không mở ảnh); tên lấy đúng quy ước thật của `dsh-hc/to-khung/`:
`canh_01.jpg`, `canh_17.jpg`, ...
"""
import copy
import json
import os
import sys
import tempfile
import unittest

S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, S)

import cua_kiem  # noqa: E402

FX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fx")


def doc_fx(ten):
    with open(os.path.join(FX, ten), encoding="utf-8") as f:
        return json.load(f)


def dung_thu_muc(tmp, bo_kiem=(), bo_sua=()):
    """Dựng l1/ + l2/ từ fixture. bo_kiem/bo_sua: số cảnh bị xoá khỏi bản lớp 2."""
    l1 = os.path.join(tmp, "l1")
    l2 = os.path.join(tmp, "l2")
    os.makedirs(os.path.join(l1, "to-khung"))
    os.makedirs(l2)

    canh = doc_fx("canh.json")
    with open(os.path.join(l1, "canh.json"), "w", encoding="utf-8") as f:
        json.dump(canh, f, ensure_ascii=False)
    for c in canh:
        open(os.path.join(l1, "to-khung", "canh_%02d.jpg" % c["canh"]), "w").close()

    for ten, bo in (("kiem.json", bo_kiem), ("bang_da_sua.json", bo_sua)):
        du_lieu = [x for x in doc_fx(ten) if x["canh"] not in bo]
        with open(os.path.join(l2, ten), "w", encoding="utf-8") as f:
            json.dump(du_lieu, f, ensure_ascii=False)
    return l1, l2


def diem_do_that():
    """Điểm cắt 'đo được' = đúng mốc bắt đầu từng cảnh (không gọi ffmpeg)."""
    return [c["bat_dau"] for c in doc_fx("canh.json") if c["bat_dau"] > 0]


class TestCuaKiem(unittest.TestCase):
    def _cham(self, tmp, diem_do=None, **kw):
        l1, l2 = dung_thu_muc(tmp, **kw)
        cfg = cua_kiem.nap_cau_hinh(os.path.join(S, "cau_hinh.json"))
        diem = diem_do_that() if diem_do is None else diem_do
        ket = cua_kiem.kiem_video(l1, l2, "khong-goi-ffmpeg.mp4", cfg, diem)
        return {c["canh"]: c for c in ket}, ket

    def test_canh17_mat_chu(self):
        """Lỗi cảnh 17 hôm nay: mất 'what I was doing,' mà ly_do không nhắc."""
        c17_l1 = [c for c in doc_fx("canh.json") if c["canh"] == 17][0]
        c17_l2 = [c for c in doc_fx("bang_da_sua.json") if c["canh"] == 17][0]
        ly_do = [c for c in doc_fx("kiem.json") if c["canh"] == 17][0]["ly_do"]

        chu_l1 = copy.deepcopy(c17_l1["chu_tren_man"])
        chu_l2 = copy.deepcopy(c17_l2["chu_tren_man"])
        mat = cua_kiem.mat_chu_tham(chu_l1, chu_l2, ly_do)
        # "I" còn trong dòng 'when I didn't know' nên không tính là mất.
        self.assertEqual(mat, ["what", "was", "doing"])
        self.assertEqual(chu_l1, c17_l1["chu_tren_man"])
        self.assertEqual(chu_l2, c17_l2["chu_tren_man"])

        with tempfile.TemporaryDirectory() as tmp:
            d, _ = self._cham(tmp)
            self.assertFalse(d[17]["dat"])
            self.assertIn("mat-chu", d[17]["ly_do_truot"])

    def test_canh3_sua_co_ly_do(self):
        """Cảnh 3 sửa chữ nhưng ly_do nhắc đủ từ bị đổi -> không có mat-chu."""
        with tempfile.TemporaryDirectory() as tmp:
            d, _ = self._cham(tmp)
            self.assertNotIn("mat-chu", d[3]["ly_do_truot"])
            self.assertTrue(d[3]["dat"])
            self.assertEqual(cua_kiem.mat_chu_tham(
                [c for c in doc_fx("canh.json") if c["canh"] == 3][0]["chu_tren_man"],
                [c for c in doc_fx("bang_da_sua.json") if c["canh"] == 3][0]["chu_tren_man"],
                [c for c in doc_fx("kiem.json") if c["canh"] == 3][0]["ly_do"],
            ), [])

    def test_nghi_ngo_khong_dem(self):
        with tempfile.TemporaryDirectory() as tmp:
            d, _ = self._cham(tmp)
            self.assertFalse(d[7]["dat"])
            self.assertIn("nghi-ngo", d[7]["ly_do_truot"])

    def test_thieu_l2(self):
        with tempfile.TemporaryDirectory() as tmp:
            d, ket = self._cham(tmp, bo_kiem={5})
            self.assertEqual(len(ket), 24)
            self.assertFalse(d[5]["dat"])
            self.assertEqual(d[5]["ly_do_truot"], ["thieu-l2"])
            self.assertTrue(d[3]["dat"])
            self.assertGreater(sum(1 for c in ket if c["dat"]), 0)

    def test_cat_gia(self):
        self.assertFalse(cua_kiem.diem_cat_that(10.0, [3.0, 20.0], 0.25))
        self.assertTrue(cua_kiem.diem_cat_that(10.1, [10.0], 0.25))
        self.assertTrue(cua_kiem.diem_cat_that(0.0, [], 0.25))
        with tempfile.TemporaryDirectory() as tmp:
            d, _ = self._cham(tmp, diem_do=[])
            self.assertFalse(d[5]["dat"])
            self.assertIn("cat-gia", d[5]["ly_do_truot"])
            self.assertNotIn("cat-gia", d[1]["ly_do_truot"])

    def test_ranh_doi_chu(self):
        self.assertTrue(cua_kiem.ranh_doi_chu(["A b"], ["C d"]))
        self.assertFalse(cua_kiem.ranh_doi_chu(["A  b"], "a b"))
        self.assertFalse(cua_kiem.ranh_doi_chu(["A"], []))
        self.assertTrue(cua_kiem.ranh_doi_chu(None, "x"))

    def test_nhom_do_hoa_nhan_ranh_doi_chu(self):
        """Không có cú cắt đo được: chỉ nhóm trong nhom_ranh_chu được miễn cat-gia khi chữ đổi."""
        with tempfile.TemporaryDirectory() as tmp:
            l1, l2 = dung_thu_muc(tmp)
            cfg = cua_kiem.nap_cau_hinh(os.path.join(S, "cau_hinh.json"))
            sua = doc_fx("bang_da_sua.json")
            loai5 = next(x for x in sua if x["canh"] == 5)["loai"]
            ket = {c["canh"]: c for c in cua_kiem.kiem_video(l1, l2, "x.mp4", cfg, [])}
            self.assertIn("cat-gia", ket[5]["ly_do_truot"])  # loại thường: vẫn cat-gia
            cfg2 = dict(cfg, nhom_ranh_chu=[loai5])
            ket2 = {c["canh"]: c for c in cua_kiem.kiem_video(l1, l2, "x.mp4", cfg2, [])}
            canh = doc_fx("canh.json")
            chu = {c["canh"]: c["chu_tren_man"] for c in canh}
            if cua_kiem.ranh_doi_chu(chu[4], chu[5]):
                self.assertNotIn("cat-gia", ket2[5]["ly_do_truot"])
            else:
                self.assertIn("cat-gia", ket2[5]["ly_do_truot"])

    def test_nhom_moi_khong_bi_loai_chua_ro(self):
        """cta-web, a-roll-nghe (13 nhóm) không bị loai-chua-ro; mã lạ vẫn bị (cổng không nới)."""
        with tempfile.TemporaryDirectory() as tmp:
            l1, l2 = dung_thu_muc(tmp)
            sua = doc_fx("bang_da_sua.json")
            gan = {3: "cta-web", 7: "a-roll-nghe", 5: "ma-la-khong-co"}
            for x in sua:
                if x["canh"] in gan:
                    x["loai"] = gan[x["canh"]]
            with open(os.path.join(l2, "bang_da_sua.json"), "w", encoding="utf-8") as f:
                json.dump(sua, f, ensure_ascii=False)
            cfg = cua_kiem.nap_cau_hinh(os.path.join(S, "cau_hinh.json"))
            ket = {c["canh"]: c for c in cua_kiem.kiem_video(l1, l2, "x.mp4", cfg, diem_do_that())}
            self.assertNotIn("loai-chua-ro", ket[3]["ly_do_truot"])
            self.assertNotIn("loai-chua-ro", ket[7]["ly_do_truot"])
            self.assertIn("loai-chua-ro", ket[5]["ly_do_truot"])


if __name__ == "__main__":
    unittest.main()
