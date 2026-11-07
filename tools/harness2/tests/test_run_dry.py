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
    rows = []
    for task in tasks:
        kwargs["adapter"].cost_usd += 0.5
        kwargs["prop"]._calls.append(Reply(label="x", text="", ok=True, cost_usd=0.1))
        rows.append({"task": task, "status": "ok"})
    return {"tasks": rows, "done": len(rows), "failed": 0}


class TestRunCountsProposerCost(unittest.TestCase):
    """JSON tổng kết tính cả tiền proposer và gắn ``cost_usd_after`` mỗi dòng."""

    def test_summary_includes_proposer(self):
        buffer = io.StringIO()
        with tempfile.TemporaryDirectory() as tmp:
            with (
                mock.patch.object(run, "CodeAdapter", _FakeAdapter),
                mock.patch.object(run, "LLMProposer", _FakeProposer),
                mock.patch.object(run, "run_domain", _fake_run_domain),
                contextlib.redirect_stdout(buffer),
            ):
                code = run.main(["--out", tmp])
        self.assertEqual(code, 0)
        payload = json.loads(buffer.getvalue())
        self.assertEqual(payload["rollout_cost_usd"], 1.5)
        self.assertEqual(payload["proposer_cost_usd"], 0.3)
        self.assertEqual(payload["cost_usd"], 1.8)
        self.assertEqual(len(payload["tasks"]), 3)
        self.assertIs(payload["aborted"], False)
        self.assertEqual(
            [row["cost_usd_after"] for row in payload["tasks"]], [1.8, 1.8, 1.8]
        )


class TestCostGuard(unittest.TestCase):
    """``CostGuard`` chuyển thuộc tính sang adapter và chặn ``execute`` khi vượt trần."""

    def _adapter(self, cost: float) -> mock.Mock:
        adapter = mock.Mock()
        adapter.cost_usd = cost
        adapter.execute = mock.Mock(return_value="run-dir")
        return adapter

    def test_execute_below_budget_calls_adapter(self):
        adapter = self._adapter(0.2)
        prop = mock.Mock(_calls=[])
        guard = run.CostGuard(adapter, prop, 1.0)
        self.assertEqual(guard.execute("t", None, "rid"), "run-dir")
        adapter.execute.assert_called_once_with("t", None, "rid")

    def test_execute_over_budget_raises_system_exit(self):
        adapter = self._adapter(0.9)
        prop = mock.Mock(_calls=[Reply(label="x", text="", ok=True, cost_usd=0.2)])
        guard = run.CostGuard(adapter, prop, 1.0)
        with self.assertRaises(SystemExit) as caught:
            guard.execute("t", None, "rid")
        self.assertIn("h2-abort", str(caught.exception))
        adapter.execute.assert_not_called()

    def test_forwards_attributes_to_adapter(self):
        adapter = mock.Mock()
        adapter.tasks.return_value = ["sync-input"]
        adapter.cost_usd = 0.0
        guard = run.CostGuard(adapter, mock.Mock(_calls=[]), 1.0)
        self.assertEqual(guard.tasks(), ["sync-input"])
        self.assertEqual(guard.cost_usd, 0.0)


class TestSingleDomainCall(unittest.TestCase):
    """Ghim lỗi: ``run_domain`` phải được gọi đúng MỘT lần cho cả danh sách task."""

    def _run(self, argv: list[str]) -> tuple[int, dict, list]:
        calls: list[tuple[str, list[str], int]] = []

        def fake(domain, tasks, k, **kwargs):
            calls.append((domain, list(tasks), k))
            rows = [{"task": task, "status": "ok"} for task in tasks]
            return {"tasks": rows, "done": len(rows), "failed": 0}

        buffer = io.StringIO()
        with tempfile.TemporaryDirectory() as tmp:
            with (
                mock.patch.object(run, "CodeAdapter", _FakeAdapter),
                mock.patch.object(run, "LLMProposer", _FakeProposer),
                mock.patch.object(run, "run_domain", fake),
                contextlib.redirect_stdout(buffer),
            ):
                code = run.main([*argv, "--out", tmp])
        return code, json.loads(buffer.getvalue()), calls

    def test_one_call_for_whole_list(self):
        code, payload, calls = self._run([])
        self.assertEqual(code, 0)
        self.assertIs(payload["aborted"], False)
        self.assertEqual(len(payload["tasks"]), 3)
        self.assertEqual(len(calls), 1)
        self.assertGreaterEqual(len(calls[0][1]), 2)
        self.assertEqual(calls[0][1], ["sync-input", "evolve-record", "kit-gate"])

    def test_subset_keeps_adapter_order(self):
        code, payload, calls = self._run(["--tasks", "kit-gate,sync-input"])
        self.assertEqual(code, 0)
        self.assertEqual(len(calls), 1)
        self.assertEqual(calls[0][1], ["sync-input", "kit-gate"])
        self.assertEqual(len(payload["tasks"]), 2)


class TestAborted(unittest.TestCase):
    """``SystemExit`` từ ``run_domain``/``CostGuard`` -> ``aborted`` true, exit 0."""

    def test_system_exit_marks_aborted(self):
        def boom(domain, tasks, k, **kwargs):
            raise SystemExit("h2-abort: vượt trần")

        buffer = io.StringIO()
        with tempfile.TemporaryDirectory() as tmp:
            with (
                mock.patch.object(run, "CodeAdapter", _FakeAdapter),
                mock.patch.object(run, "LLMProposer", _FakeProposer),
                mock.patch.object(run, "run_domain", boom),
                contextlib.redirect_stdout(buffer),
                contextlib.redirect_stderr(io.StringIO()),
            ):
                code = run.main(["--out", tmp])
        self.assertEqual(code, 0)
        payload = json.loads(buffer.getvalue())
        self.assertIs(payload["aborted"], True)
        self.assertEqual(payload["tasks"], [])
        self.assertEqual(payload["execution_count"], 0)


if __name__ == "__main__":
    unittest.main()
