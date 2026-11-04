import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from edl import build_edl, format_edl_md
from probe import MediaInfo
from rules import Cut
from transcribe import Word


def make_info(duration=60.0):
    return MediaInfo(path=Path("src.mp4"), duration=duration, fps=60.0,
                     width=1920, height=1080, audio_rate=48000, audio_channels=2)


def W(w, s, e, p=0.9):
    return Word(w=w, s=s, e=e, p=p)


class CoverageTest(unittest.TestCase):
    def test_keep_and_cuts_cover_the_whole_source(self):
        edl = build_edl([], [], [Cut(10.0, 12.0, "silence")], make_info())
        total = sum(k["end"] - k["start"] for k in edl["keep"]) + sum(c["end"] - c["start"] for c in edl["cuts"])
        self.assertAlmostEqual(total, 60.0, places=3)
        self.assertAlmostEqual(edl["keep"][0]["start"], 0.0, places=3)
        self.assertAlmostEqual(edl["keep"][-1]["end"], 60.0, places=3)


class SnapTest(unittest.TestCase):
    def test_boundary_inside_a_word_shrinks_to_the_word_edge(self):
        words = [W("này", 10.0, 10.4)]
        edl = build_edl(words, [], [Cut(10.2, 20.0, "silence")], make_info())
        self.assertGreaterEqual(edl["cuts"][0]["start"], 10.4 - 1e-6)
        self.assertAlmostEqual(edl["keep"][1]["start"], edl["cuts"][0]["end"], places=3)


class MergeTest(unittest.TestCase):
    def test_cuts_closer_than_merge_gap_become_one(self):
        edl = build_edl([], [], [Cut(10.0, 12.0, "silence"), Cut(12.2, 14.0, "filler")], make_info())
        self.assertEqual(len(edl["cuts"]), 1)
        self.assertAlmostEqual(edl["cuts"][0]["start"], 10.0, places=3)
        self.assertAlmostEqual(edl["cuts"][0]["end"], 14.0, places=3)

    def test_sliver_of_kept_time_is_absorbed(self):
        edl = build_edl([], [], [Cut(10.0, 20.0, "silence"), Cut(20.5, 30.0, "repeat")], make_info())
        self.assertEqual(len(edl["cuts"]), 1)
        self.assertAlmostEqual(edl["cuts"][0]["end"], 30.0, places=3)


class RatioTest(unittest.TestCase):
    def test_removing_more_than_45_percent_refuses(self):
        with self.assertRaises(ValueError):
            build_edl([], [], [Cut(5.0, 35.0, "silence")], make_info())


class DeterminismTest(unittest.TestCase):
    def test_same_input_gives_byte_identical_edl(self):
        cuts = [Cut(10.0, 12.0, "silence"), Cut(20.0, 22.45, "filler")]
        first = json.dumps(build_edl([], [], cuts, make_info()), sort_keys=True, ensure_ascii=False)
        second = json.dumps(build_edl([], [], cuts, make_info()), sort_keys=True, ensure_ascii=False)
        self.assertEqual(first, second)


class MarkdownTest(unittest.TestCase):
    def test_row_shows_timecode_and_reason(self):
        edl = build_edl([], [], [Cut(12.4, 13.1, "silence")], make_info())
        md = format_edl_md(edl)
        self.assertIn("00:12.400 → 00:13.100", md)
        self.assertIn("silence", md)


class FrameAlignTest(unittest.TestCase):
    def test_boundaries_sit_on_the_frame_grid(self):
        edl = build_edl([], [], [Cut(10.037, 12.019, "silence")], make_info())
        for cut in edl["cuts"]:
            for value in (cut["start"], cut["end"]):
                self.assertAlmostEqual(value * 60, round(value * 60), places=3)
        for entry in edl["keep"]:
            for value in (entry["start"], entry["end"]):
                self.assertAlmostEqual(value * 60, round(value * 60), places=3)


class StumbleWordTest(unittest.TestCase):
    def test_cut_exactly_spanning_a_word_keeps_the_whole_word_out(self):
        words = [W("ngày", 55.02, 55.18), W("ngày", 55.18, 55.36)]
        edl = build_edl(words, [], [Cut(55.02, 55.18, "stumble")], make_info())
        self.assertEqual(len(edl["cuts"]), 1)
        cut = edl["cuts"][0]
        self.assertLessEqual(cut["start"], 55.02)
        self.assertGreaterEqual(cut["end"], 55.18 - 1e-3)


class SliverAfterAlignTest(unittest.TestCase):
    def test_kept_sliver_created_by_alignment_is_absorbed(self):
        words = [W("a", 10.02, 10.20), W("b", 10.24, 10.40)]
        cuts = [Cut(9.0, 10.03, "silence"), Cut(10.21, 11.0, "silence")]
        edl = build_edl(words, [], cuts, make_info())
        for entry in edl["keep"]:
            self.assertGreaterEqual(entry["end"] - entry["start"], 1.19 - 1e-6)
