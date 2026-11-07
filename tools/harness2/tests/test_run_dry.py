"""Test cho runner Harness^2 (Task 4).

Kiểm ``--dry``, việc argparse từ chối tham số, hàm ``proposer_cost`` và việc trần
chi phí có tính tiền proposer. Không gọi mạng, không gọi ``cc-task``.
"""

from __future__ import annotations

import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from harness2.core.proposer import Reply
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
        self.assertEqual(payload["rollout_cost_usd"], 0.0)
        self.assertEqual(payload["proposer_cost_usd"], 0.0)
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


class TestProposerCost(unittest.TestCase):
    """``proposer_cost`` cộng tiền các lần gọi proposer, bỏ phần tử hỏng."""

    def test_sums_calls(self):
        prop = mock.Mock()
        prop._calls = [
            Reply(label="a", text="", ok=True, cost_usd=0.1),
            Reply(label="b", text="", ok=True, cost_usd=0.25),
        ]
        self.assertEqual(run.proposer_cost(prop), 0.35)

    def test_missing_calls_attribute(self):
        class Bare:
            pass

        self.assertEqual(run.proposer_cost(Bare()), 0.0)

    def test_skips_non_numeric_cost(self):
        prop = mock.Mock()
        prop._calls = [
            Reply(label="a", text="", ok=True, cost_usd=0.5),
            mock.Mock(cost_usd="0.9"),
            mock.Mock(spec=[]),
            object(),
        ]
        self.assertEqual(run.proposer_cost(prop), 0.5)


class _FakeAdapter:
    """Adapter giả: mỗi task cộng 0.5 USD rollout."""

    def __init__(self, *args, **kwargs):
        self.cost_usd = 0.0

    def tasks(self):
        return ["sync-input", "evolve-record", "kit-gate"]


class _FakeProposer:
    """Proposer giả: nhận tiền qua ``_calls``."""

    def __init__(self):
        self._calls = []


def _fake_run_domain(domain, tasks, k, **kwargs):
    """Giả ``run_domain``: cộng 0.5 rollout + 0.1 proposer mỗi task, không chạm đĩa."""
    kwargs["adapter"].cost_usd += 0.5
    kwargs["prop"]._calls.append(Reply(label="x", text="", ok=True, cost_usd=0.1))
    return {"tasks": [{"status": "ok"}], "done": 1, "failed": 0}


class TestRunCountsProposerCost(unittest.TestCase):
    """Trần ``--max-usd`` và JSON tổng kết tính cả tiền proposer."""

    def test_budget_and_summary_include_proposer(self):
        buffer = io.StringIO()
        with tempfile.TemporaryDirectory() as tmp:
            with (
                mock.patch.object(run, "CodeAdapter", _FakeAdapter),
                mock.patch.object(run, "LLMProposer", _FakeProposer),
                mock.patch("harness2.core.schedule.run_domain", _fake_run_domain),
                contextlib.redirect_stdout(buffer),
            ):
                code = run.main(["--max-usd", "0.8", "--out", tmp])
        self.assertEqual(code, 0)
        payload = json.loads(buffer.getvalue())
        self.assertEqual(payload["rollout_cost_usd"], 1.0)
        self.assertEqual(payload["proposer_cost_usd"], 0.2)
        self.assertEqual(payload["cost_usd"], 1.2)
        self.assertEqual(len(payload["tasks"]), 2)
        self.assertIs(payload["aborted"], True)
        self.assertEqual(
            [row["cost_usd_after"] for row in payload["tasks"]], [0.6, 1.2]
        )


if __name__ == "__main__":
    unittest.main()
