import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from probe import probe
from render import build_filtergraph, render_lock, render_long

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / "tests/fixtures/du-an-01/Quay/A002.mp4"


def make_edl(path=SRC, keep=None):
    return {
        "source": str(path),
        "fps": 60.0,
        "width": 1920,
        "height": 1080,
        "duration": 175.235,
        "keep": keep
        or [
            {"start": 0.0, "end": 2.0, "source": str(path)},
            {"start": 10.0, "end": 12.0, "source": str(path)},
            {"start": 20.0, "end": 22.0, "source": str(path)},
        ],
        "cuts": [],
        "removed_total": 0.0,
        "warnings": [],
    }


class FiltergraphTest(unittest.TestCase):
    def test_hard_mode_trims_every_segment_and_concatenates(self):
        graph = build_filtergraph(make_edl(), mode="hard")
        self.assertEqual(graph.count("[0:v]trim=start="), 3)
        self.assertEqual(graph.count("atrim=start="), 3)
        self.assertIn("concat=n=3:v=1:a=1", graph)

    def test_dissolve_mode_crossfades(self):
        graph = build_filtergraph(make_edl(), mode="dissolve")
        self.assertIn("xfade", graph)
        self.assertIn("acrossfade", graph)


@unittest.skipUnless(SRC.exists(), "thiếu fixture {}".format(SRC.name))
class LockTest(unittest.TestCase):
    def test_lock_is_taken_and_released_even_on_error(self):
        claim = Path(".claims/render")
        with self.assertRaises(RuntimeError):
            with render_lock(timeout=5):
                self.assertTrue(claim.exists())
                raise RuntimeError("boom")
        self.assertFalse(claim.exists())


@unittest.skipUnless(SRC.exists(), "thiếu fixture {}".format(SRC.name))
class RenderTest(unittest.TestCase):
    def test_renders_three_segments_to_one_six_second_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "long.mp4"
            render_long(make_edl(), out, mode="hard", encoder="x264")
            self.assertTrue(out.exists())
            info = probe(out)
            self.assertAlmostEqual(info.duration, 6.0, delta=0.2)
            self.assertAlmostEqual(info.fps, 60.0, delta=0.01)
            self.assertEqual((info.width, info.height), (1080, 1920))


@unittest.skipUnless(SRC.exists(), "thiếu fixture {}".format(SRC.name))
class BatchTest(unittest.TestCase):
    def test_many_segments_render_through_the_concat_path(self):
        import render as render_module

        edl = make_edl()
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "long.mp4"
            original = render_module.BATCH
            render_module.BATCH = 1
            try:
                render_module.render_long(edl, out, mode="hard", encoder="x264")
            finally:
                render_module.BATCH = original
            self.assertAlmostEqual(probe(out).duration, 6.0, delta=0.2)


@unittest.skipUnless(SRC.exists(), "thiếu fixture {}".format(SRC.name))
class FractionalFpsTest(unittest.TestCase):
    def test_fractional_fps_is_written_exactly(self):
        edl = make_edl()
        edl["fps"] = 29.97
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "long.mp4"
            render_long(edl, out, mode="hard", encoder="x264")
            self.assertAlmostEqual(probe(out).fps, 29.97, delta=0.02)


class NoAudioTest(unittest.TestCase):
    def test_source_without_audio_is_refused(self):
        import subprocess

        with tempfile.TemporaryDirectory() as tmp:
            silent = Path(tmp) / "mute.mp4"
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=black:s=320x240:r=30:d=1",
                 "-c:v", "libx264", str(silent)],
                check=True,
            )
            edl = make_edl(silent, [{"start": 0.0, "end": 1.0, "source": str(silent)}])
            with self.assertRaises(ValueError):
                render_long(edl, Path(tmp) / "out.mp4", mode="hard", encoder="x264")
