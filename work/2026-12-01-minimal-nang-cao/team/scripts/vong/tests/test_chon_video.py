"""Test cho module chon_video (Task 1). Dựng reel giả bằng tempfile, không dùng dữ liệu thật."""
import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import chon_video  # noqa: E402


def dung_reels(tmp, reels):
    """reels: dict id -> (like, giay). like=None thì ghi like_count null (hoặc hỏng nếu like="hong").
    giay=None thì không ghi dòng trong tsv."""
    reels_dir = os.path.join(tmp, "reels")
    os.makedirs(reels_dir, exist_ok=True)
    tsv = os.path.join(tmp, "ffprobe.tsv")
    with open(tsv, "w", encoding="utf-8") as f:
        f.write("id\tgiay\trong\tcao\tfps\tcodec\tco_tieng\tbyte\n")
        for vid, (like, giay) in reels.items():
            open(os.path.join(reels_dir, vid + ".mp4"), "w").close()
            duong_dan_info = os.path.join(reels_dir, vid + ".info.json")
            if like == "hong":
                with open(duong_dan_info, "w", encoding="utf-8") as fh:
                    fh.write("{khong-phai-json")
            else:
                with open(duong_dan_info, "w", encoding="utf-8") as fh:
                    json.dump({"id": vid, "like_count": like}, fh)
            if giay is not None:
                f.write("%s\t%s\t1080\t1920\t24\tvp9\t1\t1000\n" % (vid, giay))
    return reels_dir, tsv


class TestChonVideo(unittest.TestCase):
    def test_xep_theo_like(self):
        with tempfile.TemporaryDirectory() as tmp:
            reels_dir, tsv = dung_reels(tmp, {"a": (10, 60), "b": (30, 60), "c": (20, 60)})
            self.assertEqual(
                chon_video.hang_cho(reels_dir, tsv, frozenset(), 120),
                ["b", "c", "a"],
            )

    def test_bo_video_qua_ngan(self):
        with tempfile.TemporaryDirectory() as tmp:
            reels_dir, tsv = dung_reels(tmp, {"a": (10, 60), "ngan": (99, 3.5), "thieu": (5, None)})
            hang = chon_video.hang_cho(reels_dir, tsv, frozenset(), 120, 8)
            self.assertEqual(hang, ["a", "thieu"])
            self.assertIn("ngan", chon_video.hang_cho(reels_dir, tsv, frozenset(), 120))

    def test_video_dai_xep_cuoi(self):
        with tempfile.TemporaryDirectory() as tmp:
            reels_dir, tsv = dung_reels(
                tmp, {"hot": (999, 300), "a": (10, 60), "b": (30, 60)}
            )
            self.assertEqual(
                chon_video.hang_cho(reels_dir, tsv, frozenset(), 120),
                ["b", "a", "hot"],
            )

    def test_thieu_du_lieu_xep_cuoi(self):
        with tempfile.TemporaryDirectory() as tmp:
            reels_dir, tsv = dung_reels(
                tmp,
                {"a": (10, 60), "b": (30, 60), "thieu_like": (None, 60), "thieu_tsv": (50, None)},
            )
            hang = chon_video.hang_cho(reels_dir, tsv, frozenset(), 120)
            self.assertEqual(hang[:2], ["b", "a"])
            self.assertEqual(sorted(hang[2:]), ["thieu_like", "thieu_tsv"])

    def test_bo_da_xu_ly(self):
        with tempfile.TemporaryDirectory() as tmp:
            reels_dir, tsv = dung_reels(tmp, {"a": (10, 60), "b": (30, 60), "c": (20, 60)})
            hang = chon_video.hang_cho(reels_dir, tsv, frozenset(["b"]), 120)
            self.assertEqual(hang, ["c", "a"])

    def test_json_hong_khong_raise(self):
        with tempfile.TemporaryDirectory() as tmp:
            reels_dir, tsv = dung_reels(tmp, {"a": (10, 60), "hong": ("hong", 60)})
            hang = chon_video.hang_cho(reels_dir, tsv, frozenset(), 120)
            self.assertEqual(hang, ["a", "hong"])

    def test_khong_sua_dau_vao(self):
        with tempfile.TemporaryDirectory() as tmp:
            reels_dir, tsv = dung_reels(tmp, {"a": (10, 60), "b": (30, 60)})
            da_xu_ly = frozenset(["zzz"])
            chon_video.hang_cho(reels_dir, tsv, da_xu_ly, 120)
            self.assertEqual(da_xu_ly, frozenset(["zzz"]))

    def test_nap_cau_hinh(self):
        cfg = chon_video.nap_cau_hinh(
            os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "cau_hinh.json")
        )
        self.assertEqual(cfg["max_video"], 40)
        self.assertEqual(cfg["video_dai_s"], 120)
        self.assertEqual(cfg["risk"], "R1")
        self.assertEqual(len(cfg["nhom"]), 13)
        self.assertEqual(cfg["nhom"][-2:], ["cta-web", "a-roll-nghe"])


if __name__ == "__main__":
    unittest.main()
