"""Test cho runner Harness^2 (Task 4).

Chỉ test chế độ ``--dry`` và việc argparse từ chối tham số: không gọi mạng,
không gọi ``cc-task``, không dựng adapter/proposer.
"""

from __future__ import annotations

import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

from tools.harness2 import run


class TestDryRun(unittest.TestCase):
    """``--dry`` in một JSON kế hoạch và không chạm đĩa."""

    def _call(self, *argv: str) -> tuple[int, dict]:
        buffer = io.StringIO()
        with contextlib.redirect_stdout(buffer):
            code = run.main(list(argv))
        return code, json.loads(buffer.getvalue())

    def test_default_plan(self):
        code, payload = self._call("--dry")
        self.assertEqual(code, 0)
        for key in ("tasks", "execution_count", "cost_usd", "dry", "k", "mode", "max_usd"):
            self.assertIn(key, payload)
        self.assertIs(payload["dry"], True)
        self.assertEqual(payload["cost_usd"], 0.0)
        self.assertEqual(len(payload["tasks"]), 3)
        self.assertEqual(payload["execution_count"], 2 * 3)
        self.assertEqual(payload["k"], 2)
        self.assertEqual(payload["mode"], "both")

    def test_k_and_single_task(self):
        code, payload = self._call("--dry", "--k", "3", "--tasks", "kit-gate")
        self.assertEqual(code, 0)
        self.assertEqual(payload["tasks"], ["kit-gate"])
        self.assertEqual(payload["execution_count"], 3)
        self.assertEqual(payload["cost_usd"], 0.0)

    def test_rejects_zero_k(self):
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            with self.assertRaises(SystemExit) as caught:
                run.main(["--k", "0"])
        self.assertNotEqual(caught.exception.code, 0)

    def test_rejects_negative_max_usd(self):
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            with self.assertRaises(SystemExit) as caught:
                run.main(["--max-usd", "-1"])
        self.assertNotEqual(caught.exception.code, 0)

    def test_rejects_unknown_task(self):
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            with self.assertRaises(SystemExit) as caught:
                run.main(["--dry", "--tasks", "khong-co"])
        self.assertNotEqual(caught.exception.code, 0)

    def test_dry_writes_nothing(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "out"
            code, payload = self._call("--dry", "--out", str(target))
            self.assertEqual(code, 0)
            self.assertIs(payload["dry"], True)
            self.assertFalse(target.exists())
            self.assertEqual(list(Path(tmp).iterdir()), [])


if __name__ == "__main__":
    unittest.main()
