import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from transcribe import Word, segment_sentences, transcribe


def W(w, s, e, p=0.9):
    return Word(w=w, s=s, e=e, p=p)


class SegmentSentencesTest(unittest.TestCase):
    def test_splits_on_pause_and_on_terminal_punctuation(self):
        words = [W("Chào", 0.0, 0.4), W("các", 0.4, 0.6), W("bạn.", 0.6, 1.0),
                 W("Hôm", 1.6, 1.8), W("nay", 1.8, 2.0), W("đẹp", 2.0, 2.3),
                 W("trời", 2.3, 2.6)]
        sentences = segment_sentences(words, pause=0.35)
        self.assertEqual(len(sentences), 2)
        self.assertEqual(sentences[0].text, "Chào các bạn.")
        self.assertEqual(sentences[1].word_ids, [3, 4, 5, 6])

    def test_ids_cover_every_word_once_in_order(self):
        words = [W("a", 0.0, 0.2), W("b", 0.2, 0.4), W("c", 1.0, 1.2), W("d", 1.2, 1.4)]
        ids = [i for s in segment_sentences(words, pause=0.35) for i in s.word_ids]
        self.assertEqual(ids, [0, 1, 2, 3])


class TranscribeCacheTest(unittest.TestCase):
    def test_second_call_does_not_rerun_whisper(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            audio = tmp / "a.wav"
            audio.write_bytes(b"RIFFfake")

            def fake_run(cmd, **kwargs):
                out_dir = Path(cmd[cmd.index("--output_dir") + 1])
                payload = {"text": "xin chào", "segments": [{"words": [
                    {"word": " xin", "start": 0.0, "end": 0.4, "probability": 0.9},
                    {"word": " chào", "start": 0.4, "end": 0.9, "probability": 0.8},
                ]}]}
                (out_dir / "a.json").write_text(json.dumps(payload), encoding="utf-8")
                return mock.Mock(returncode=0, stdout="", stderr="")

            with mock.patch("transcribe.subprocess.run", side_effect=fake_run) as run:
                words, sentences = transcribe(audio, cache_dir=tmp)
                self.assertEqual([w.w for w in words], ["xin", "chào"])
                self.assertEqual(len(sentences), 1)
                words2, _ = transcribe(audio, cache_dir=tmp)
                self.assertEqual([w.w for w in words2], ["xin", "chào"])
                self.assertEqual(run.call_count, 1)


class SanitizeTest(unittest.TestCase):
    def test_out_of_order_and_overlapping_words_are_cleaned(self):
        payload = {"segments": [{"words": [
            {"word": " ba", "start": 2.0, "end": 2.4, "probability": 0.9},
            {"word": " một", "start": 1.0, "end": 1.6, "probability": 0.9},
            {"word": " dính", "start": 1.4, "end": 1.9, "probability": 0.9},
            {"word": " hỏng", "start": 3.0, "end": 3.0, "probability": 0.9},
        ]}]}
        from transcribe import _parse_whisper_json

        words = _parse_whisper_json(payload)
        self.assertEqual([w.w for w in words], ["một", "dính", "ba"])
        for previous, following in zip(words, words[1:]):
            self.assertGreaterEqual(following.s, previous.e - 1e-6)

    def test_punctuation_only_token_does_not_end_a_sentence(self):
        words = [W("xin", 0.0, 0.3), W("...", 0.3, 0.4), W("chào", 0.4, 0.8)]
        self.assertEqual(len(segment_sentences(words)), 1)


class HallucinationTest(unittest.TestCase):
    def test_hallucinated_segment_is_dropped(self):
        from transcribe import _parse_whisper_json

        payload = {"segments": [
            {"no_speech_prob": 0.9, "compression_ratio": 1.2, "words": [
                {"word": " P", "start": 0.0, "end": 0.4, "probability": 0.9}]},
            {"no_speech_prob": 0.1, "compression_ratio": 1.1, "words": [
                {"word": " hello", "start": 1.0, "end": 1.4, "probability": 0.9}]},
        ]}
        self.assertEqual([w.w for w in _parse_whisper_json(payload)], ["hello"])

    def test_cache_key_separates_backends(self):
        import tempfile
        from pathlib import Path

        from transcribe import _cache_key

        with tempfile.TemporaryDirectory() as tmp:
            audio = Path(tmp) / "a.wav"
            audio.write_bytes(b"x")
            self.assertNotEqual(_cache_key(audio, "medium", "en", "whisper"),
                                _cache_key(audio, "medium", "en", "mlx"))
