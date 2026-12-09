"""Test cho module tai_them (Task 6). Không mạng, không ngủ thật, không tải video."""
import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import tai_them  # noqa: E402

URL_DANH_SACH = "https://www.instagram.com/arthurcbrooks/reels/"


class KetQuaGia:
    """Giống subprocess.CompletedProcess đủ trường module cần."""

    def __init__(self, rc=0, out="", err=""):
        self.returncode = rc
        self.stdout = out
        self.stderr = err


class ChayGia:
    """Thay tai_them.CHAY: ghi lại lệnh, trả hàng đợi cho lệnh tải, JSON cho ffprobe."""

    def __init__(self, hang_doi, ffprobe=None, tao_file=None):
        self.hang_doi = list(hang_doi)
        self.ffprobe = ffprobe
        self.tao_file = tao_file
        self.lenh = []

    def __call__(self, args, **kw):
        self.lenh.append(list(args))
        if args[0] == tai_them.FFPROBE:
            if self.ffprobe is None:
                return KetQuaGia(1, "", "ffprobe khong chay")
            return KetQuaGia(0, json.dumps(self.ffprobe), "")
        kq = self.hang_doi.pop(0) if self.hang_doi else KetQuaGia()
        if self.tao_file and kq.returncode == 0:
            self.tao_file()
        return kq

    def lenh_tai(self):
        return [l for l in self.lenh if l[0] != tai_them.FFPROBE]


class BoThay:
    """Tạm thay CHAY/NGU rồi trả lại như cũ."""

    def __init__(self, chay, ngu=None):
        self.chay = chay
        self.ngu = ngu

    def __enter__(self):
        self.cu = (tai_them.CHAY, tai_them.NGU)
        tai_them.CHAY = self.chay
        if self.ngu is not None:
            tai_them.NGU = self.ngu
        return self

    def __exit__(self, *exc):
        tai_them.CHAY, tai_them.NGU = self.cu
        return False


def tao_file_that(out_dir, vid):
    """Giả lập yt-dlp ghi ra đúng hai file của một bài."""

    def _tao():
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, vid + ".mp4"), "wb") as f:
            f.write(b"\x00" * 32)
        with open(os.path.join(out_dir, vid + ".info.json"), "w", encoding="utf-8") as f:
            json.dump({"id": vid, "like_count": 7}, f)

    return _tao


FFPROBE_DAT = {"streams": [{"codec_type": "video"}], "format": {"duration": "12.5"}}
FFPROBE_HONG = {"streams": [], "format": {"duration": "12.5"}}


class TestPhanLoaiLoi(unittest.TestCase):
    def test_login_required_la_can_dang_nhap(self):
        with tempfile.TemporaryDirectory() as tmp:
            fake = ChayGia([KetQuaGia(1, "", "ERROR: login required to view this post")])
            with BoThay(fake):
                self.assertEqual(tai_them.tai("abc", tmp), "can-dang-nhap")
            self.assertEqual(len(fake.lenh_tai()), 1)
            # Không tải xong thì không đo ffprobe.
            self.assertEqual(len(fake.lenh), 1)
            self.assertNotIn("cookie", " ".join(fake.lenh[0]).lower())

    def test_ba_lan_429_het_luot(self):
        with tempfile.TemporaryDirectory() as tmp:
            fake = ChayGia([KetQuaGia(1, "", "HTTP Error 429: Too Many Requests")] * 3)
            ngu = []
            with BoThay(fake, ngu.append):
                self.assertEqual(tai_them.tai("abc", tmp), "429-het-luot")
            self.assertEqual(len(fake.lenh_tai()), 3)
            # Nghỉ giữa các lần thử, không nghỉ sau lần cuối.
            self.assertEqual(len(ngu), 2)
            for giay in ngu:
                self.assertGreaterEqual(giay, 20)
                self.assertLessEqual(giay, 40)

    def test_429_roi_thanh_cong(self):
        with tempfile.TemporaryDirectory() as tmp:
            fake = ChayGia(
                [KetQuaGia(1, "", "HTTP Error 429"), KetQuaGia(0, "done", "")],
                ffprobe=FFPROBE_DAT,
                tao_file=tao_file_that(tmp, "abc"),
            )
            ngu = []
            with BoThay(fake, ngu.append):
                self.assertEqual(tai_them.tai("abc", tmp), "ok")
            self.assertEqual(len(fake.lenh_tai()), 2)
            self.assertEqual(len(ngu), 1)
            self.assertTrue(os.path.exists(os.path.join(tmp, "abc.mp4")))

    def test_loi_khac(self):
        with tempfile.TemporaryDirectory() as tmp:
            fake = ChayGia([KetQuaGia(1, "", "ERROR: Unsupported URL: xyz")])
            with BoThay(fake):
                self.assertEqual(tai_them.tai("abc", tmp), "loi")

    def test_so_lan_429_tham_so(self):
        with tempfile.TemporaryDirectory() as tmp:
            fake = ChayGia([KetQuaGia(1, "", "HTTP Error 429")] * 2)
            with BoThay(fake, lambda giay: None):
                self.assertEqual(tai_them.tai("abc", tmp, so_lan_429=2), "429-het-luot")
            self.assertEqual(len(fake.lenh_tai()), 2)


