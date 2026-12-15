import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from qc import qc
from render import render_long
from transcribe import Word

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / "tests/fixtures/du-an-01/Quay/A002.mp4"

WORDS = [Word("xin", 0.5, 0.9, 0.9), Word("chào", 0.9, 1.4, 0.9)]


def make_edl(keep=None, cuts=None):
    return {
        "source": str(SRC),
        "fps": 60.0,
        "width": 1080,
        "height": 1920,
        "duration": 175.235,
        "keep": keep or [
            {"start": 0.0, "end": 2.0, "source": str(SRC)},
            {"start": 10.0, "end": 12.0, "source": str(SRC)},
        ],
        "cuts": cuts or [],
        "removed_total": 0.0,
        "warnings": [],
    }


@unittest.skipUnless(SRC.exists(), "thiếu fixture {}".format(SRC.name))
class QcTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.dir = Path(cls.tmp.name)
        cls.video = cls.dir / "long.mp4"
        render_long(make_edl(), cls.video, mode="hard", encoder="x264")

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_clean_render_passes(self):
        result = qc(self.video, make_edl(), WORDS)
        self.assertTrue(result["pass"], result["problems"])

    def test_wrong_expected_duration_is_reported(self):
        edl = make_edl()
        edl["keep"] = [{"start": 0.0, "end": 6.0, "source": str(SRC)}]
        result = qc(self.video, edl, WORDS)
        self.assertIn("duration_mismatch", result["problems"])

    def test_cut_inside_a_word_is_reported(self):
        edl = make_edl(cuts=[{"start": 0.6, "end": 1.0, "reason": "silence", "text": ""}])
        result = qc(self.video, edl, WORDS)
        self.assertIn("cut_inside_word", result["problems"])

    def test_gate_audio_fails_loudness(self):
        quiet = self.dir / "quiet.mp4"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=black:s=320x240:r=30:d=2",
             "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-shortest", "-t", "2",
             "-c:v", "libx264", "-c:a", "aac", str(quiet)],
            check=True,
        )
        result = qc(quiet, make_edl(), WORDS)
        self.assertIn("loudness_out_of_range", result["problems"])


@unittest.skipUnless(SRC.exists(), "thiếu fixture {}".format(SRC.name))
class FpsTest(unittest.TestCase):
    def test_fps_mismatch_is_reported(self):
        edl = make_edl()
        edl["fps"] = 30.0
        result = qc(Path("tests/fixtures/du-an-01/Quay/A002.mp4").resolve(), edl, WORDS)
        self.assertIn("fps_mismatch", result["problems"])


@unittest.skipUnless(SRC.exists(), "thiếu fixture {}".format(SRC.name))
class ToleranceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.dir = Path(cls.tmp.name)
        cls.video = cls.dir / "long.mp4"
        render_long(make_edl(), cls.video, mode="hard", encoder="x264")

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_many_segments_do_not_inflate_the_duration_tolerance(self):
        edl = make_edl()
        edl["keep"] = [{"start": 0.0, "end": 0.02, "source": str(SRC)} for _ in range(400)]
        result = qc(self.video, edl, WORDS)
        self.assertIn("duration_mismatch", result["problems"])
