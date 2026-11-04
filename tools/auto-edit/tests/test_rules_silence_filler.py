import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from rules import Cut, find_fillers, find_silences
from transcribe import Word


def W(w, s, e, p=0.9):
    return Word(w=w, s=s, e=e, p=p)


class SilenceTest(unittest.TestCase):
    def test_long_gap_becomes_one_cut_inside_the_gap(self):
        words = [W("một", 0.0, 0.5), W("hai", 1.5, 2.0)]
        cuts = find_silences(words)
        self.assertEqual(len(cuts), 1)
        self.assertEqual(cuts[0].reason, "silence")
        self.assertAlmostEqual(cuts[0].start, 0.68, places=3)
        self.assertAlmostEqual(cuts[0].end, 1.38, places=3)

    def test_short_gap_is_kept(self):
        words = [W("một", 0.0, 0.5), W("hai", 0.9, 1.4)]
        self.assertEqual(find_silences(words), [])


class FillerTest(unittest.TestCase):
    def test_isolated_filler_is_cut(self):
        words = [W("nên", 0.0, 0.4), W("ừm", 1.0, 1.3), W("mình", 1.8, 2.2)]
        cuts = find_fillers(words)
        self.assertEqual(len(cuts), 1)
        self.assertEqual(cuts[0].reason, "filler")
        self.assertAlmostEqual(cuts[0].start, 1.0, places=3)
        self.assertAlmostEqual(cuts[0].end, 1.3, places=3)

    def test_grammatical_particles_are_kept(self):
        words = [W("nó", 0.0, 0.4), W("thì", 0.4, 0.6), W("mà", 0.6, 0.8)]
        self.assertEqual(find_fillers(words), [])

    def test_filler_glued_to_speech_is_kept(self):
        words = [W("ừm", 0.0, 0.3), W("rồi", 0.4, 0.8)]
        self.assertEqual(find_fillers(words), [])


if __name__ == "__main__":
    unittest.main()


class AudioSilenceCrossCheckTest(unittest.TestCase):
    def test_gap_without_real_silence_is_not_cut(self):
        words = [W("một", 0.0, 0.5), W("hai", 1.5, 2.0)]
        self.assertEqual(find_silences(words, audio_silences=[(0.6, 1.0)]), [])
        self.assertEqual(len(find_silences(words, audio_silences=[(0.6, 1.4)])), 1)
