import os, sys, tempfile, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import chon_video


class TestUuTienLoc(unittest.TestCase):
    def test_dua_diem_cao_len_dau_giu_thu_tu_con_lai(self):
        ds = ["a", "b", "c", "d", "e"]
        diem = {"c": 7, "e": 21, "b": 0, "d": 1}
        self.assertEqual(chon_video.uu_tien_loc(ds, diem), ["e", "c", "a", "b", "d"])

    def test_khong_co_diem_thi_giu_nguyen(self):
        self.assertEqual(chon_video.uu_tien_loc(["x", "y"], {}), ["x", "y"])

    def test_khong_sua_dau_vao(self):
        ds = ["a", "b"]; chon_video.uu_tien_loc(ds, {"b": 5}); self.assertEqual(ds, ["a", "b"])

    def test_doc_diem_loc_ca_hai_dang_tsv(self):
        with tempfile.TemporaryDirectory() as d:
            open(os.path.join(d, "loc-truoc.tsv"), "w").write(
                "id\tgiay\tkhung_xanh\tkhung_trang\tdiem\nA\t1\t0\t0\t0\nB\t1\t3\t4\t7\nhong\n")
            open(os.path.join(d, "bo-sung-yt.tsv"), "w").write(
                "id\tgiay\txanh\ttrang\tdiem\tket\nq1\t1\t2\t3\t5\tvao-kho\nq2\t1\t0\t0\t0\tbo\nq3\t1\t2\t2\t4\ttrung-ig\n")
            got = chon_video.doc_diem_loc(d)
        self.assertEqual(got, {"A": 0, "B": 7, "yt_q1": 5})

    def test_thieu_thu_muc_tra_rong(self):
        self.assertEqual(chon_video.doc_diem_loc("/khong/co"), {})


class TestHangThat(unittest.TestCase):
    """Đường chạy thật của vong._hang (không giả lập, không hang_cho tiêm): đọc điểm lọc trong v_dir/loc."""

    def test_hang_that_dua_diem_loc_len_dau(self):
        import json
        import vong
        with tempfile.TemporaryDirectory() as d:
            reels = os.path.join(d, "reels"); os.makedirs(reels)
            for vid, like in (("A", 900), ("B", 50), ("C", 10)):
                open(os.path.join(reels, vid + ".mp4"), "w").close()
                json.dump({"like_count": like}, open(os.path.join(reels, vid + ".info.json"), "w"))
            ffp = os.path.join(d, "ff.tsv")
            open(ffp, "w").write("id\tgiay\n" + "".join("%s\t30.0\n" % v for v in "ABC"))
            v_dir = os.path.join(d, "vong2"); os.makedirs(os.path.join(v_dir, "loc"))
            open(os.path.join(v_dir, "loc", "loc-truoc.tsv"), "w").write(
                "id\tgiay\tkhung_xanh\tkhung_trang\tdiem\nA\t30\t0\t0\t0\nC\t30\t5\t0\t5\n")
            cu = (vong.REELS, vong.FFPROBE)
            vong.REELS, vong.FFPROBE = reels, ffp
            try:
                cfg = {"video_dai_s": 120, "video_ngan_s": 8}
                got = vong._hang(cfg, {"da_xu_ly": ["B"]}, False, None, v_dir)
            finally:
                vong.REELS, vong.FFPROBE = cu
        self.assertEqual(got, ["C", "A"])


if __name__ == "__main__":
    unittest.main()
