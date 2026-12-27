# chạy: .venv-mlx/bin/python -m unittest test_dat_tieng (trong thư mục này)
import importlib, unittest
import numpy as np
from scipy import signal
from am import SR, bao, db, dinh_that, gain, khoi_to
D = importlib.import_module("dat-tieng"); FPS = 24000 / 1001
def su(f, nhom="cham-mem", tep=None, kieu="k", moc="cham", bac=1, **k): return {"f": f, "nhom": nhom, "tep": tep, "bac": bac, "db": 0, "moc": moc, "kieu": kieu, "x": 540, **k}
def on(giay, muc=0.05, hat=1):
    r = np.random.default_rng(hat).normal(0, muc, (int(giay * SR), 1)); return np.repeat(r, 2, 1)
class T(unittest.TestCase):
    def test_canh_moc_trong_2ms(self):
        im = np.zeros((SR * 6, 2)); im[:, :] = 1e-6
        for t, v in D.KHO.items():
            x, nk, _, _ = D.tron(im, [su(72, v["loai"], t)], FPS, "day"); e = bao(x, 5); k = 72 / FPS * 1000; m = nk[0]
            self.assertAlmostEqual(m["bat_dau"] * 1000 + m["moc_ms"], k, delta=0.1)
            if v["canh"] != "cham": self.assertLess(abs(int(e.argmax()) - k), 1000 / FPS, t)
            else: self.assertLess(e[: int(k) - 25].max(), e.max() * 0.35, t); self.assertGreater(e[int(k): int(k) + 60].max(), e.max() * 0.7, t)
    def test_ne_loi_ha_tieng_khi_noi(self):
        l = on(6); l[: 3 * SR] *= 1e-4; x = on(6, 0.05, 2); y = D.ne_loi(x, D.co_loi(l)); a, b = (float(db(np.sqrt((y[s] ** 2).mean()) / np.sqrt((x[s] ** 2).mean()))) for s in (slice(SR, 2 * SR), slice(4 * SR, 5 * SR)))
        self.assertGreater(a, -0.2); self.assertLess(b, -2.5)
    def test_khong_vo_tieng_va_khong_dung_loi(self):
        l = signal.sosfilt(signal.butter(4, 6000, fs=SR, output='sos'), on(5, 0.2), axis=0); l *= gain(-2.0) / np.abs(l).max(); l0 = l.copy(); x, *_ = D.tron(l, [su(60, "cham-nang"), su(61, "go"), su(62, "dem")], FPS, dict(bac=2, to=20, cach=0, phut=99))
        self.assertTrue(np.array_equal(l, l0)); self.assertLess(dinh_that(l + x), max(-1.0, dinh_that(l) + 0.05))
    def test_cum_sat_nhau_giu_cum_quan_trong(self):
        g, b = D.gom_cum([su(100, kieu="canh/a", moc="noi"), su(104, kieu="may/phong", moc="noi"), su(150, kieu="k"), su(153, kieu="k", moc="nhip")], 30, D.MUC["day"])
        self.assertEqual([len(c) for c in g], [1, 2]); self.assertEqual(b[0][0]["kieu"], "may/phong")
    def test_cung_kieu_hai_lan_la_hai_cum(self): self.assertEqual(len(D.gom_cum([su(30), su(300)], 30, D.MUC["nhe"])[0]), 2)
    def test_ban_nhe_bo_bac_2(self): self.assertEqual(len(D.gom_cum([su(30, bac=2)], 30, D.MUC["nhe"])[0]), 0)
    def test_khong_lap_tep_lien_nhau(self):
        _, nk, _, _ = D.tron(np.full((SR * 20, 2), 1e-6), [su(48 * i, "luot") for i in range(1, 9)], FPS, "day"); t = [n["tep"] for n in nk]; self.assertEqual(len(t), 8); self.assertTrue(all(a != b for a, b in zip(t, t[1:])))
    def test_tieng_o_mep_video(self): x, nk, _, _ = D.tron(on(3), [su(1, "don", "don-3"), su(71, "sang", "sang-1")], FPS, "day"); self.assertEqual(len(nk), 2); self.assertTrue(np.isfinite(x).all())
    def test_video_cam_van_ra_muc_chuan(self):
        x, nk, _, _ = D.tron(np.zeros((SR * 4, 2)), [su(48, "luot")], FPS, "nhe"); self.assertAlmostEqual(float(khoi_to(x, 0.1, 0.01).max()), D.LOI_CHUAN + D.MUC["nhe"]["to"] + D.NHOM_DB["luot"], delta=1.0)
    def test_cuon_mau_khong_lan_sang_canh_sau(self):
        x, *_ = D.tron(np.zeros((SR * 5, 2)), [su(30, "sang", "sang-1", den=48)], 24, "nhe"); self.assertEqual(float(np.abs(x[int(2.1 * SR):]).max()), 0.0)
if __name__ == "__main__": unittest.main()
