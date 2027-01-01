# -*- coding: utf-8 -*-
"""Chạy: python checks/test_check_chu_1s.py"""
import importlib.util
import json
import os
import tempfile
import unittest

D = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location("c1s", os.path.join(D, "check-chu-1s.py"))
m = importlib.util.module_from_spec(sp)
sp.loader.exec_module(m)


def khoi(f0, *chu, to=None):
    b = {"from": f0, "lines": [{"segs": [{"words": [{"t": t, "f": f} for t, f in chu]}]}]}
    return {**b, "to": to} if to else b


def chay(blocks, *them, dur=90):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "plan.json")
        with open(p, "w", encoding="utf-8") as f:
            json.dump({"fps": 30, "scenes": [{"row": "01", "from": 0, "dur": dur, "blocks": blocks}]}, f)
        return m.main([p, *them])


class L9(unittest.TestCase):
    def test_dung_mot_giay_la_dat(self):
        self.assertEqual(chay([khoi(0, ("a", 0), ("b", 60), to=90)]), 0)

    def test_thieu_mot_khung_la_truot(self):
        self.assertEqual(chay([khoi(0, ("a", 0), ("b", 61), to=90)]), 1)

    def test_thieu_to_thi_lay_dau_khoi_ke(self):
        self.assertEqual(chay([khoi(0, ("a", 20)), khoi(45, ("b", 45))]), 1)

    def test_to_dai_hon_canh_thi_tinh_toi_cuoi_canh(self):
        self.assertEqual(chay([khoi(0, ("a", 70), to=200)]), 1)

    def test_khong_co_chu_khong_duoc_dat(self):
        self.assertEqual(chay([]), 2)

    def test_tep_khong_co(self):
        self.assertEqual(m.main(["/khong/co.json"]), 2)


if __name__ == "__main__":
    unittest.main()