class TestLietKe(unittest.TestCase):
    def test_liet_ke_bo_da_co(self):
        fake = ChayGia([KetQuaGia(0, "aaa\nbbb\nccc\nbbb\n\n", "")])
        with BoThay(fake):
            ket_qua = tai_them.liet_ke(frozenset({"bbb"}))
        self.assertEqual(ket_qua, ["aaa", "ccc"])
        lenh = fake.lenh[0]
        self.assertEqual(lenh[0], "uvx")
        self.assertEqual(lenh[1], "yt-dlp@latest")
        self.assertIn("--flat-playlist", lenh)
        self.assertIn("--print", lenh)
        self.assertIn("id", lenh)
        self.assertIn(URL_DANH_SACH, lenh)
        self.assertNotIn("cookie", " ".join(lenh).lower())
        self.assertEqual(tai_them.CHAN_DOAN["rc"], 0)

    def test_liet_ke_loi_tra_rong(self):
        fake = ChayGia([KetQuaGia(1, "", "ERROR: HTTP Error 429")])
        with BoThay(fake):
            self.assertEqual(tai_them.liet_ke(frozenset()), [])
        self.assertEqual(tai_them.CHAN_DOAN["rc"], 1)
        self.assertIn("429", tai_them.CHAN_DOAN["loi"])

    def test_liet_ke_khong_raise(self):
        def no_ra(args, **kw):
            raise OSError("uvx khong co")

        with BoThay(no_ra):
            self.assertEqual(tai_them.liet_ke(frozenset()), [])
        self.assertEqual(tai_them.CHAN_DOAN["rc"], -1)


class TestOkCanFfprobe(unittest.TestCase):
    def test_ffprobe_bao_hong_thi_loi_va_xoa_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            fake = ChayGia(
                [KetQuaGia(0, "done", "")], ffprobe=FFPROBE_HONG, tao_file=tao_file_that(tmp, "abc")
            )
            with BoThay(fake):
                self.assertEqual(tai_them.tai("abc", tmp), "loi")
            self.assertFalse(os.path.exists(os.path.join(tmp, "abc.mp4")))
            self.assertFalse(os.path.exists(os.path.join(tmp, "abc.info.json")))
            self.assertEqual(len(fake.lenh_tai()), 1)

    def test_ffprobe_dat_thi_ok(self):
        with tempfile.TemporaryDirectory() as tmp:
            fake = ChayGia(
                [KetQuaGia(0, "done", "")], ffprobe=FFPROBE_DAT, tao_file=tao_file_that(tmp, "abc")
            )
            with BoThay(fake):
                self.assertEqual(tai_them.tai("abc", tmp), "ok")
            self.assertTrue(os.path.exists(os.path.join(tmp, "abc.mp4")))
            self.assertTrue(os.path.exists(os.path.join(tmp, "abc.info.json")))
            lenh = fake.lenh_tai()[0]
            self.assertIn("--write-info-json", lenh)
            self.assertIn("https://www.instagram.com/reel/abc/", lenh)
            self.assertIn(os.path.join(tmp, "abc.mp4"), lenh)

    def test_tao_thu_muc_dich(self):
        with tempfile.TemporaryDirectory() as tmp:
            dich = os.path.join(tmp, "chua-co")
            fake = ChayGia(
                [KetQuaGia(0, "done", "")], ffprobe=FFPROBE_DAT, tao_file=tao_file_that(dich, "abc")
            )
            with BoThay(fake):
                self.assertEqual(tai_them.tai("abc", dich), "ok")
            self.assertTrue(os.path.isdir(dich))


if __name__ == "__main__":
    unittest.main()
