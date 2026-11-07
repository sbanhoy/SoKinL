"""Test cho proposer LLM của Harness^2.

Chỉ test parser thuần, bảng giá và nhánh thiếu key: không gọi mạng, không đọc
file thật ngoài repo (đường dẫn key được trỏ sang chỗ không tồn tại).
"""

from __future__ import annotations

import os
import unittest
from pathlib import Path
from unittest import mock

from tools.harness2 import proposer_llm
from tools.harness2.proposer_llm import (
    MODEL,
    LLMProposer,
    cost_of,
    parse_choice,
    parse_edits,
)


class TestParseChoice(unittest.TestCase):
    def test_block_basic(self):
        self.assertEqual(parse_choice("```choice\nB\n```"), "B")

    def test_block_with_extra_lines(self):
        self.assertEqual(parse_choice("```choice\n\n  A-2  \n```"), "A-2")

    def test_no_block_is_none(self):
        self.assertIsNone(parse_choice("hãy chọn B đi"))

    def test_empty_block_is_none(self):
        self.assertIsNone(parse_choice("```choice\n\n```"))

    def test_garbage_is_none(self):
        self.assertIsNone(parse_choice("```python\nprint(1)\n```"))


class TestParseEdits(unittest.TestCase):
    def test_one_component(self):
        text = (
            "<edits>\n"
            "component: harness/systemprompt.md\n"
            "candidates: A, B\n"
            "change: thêm bước chạy qc\n"
            "observed: qc chạy nhanh hơn ở lần 2\n"
            "verdict: helped\n"
            "</edits>"
        )
        self.assertEqual(
            parse_edits(text), [("harness/systemprompt.md", "thêm bước chạy qc")]
        )

    def test_two_components_keep_order(self):
        text = (
            "<edits>\n"
            "component: mot.md\n"
            "candidates: A\n"
            "change: sửa một\n"
            "observed: thấy ở log\n"
            "verdict: helped\n"
            "component: hai.md\n"
            "candidates: B\n"
            "change: sửa hai\n"
            "observed: thấy ở log\n"
            "verdict: no observed effect\n"
            "</edits>"
        )
        self.assertEqual(parse_edits(text), [("mot.md", "sửa một"), ("hai.md", "sửa hai")])

    def test_garbage_is_empty(self):
        self.assertEqual(parse_edits("không có khối edits"), [])

    def test_missing_change_drops_cluster(self):
        text = (
            "<edits>\n"
            "component: thieu.md\n"
            "observed: có thấy\n"
            "verdict: helped\n"
            "component: du.md\n"
            "change: làm đủ\n"
            "observed: có thấy\n"
            "verdict: helped\n"
            "</edits>"
        )
        self.assertEqual(parse_edits(text), [("du.md", "làm đủ")])

    def test_empty_change_value_is_dropped(self):
        text = "<edits>\ncomponent: x.md\nchange:   \n</edits>"
        self.assertEqual(parse_edits(text), [])


class TestCostOf(unittest.TestCase):
    routing = {"models": {"m": {"price": [1, 2, 3], "peak_price": [10, 20, 30]}}}

    def test_plain_price(self):
        usage = {"inputTokens": 1_000_000, "outputTokens": 1_000_000, "cacheReadTokens": 1_000_000}
        self.assertEqual(cost_of(self.routing, "m", usage, peak=False), 6.0)

    def test_unknown_model_is_zero(self):
        usage = {"inputTokens": 1_000_000, "outputTokens": 1_000_000, "cacheReadTokens": 1_000_000}
        self.assertEqual(cost_of(self.routing, "không-có", usage, peak=False), 0.0)

    def test_peak_uses_peak_price(self):
        usage = {"inputTokens": 1_000_000, "outputTokens": 1_000_000, "cacheReadTokens": 1_000_000}
        self.assertEqual(cost_of(self.routing, "m", usage, peak=True), 60.0)

    def test_peak_without_peak_price_falls_back(self):
        routing = {"models": {"m": {"price": [1, 2, 3]}}}
        usage = {"inputTokens": 1_000_000, "outputTokens": 0, "cacheReadTokens": 0}
        self.assertEqual(cost_of(routing, "m", usage, peak=True), 1.0)

    def test_missing_usage_is_zero(self):
        self.assertEqual(cost_of(self.routing, "m", {}, peak=False), 0.0)

    def test_broken_routing_is_zero(self):
        self.assertEqual(cost_of({}, "m", {"inputTokens": 5}, peak=False), 0.0)


class TestLLMProposer(unittest.TestCase):
    def test_default_spec(self):
        proposer = LLMProposer()
        self.assertEqual(proposer.spec.model, "deepseek/deepseek-v4.1-flash")
        self.assertEqual(proposer.spec.model, MODEL)

    def test_missing_key_returns_error_without_network(self):
        proposer = LLMProposer()
        with mock.patch.dict(os.environ, {}, clear=False):
            os.environ.pop("CMD_API_KEY", None)
            with mock.patch.object(
                proposer_llm, "CMD_ENV_FILE", Path("/khong/co/cmdcode.env")
            ), mock.patch(
                "tools.harness2.proposer_llm.urllib.request.urlopen"
            ) as urlopen:
                reply = proposer.call("làm gì đó", None, "thu")
                urlopen.assert_not_called()

        self.assertIs(reply.ok, False)
        self.assertIn("CMD_API_KEY", reply.error)
        self.assertEqual(reply.label, "thu")
        self.assertEqual(reply.attempts, 1)
        self.assertEqual(reply.channel, "commandcode")
        self.assertEqual(proposer._calls, [reply])


if __name__ == "__main__":
    unittest.main()
