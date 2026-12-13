import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from probe import extract_audio, probe

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / "tests/fixtures/du-an-01/Quay/A002.mp4"


@unittest.skipUnless(SRC.exists(), "thiếu fixture {}".format(SRC.name))
class ProbeTest(unittest.TestCase):
    def test_probe_reads_real_footage(self):
        info = probe(SRC)
        self.assertAlmostEqual(info.duration, 175.235, delta=0.1)
        self.assertEqual((info.width, info.height), (1080, 1920))  # có rotation 90
        self.assertAlmostEqual(info.fps, 60.0, delta=0.01)
        self.assertGreater(info.audio_channels, 0)

    def test_extract_audio_is_16k_mono(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = extract_audio(SRC, Path(tmp) / "a.wav")
            self.assertTrue(out.exists())
            info = probe(out)
            self.assertEqual(info.audio_rate, 16000)
            self.assertEqual(info.audio_channels, 1)
            self.assertAlmostEqual(info.duration, 175.235, delta=0.2)
