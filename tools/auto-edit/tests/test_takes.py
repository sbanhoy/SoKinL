import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from edl import build_edl
from probe import MediaInfo
from takes import PatchMatch, apply_patch, match_patch
from transcribe import Sentence


def S(text, start, end):
    return Sentence(text=text, start=start, end=end, word_ids=[])


BASE = [
    S("Mở đầu video hôm nay", 0.0, 4.0),
    S("Hôm nay mình nói về cách nấu phở bò", 4.0, 12.0),
    S("Nguyên liệu gồm xương bò quế hồi gừng", 12.0, 20.0),
    S("Kết thúc phần một ở đây", 20.0, 26.0),
]


def make_info(path="src.mp4", duration=60.0):
    return MediaInfo(path=Path(path), duration=duration, fps=60.0,
                     width=1920, height=1080, audio_rate=48000, audio_channels=2)


class MatchTest(unittest.TestCase):
    def test_patch_matching_one_place_returns_its_base_range(self):
        patch = [S("Hôm nay mình nói về cách nấu phở bò", 0.0, 8.0)]
        match, warning = match_patch(patch, BASE, threshold=0.50)
        self.assertIsNotNone(match)
        self.assertIsNone(warning)
        self.assertAlmostEqual(match.base_start, 4.0, places=3)
        self.assertAlmostEqual(match.base_end, 12.0, places=3)

    def test_matching_two_places_refuses(self):
        base = BASE + [S("Hôm nay mình nói về cách nấu phở bò", 30.0, 38.0)]
        patch = [S("Hôm nay mình nói về cách nấu phở bò", 0.0, 8.0)]
        match, warning = match_patch(patch, base, threshold=0.50)
        self.assertIsNone(match)
        self.assertEqual(warning, "patch-ambiguous")

    def test_unrelated_patch_reports_not_found(self):
        patch = [S("Nội dung hoàn toàn khác biệt không liên quan", 0.0, 3.0)]
        match, warning = match_patch(patch, BASE, threshold=0.50)
        self.assertIsNone(match)
        self.assertEqual(warning, "patch-not-found")


class ApplyTest(unittest.TestCase):
    def test_patch_replaces_its_range_and_keeps_the_rest(self):
        edl = build_edl([], [], [], make_info())
        match = PatchMatch(base_start=20.0, base_end=26.0, score=0.9)
        patched = apply_patch(edl, make_info("fix.mp4", 6.0), match)
        sources = [k["source"] for k in patched["keep"]]
        self.assertEqual(sources, ["src.mp4", "fix.mp4", "src.mp4"])
        self.assertAlmostEqual(patched["keep"][0]["end"], 20.0, places=3)
        self.assertAlmostEqual(patched["keep"][2]["start"], 26.0, places=3)
        self.assertEqual(patched["keep"][1]["reason"], "patch:fix.mp4")


class PatchSpanningCutTest(unittest.TestCase):
    def test_patch_is_inserted_once_even_when_a_cut_splits_the_range(self):
        from edl import build_edl

        edl = build_edl([], [], [], make_info())
        edl["keep"] = [
            {"start": 0.0, "end": 20.0, "source": "src.mp4"},
            {"start": 22.0, "end": 26.0, "source": "src.mp4"},
            {"start": 26.0, "end": 60.0, "source": "src.mp4"},
        ]
        patched = apply_patch(edl, make_info("fix.mp4", 6.0), PatchMatch(20.0, 26.0, 0.9))
        self.assertEqual([k.get("reason", "")[:5] for k in patched["keep"]].count("patch"), 1)
