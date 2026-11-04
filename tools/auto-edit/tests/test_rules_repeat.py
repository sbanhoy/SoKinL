import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from rules import find_false_starts, find_repeats, find_stumbles, token_similarity
from transcribe import Sentence, Word


def W(w, s, e, p=0.9):
    return Word(w=w, s=s, e=e, p=p)


def S(text, start, end, ids=None):
    return Sentence(text=text, start=start, end=end, word_ids=ids or [])


class SimilarityTest(unittest.TestCase):
    def test_case_and_diacritics_do_not_matter(self):
        self.assertEqual(token_similarity("Nói lại câu này", "nói lại câu này"), 1.0)

    def test_disjoint_text_scores_zero(self):
        self.assertEqual(token_similarity("một hai ba", "bốn năm sáu"), 0.0)


class RepeatTest(unittest.TestCase):
    def test_similar_neighbour_drops_the_earlier_sentence(self):
        sentences = [S("Hôm nay mình đi chợ mua cá", 0.0, 2.0), S("Hôm nay mình đi chợ mua cá tươi", 2.4, 4.6)]
        cuts = find_repeats(sentences, threshold=0.72)
        self.assertEqual(len(cuts), 1)
        self.assertEqual(cuts[0].reason, "repeat")
        self.assertAlmostEqual(cuts[0].start, 0.0, places=3)
        self.assertAlmostEqual(cuts[0].end, 2.0, places=3)

    def test_different_sentences_are_kept(self):
        sentences = [S("Mình đi chợ mua cá", 0.0, 2.0), S("Chiều nay trời mưa to lắm", 2.4, 4.6)]
        self.assertEqual(find_repeats(sentences, threshold=0.72), [])


class FalseStartTest(unittest.TestCase):
    def test_trailing_filler_then_restart_is_cut(self):
        sentences = [S("Cái này thì tức là", 0.0, 1.2), S("Cái này thì mình làm thế này", 1.9, 4.0)]
        cuts = find_false_starts(sentences, pause=0.5)
        self.assertEqual(len(cuts), 1)
        self.assertEqual(cuts[0].reason, "false_start")
        self.assertAlmostEqual(cuts[0].start, 0.0, places=3)

    def test_quick_continuation_is_kept(self):
        sentences = [S("Cái này thì tức là", 0.0, 1.2), S("Cái này thì mình làm thế này", 1.35, 4.0)]
        self.assertEqual(find_false_starts(sentences, pause=0.5), [])


class StumbleTest(unittest.TestCase):
    def test_immediate_duplicate_word_drops_the_first_copy(self):
        words = [W("cái", 0.0, 0.2), W("cái", 0.25, 0.45), W("bàn", 0.45, 0.7)]
        cuts = find_stumbles(words)
        self.assertEqual(len(cuts), 1)
        self.assertEqual(cuts[0].reason, "stumble")
        self.assertAlmostEqual(cuts[0].start, 0.0, places=3)

    def test_deliberate_repetition_is_kept(self):
        words = [W("rất", 0.0, 0.2), W("rất", 0.9, 1.1)]
        self.assertEqual(find_stumbles(words), [])


class WordOrderTest(unittest.TestCase):
    def test_reversed_word_order_is_not_a_repeat(self):
        sentences = [S("A là B", 0.0, 1.0), S("B là A", 1.4, 2.4)]
        self.assertEqual(find_repeats(sentences, threshold=0.72), [])
