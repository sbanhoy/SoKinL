"""Test dem_rac.py bằng repo git tạm (chạy: python3 -m unittest tools/rac/test_dem_rac.py)."""
import os
import subprocess
import sys
import tempfile
import time
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dem_rac  # noqa: E402


def sh(cwd, *args):
    subprocess.run(args, cwd=cwd, check=True, capture_output=True)


def touch(root, rel, days_ago=0):
    p = os.path.join(root, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f:
        f.write("x")
    t = time.time() - days_ago * 86400
    os.utime(p, (t, t))


class DemRacTest(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        sh(self.root, "git", "init", "-q")
        touch(self.root, "tracked.txt", days_ago=30)
        sh(self.root, "git", "add", ".")
        sh(self.root, "git", "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "init")
        # phiếu chạy hôm nay, write_scope work/viec-a/**
        touch(self.root, ".agents/tasks/viec-a.md")
        with open(os.path.join(self.root, ".agents/tasks/viec-a.md"), "w") as f:
            f.write("<!-- meta\nwrite_scope=work/viec-a/**\n-->\n")
        touch(self.root, ".agents/runs/viec-a/started")

    def test_trong_scope_khong_la_rac(self):
        touch(self.root, "work/viec-a/out.mp4")
        r = dem_rac.dem(self.root)
        self.assertNotIn("work/viec-a/out.mp4", r["ngoai_scope"])

    def test_ngoai_scope_la_rac(self):
        touch(self.root, "lung-tung.png")
        r = dem_rac.dem(self.root)
        self.assertIn("lung-tung.png", r["ngoai_scope"])

    def test_file_he_thong_khong_la_rac(self):
        touch(self.root, ".agents/inbox/gem/PHIEU-GEM-1.md")
        r = dem_rac.dem(self.root)
        self.assertNotIn(".agents/inbox/gem/PHIEU-GEM-1.md", r["ngoai_scope"])

    def test_sua_file_da_theo_doi_ngoai_scope(self):
        with open(os.path.join(self.root, "tracked.txt"), "w") as f:
            f.write("doi")
        r = dem_rac.dem(self.root)
        self.assertIn("tracked.txt", r["ngoai_scope"])

    def test_do_cu_hon_14_ngay(self):
        touch(self.root, "cu/bak.txt", days_ago=20)
        r = dem_rac.dem(self.root)
        self.assertIn("cu/bak.txt", r["cu"])
        self.assertNotIn("cu/bak.txt", r["ngoai_scope"])

    def test_dong_bao(self):
        touch(self.root, "lung-tung.png")
        line = dem_rac.dong_bao(dem_rac.dem(self.root))
        self.assertTrue(line.startswith("RAC "))
        self.assertIn("ngoài scope 1", line)
        self.assertNotIn("\n", line)


if __name__ == "__main__":
    unittest.main()
