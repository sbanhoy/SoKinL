import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import cli
from probe import MediaInfo
from transcribe import Sentence, Word

WORDS = [Word("xin", 0.5, 0.9, 0.9), Word("chào", 2.0, 2.4, 0.9)]
SENTENCES = [Sentence("xin chào", 0.5, 2.4, [0, 1])]


def info(path="tests/fixtures/du-an-01/Quay/A002.mp4", duration=10.0):
    return MediaInfo(path=Path(path), duration=duration, fps=60.0,
                     width=1080, height=1920, audio_rate=16000, audio_channels=1)


class EdlCommandTest(unittest.TestCase):
    def test_prints_markdown_of_the_saved_edl(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            (out / "edl.json").write_text(json.dumps({
                "source": "a.mp4", "fps": 60, "width": 1080, "height": 1920, "duration": 10.0,
                "keep": [{"start": 0.0, "end": 10.0, "source": "a.mp4"}],
                "cuts": [{"start": 3.0, "end": 4.0, "reason": "silence", "text": ""}],
                "removed_total": 1.0, "warnings": [],
            }), encoding="utf-8")
            with mock.patch("builtins.print") as printed:
                self.assertEqual(cli.main(["edl", str(out)]), 0)
            self.assertTrue(any("silence" in str(c) for c in printed.call_args_list))


class QcCommandTest(unittest.TestCase):
    def test_exit_code_follows_qc_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            (out / "edl.json").write_text(json.dumps({"keep": [], "cuts": [], "fps": 60}), encoding="utf-8")
            with mock.patch.object(cli, "qc", return_value={"pass": False, "problems": ["x"], "details": {}}):
                self.assertEqual(cli.main(["qc", str(out)]), 1)
            with mock.patch.object(cli, "qc", return_value={"pass": True, "problems": [], "details": {}}):
                self.assertEqual(cli.main(["qc", str(out)]), 0)


class DryRunTest(unittest.TestCase):
    def test_dry_run_writes_edl_and_never_renders(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "run"
            with mock.patch.object(cli, "probe", return_value=info(duration=10.0)), \
                 mock.patch.object(cli, "extract_audio", return_value=Path(tmp) / "a.wav"), \
                 mock.patch.object(cli, "detect_silences", return_value=[(0.0, 30.0)]), \
                 mock.patch.object(cli, "transcribe", return_value=(WORDS, SENTENCES)), \
                 mock.patch.object(cli, "render_long") as rendered, \
                 mock.patch("builtins.print"):
                self.assertEqual(cli.main(["run", "x.mp4", "--out", str(out), "--dry-run"]), 0)
            self.assertFalse(rendered.called)
            self.assertTrue((out / "edl.json").exists())
            self.assertIn("silence", (out / "edl.md").read_text(encoding="utf-8"))
            self.assertFalse((out / "long.mp4").exists())


class GuardTest(unittest.TestCase):
    def test_silent_footage_refuses_instead_of_deleting_everything(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "run"
            with mock.patch.object(cli, "probe", return_value=info(duration=10.0)), \
                 mock.patch.object(cli, "extract_audio", return_value=Path(tmp) / "a.wav"), \
                 mock.patch.object(cli, "detect_silences", return_value=[(0.0, 30.0)]), \
                 mock.patch.object(cli, "transcribe", return_value=([], [])), \
                 mock.patch.object(cli, "render_long") as rendered:
                self.assertEqual(cli.main(["run", "x.mp4", "--out", str(out)]), 2)
            self.assertFalse(rendered.called)

    def test_removing_too_much_refuses(self):
        words = [Word("a", 0.5, 0.9, 0.9), Word("b", 9.0, 9.4, 0.9)]
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "run"
            with mock.patch.object(cli, "probe", return_value=info(duration=10.0)), \
                 mock.patch.object(cli, "extract_audio", return_value=Path(tmp) / "a.wav"), \
                 mock.patch.object(cli, "detect_silences", return_value=[(0.0, 30.0)]), \
                 mock.patch.object(cli, "transcribe", return_value=(words, SENTENCES)), \
                 mock.patch.object(cli, "render_long") as rendered:
                self.assertEqual(cli.main(["run", "x.mp4", "--out", str(out)]), 2)
            self.assertFalse(rendered.called)


class PatchAtTest(unittest.TestCase):
    def test_parses_mm_ss_range(self):
        self.assertEqual(cli.parse_range("01:12-01:30"), (72.0, 90.0))

    def test_prefers_explicit_range_when_match_is_ambiguous(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "run"
            out.mkdir(parents=True)
            edl = {"source": "x.mp4", "fps": 60, "keep": [{"start": 0.0, "end": 10.0, "source": "x.mp4"}],
                   "cuts": [], "removed_total": 0.0, "warnings": [], "duration": 10.0,
                   "width": 1, "height": 1, "generated_by": "t"}
            patched = cli._patch_at(edl, info("fix.mp4", 5.0), (2.0, 4.0))
            self.assertEqual([k["source"] for k in patched["keep"]], ["x.mp4", "fix.mp4", "x.mp4"])


class NoAudioCliTest(unittest.TestCase):
    def test_footage_without_audio_is_refused_cleanly(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "run"
            info_no_audio = MediaInfo(path=Path("x.mp4"), duration=10.0, fps=60.0, width=1080,
                                      height=1920, audio_rate=0, audio_channels=0)
            with mock.patch.object(cli, "probe", return_value=info_no_audio), \
                 mock.patch.object(cli, "extract_audio") as extracted:
                self.assertEqual(cli.main(["run", "x.mp4", "--out", str(out)]), 2)
            self.assertFalse(extracted.called)


class SilenceGapTest(unittest.TestCase):
    def test_wider_gap_keeps_more_of_the_pause(self):
        words = [Word("a", 10.0, 10.4, 0.9), Word("b", 11.1, 11.5, 0.9)]
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "run"
            with mock.patch.object(cli, "probe", return_value=info(duration=20.0)), \
                 mock.patch.object(cli, "extract_audio", return_value=Path(tmp) / "a.wav"), \
                 mock.patch.object(cli, "detect_silences", return_value=[(0.0, 30.0)]), \
                 mock.patch.object(cli, "transcribe", return_value=(words, SENTENCES)), \
                 mock.patch("builtins.print"):
                self.assertEqual(cli.main(["run", "x.mp4", "--out", str(out), "--dry-run"]), 0)
                narrow = json.loads((out / "edl.json").read_text())["cuts"]
                self.assertEqual(cli.main(["run", "x.mp4", "--out", str(out),
                                           "--dry-run", "--silence-gap", "1.0"]), 0)
                wide = json.loads((out / "edl.json").read_text())["cuts"]
        self.assertEqual(len(narrow), 1)
        self.assertEqual(len(wide), 0)


class DropTest(unittest.TestCase):
    def test_manual_drop_becomes_a_cut(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "run"
            with mock.patch.object(cli, "probe", return_value=info(duration=60.0)), \
                 mock.patch.object(cli, "extract_audio", return_value=Path(tmp) / "a.wav"), \
                 mock.patch.object(cli, "detect_silences", return_value=[(0.0, 30.0)]), \
                 mock.patch.object(cli, "transcribe", return_value=(WORDS, SENTENCES)), \
                 mock.patch("builtins.print"):
                self.assertEqual(cli.main(["run", "x.mp4", "--out", str(out), "--dry-run",
                                           "--drop", "00:20-00:25"]), 0)
            cuts = json.loads((out / "edl.json").read_text())["cuts"]
            manual = [c for c in cuts if c["reason"] == "manual"]
            self.assertEqual(len(manual), 1)
            self.assertAlmostEqual(manual[0]["start"], 20.0, delta=0.05)
            self.assertAlmostEqual(manual[0]["end"], 25.0, delta=0.05)
