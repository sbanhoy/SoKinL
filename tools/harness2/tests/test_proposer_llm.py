"""Test cho proposer LLM của Harness^2.

Chỉ test parser thuần, bảng giá, nhánh thiếu key và nhánh harvest: không gọi
mạng, không đọc file thật ngoài repo (đường dẫn key được trỏ sang chỗ không tồn tại).
"""

from __future__ import annotations

import json
import os
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from tools.harness2 import proposer_llm
from tools.harness2.proposer_llm import (
    MODEL,
    LLMProposer,
    cost_of,
    materialise,
    parse_choice,
    parse_edits,
    parse_files,
)


class _FakeResponse:
    """Giả lập response của `urlopen` cho một payload JSON."""

    def __init__(self, payload: dict) -> None:
        self._raw = json.dumps(payload).encode("utf-8")

    def read(self) -> bytes:
        return self._raw

    def __enter__(self) -> "_FakeResponse":
        return self

    def __exit__(self, *exc: object) -> bool:
        return False


def _payload(content: str) -> dict:
    """Payload OpenAI tối thiểu quanh nội dung reply."""
    return {
        "choices": [{"message": {"content": content}}],
        "usage": {"prompt_tokens": 10, "completion_tokens": 20},
    }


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


class TestParseFiles(unittest.TestCase):
    def test_two_blocks_keep_multiline_content(self):
        text = (
            "=== FILE: systemprompt.md ===\n"
            "# Vai trò\n"
            "```python\n"
            "print('giữ nguyên')\n"
            "```\n"
            "=== END FILE ===\n"
            "rác giữa hai khối\n"
            "=== FILE: tool_descriptions/tool_guidance.md ===\n"
            "dòng một\n"
            "\n"
            "dòng ba\n"
            "=== END FILE ===\n"
        )
        self.assertEqual(
            parse_files(text),
            {
                "systemprompt.md": (
                    "# Vai trò\n```python\nprint('giữ nguyên')\n```"
                ),
                "tool_descriptions/tool_guidance.md": "dòng một\n\ndòng ba",
            },
        )

    def test_markers_are_case_insensitive(self):
        text = "=== file: a.md ===\nnội dung\n=== end file ==="
        self.assertEqual(parse_files(text), {"a.md": "nội dung"})

    def test_missing_end_marker_drops_block(self):
        text = (
            "=== FILE: thieu.md ===\n"
            "nội dung không có mốc đóng\n"
            "=== FILE: du.md ===\n"
            "nội dung đủ\n"
            "=== END FILE ===\n"
        )
        self.assertEqual(parse_files(text), {"du.md": "nội dung đủ"})

    def test_empty_relpath_dropped(self):
        text = "=== FILE:  ===\nnội dung\n=== END FILE ==="
        self.assertEqual(parse_files(text), {})

    def test_garbage_is_empty(self):
        self.assertEqual(parse_files(""), {})
        self.assertEqual(parse_files("không có khối file nào"), {})


class TestMaterialise(unittest.TestCase):
    def setUp(self):
        self.root = Path(tempfile.mkdtemp(prefix="h2mat-"))
        self.addCleanup(shutil.rmtree, self.root, True)
        self.harness = self.root / "harness"
        (self.harness / "tool_descriptions").mkdir(parents=True)
        (self.harness / "systemprompt.md").write_text("bản cũ\n", encoding="utf-8")
        (self.harness / "tool_descriptions/tool_guidance.md").write_text(
            "hướng dẫn\n", encoding="utf-8"
        )
        (self.harness / "__pycache__").mkdir()
        (self.harness / "__pycache__/x.pyc").write_bytes(b"\x00")

    def test_copy_then_override_and_add(self):
        dest = self.root / "ws"
        files = {
            "systemprompt.md": "bản mới",
            "them/guardrails.md": "mới thêm",
        }
        result = materialise(self.harness, files, dest)

        self.assertEqual(result, dest)
        self.assertEqual(
            sorted(p.relative_to(dest).as_posix() for p in dest.rglob("*") if p.is_file()),
            ["systemprompt.md", "them/guardrails.md", "tool_descriptions/tool_guidance.md"],
        )
        self.assertEqual((dest / "systemprompt.md").read_text(encoding="utf-8"), "bản mới")
        self.assertEqual((dest / "them/guardrails.md").read_text(encoding="utf-8"), "mới thêm")
        self.assertEqual(
            (dest / "tool_descriptions/tool_guidance.md").read_text(encoding="utf-8"),
            "hướng dẫn\n",
        )

    def test_path_traversal_is_skipped(self):
        dest = self.root / "ws"
        materialise(
            self.harness,
            {"../x.md": "ra ngoài", "/etc/passwd": "tuyệt đối", "": "rỗng"},
            dest,
        )
        self.assertFalse((self.root / "x.md").exists())
        self.assertFalse((dest / "x.md").exists())
        self.assertFalse((dest / "etc").exists())

    def test_missing_harness_dir_still_writes_files(self):
        dest = self.root / "ws2"
        materialise(self.root / "khong-co", {"a.md": "nội dung"}, dest)
        self.assertEqual((dest / "a.md").read_text(encoding="utf-8"), "nội dung")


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


class TestRequestHeaders(unittest.TestCase):
    """Lỗi thật: request không có `User-Agent` bị Cloudflare chặn (403, code 1010)."""

    def _call(self, content: str = "OK"):
        proposer = LLMProposer()
        captured: dict = {}

        def fake_urlopen(request, timeout=None):
            captured["request"] = request
            captured["timeout"] = timeout
            return _FakeResponse(_payload(content))

        with mock.patch.dict(
            os.environ, {"CMD_API_KEY": "test-key"}, clear=False
        ), mock.patch.object(
            proposer_llm, "CMD_ENV_FILE", Path("/khong/co/cmdcode.env")
        ), mock.patch.object(
            proposer_llm.urllib.request, "urlopen", side_effect=fake_urlopen
        ) as urlopen:
            reply = proposer.call("Chỉ trả lời: OK", None, "probe")
        return proposer, reply, captured["request"], urlopen

    def test_constants_are_pinned(self):
        self.assertEqual(proposer_llm.USER_AGENT, "command-code/1.3 (dsh)")
        self.assertEqual(proposer_llm.ACCEPT, "application/json")

    def test_call_sends_user_agent_and_accept(self):
        proposer, reply, request, urlopen = self._call()

        self.assertIs(reply.ok, True)
        self.assertEqual(urlopen.call_count, 1)
        self.assertEqual(request.get_header("User-agent"), proposer_llm.USER_AGENT)
        self.assertEqual(request.headers.get("User-agent"), proposer_llm.USER_AGENT)
        self.assertEqual(request.headers.get("Accept"), proposer_llm.ACCEPT)

    def test_call_keeps_authorization_and_content_type(self):
        _, reply, request, _ = self._call()

        self.assertIs(reply.ok, True)
        self.assertEqual(
            request.headers.get("Authorization"), "Bearer test-key"
        )
        self.assertEqual(request.headers.get("Content-type"), "application/json")

    def test_headers_are_sent_for_the_harvest_branch_too(self):
        content = "=== FILE: systemprompt.md ===\nnội dung\n=== END FILE ===\n"
        proposer = LLMProposer()
        captured: dict = {}
        root = Path(tempfile.mkdtemp(prefix="h2hdr-"))
        self.addCleanup(shutil.rmtree, root, True)

        def fake_urlopen(request, timeout=None):
            captured["request"] = request
            return _FakeResponse(_payload(content))

        with mock.patch.dict(
            os.environ, {"CMD_API_KEY": "test-key"}, clear=False
        ), mock.patch.object(
            proposer_llm, "CMD_ENV_FILE", root / "khong-co.env"
        ), mock.patch.object(
            proposer_llm.urllib.request, "urlopen", side_effect=fake_urlopen
        ):
            reply = proposer.call("sửa harness", root, "harness.a1", harvest="x/y")

        self.assertIs(reply.ok, True)
        if reply.workspace is not None:
            self.addCleanup(shutil.rmtree, reply.workspace, True)
        sent = {k.lower(): v for k, v in captured["request"].headers.items()}
        self.assertEqual(sent.get("user-agent"), proposer_llm.USER_AGENT)


class TestLLMProposerHarvest(unittest.TestCase):
    def setUp(self):
        self.root = Path(tempfile.mkdtemp(prefix="h2ctx-"))
        self.addCleanup(shutil.rmtree, self.root, True)
        self.harness = self.root / "harness"
        self.harness.mkdir()
        (self.harness / "systemprompt.md").write_text("bản cũ\n", encoding="utf-8")
        (self.harness / "guardrails.md").write_text("giữ nguyên\n", encoding="utf-8")

    def _call(self, content: str, *, harvest: str | None = "context/harness"):
        proposer = LLMProposer()
        response = _FakeResponse(_payload(content))
        with mock.patch.dict(
            os.environ, {"CMD_API_KEY": "test-key"}, clear=False
        ), mock.patch.object(
            proposer_llm, "CMD_ENV_FILE", self.root / "khong-co.env"
        ), mock.patch.object(
            proposer_llm.urllib.request, "urlopen", return_value=response
        ) as urlopen:
            reply = proposer.call(
                "sửa harness", self.root, "harness.a1", harvest=harvest
            )
        return proposer, reply, urlopen

    def test_workspace_comes_back_with_edits(self):
        content = (
            "=== FILE: systemprompt.md ===\n"
            "# Bản mới\n"
            "dòng hai\n"
            "=== END FILE ===\n"
            "=== FILE: them.md ===\n"
            "file thêm\n"
            "=== END FILE ===\n"
        )
        proposer, reply, urlopen = self._call(content)

        self.assertIs(reply.ok, True)
        self.assertIsNotNone(reply.workspace)
        self.addCleanup(shutil.rmtree, reply.workspace, True)
        self.assertTrue(reply.workspace.is_dir())
        self.assertEqual(
            (reply.workspace / "systemprompt.md").read_text(encoding="utf-8"),
            "# Bản mới\ndòng hai",
        )
        self.assertEqual(
            (reply.workspace / "them.md").read_text(encoding="utf-8"), "file thêm"
        )
        self.assertEqual(
            (reply.workspace / "guardrails.md").read_text(encoding="utf-8"),
            "giữ nguyên\n",
        )
        self.assertEqual(urlopen.call_count, 1)
        self.assertEqual(proposer._calls, [reply])

    def test_reply_without_file_block_fails_cleanly(self):
        proposer, reply, _ = self._call("tôi đã sửa xong rồi nhé")

        self.assertIs(reply.ok, False)
        self.assertIn("FILE", reply.error)
        self.assertIsNone(reply.workspace)
        self.assertEqual(proposer._calls, [reply])

    def test_select_branch_has_no_workspace(self):
        proposer, reply, _ = self._call("```choice\nB\n```", harvest=None)

        self.assertIs(reply.ok, True)
        self.assertIsNone(reply.workspace)


class TestReasoningBudget(unittest.TestCase):
    """Lỗi thật: model luôn suy luận, `max_tokens=2000` bị reasoning ăn hết."""

    def setUp(self):
        self.root = Path(tempfile.mkdtemp(prefix="h2reason-"))
        self.addCleanup(shutil.rmtree, self.root, True)
        self.harness = self.root / "harness"
        self.harness.mkdir()
        (self.harness / "systemprompt.md").write_text("bản cũ\n", encoding="utf-8")

    def _call(self, payload: dict, *, harvest: str | None = None):
        proposer = LLMProposer()
        captured: dict = {}

        def fake_urlopen(request, timeout=None):
            captured["body"] = json.loads(request.data.decode("utf-8"))
            return _FakeResponse(payload)

        with mock.patch.dict(
            os.environ, {"CMD_API_KEY": "test-key"}, clear=False
        ), mock.patch.object(
            proposer_llm, "CMD_ENV_FILE", self.root / "khong-co.env"
        ), mock.patch.object(
            proposer_llm.urllib.request, "urlopen", side_effect=fake_urlopen
        ):
            reply = proposer.call("sửa harness", self.root, "probe.a1", harvest=harvest)
        return reply, captured["body"]

    def test_constants_are_pinned(self):
        self.assertEqual(proposer_llm.MAX_TOKENS, 16_000)
        self.assertEqual(proposer_llm.REASONING_EFFORT, "low")

    def test_body_carries_effort_and_budget(self):
        _, body = self._call(_payload("OK"))

        self.assertEqual(
            set(body), {"model", "messages", "max_tokens", "reasoning_effort"}
        )
        self.assertEqual(body["model"], MODEL)
        self.assertEqual(body["max_tokens"], 16_000)
        self.assertEqual(body["reasoning_effort"], "low")
        self.assertIsInstance(body["messages"], list)
        self.assertTrue(body["messages"])

    def test_truncated_reply_reports_max_tokens(self):
        payload = {
            "choices": [
                {
                    "message": {"content": ""},
                    "finish_reason": "length",
                }
            ],
            "usage": {"prompt_tokens": 10, "completion_tokens": 16_000},
        }
        reply, body = self._call(payload)

        self.assertEqual(body["reasoning_effort"], "low")
        self.assertIs(reply.ok, False)
        self.assertIn("max_tokens", reply.error)
        self.assertIn("16000", reply.error)
        self.assertIsNone(reply.workspace)

    def test_empty_reply_without_length_keeps_old_error(self):
        reply, _ = self._call(
            {"choices": [{"message": {"content": ""}, "finish_reason": "stop"}]}
        )

        self.assertIs(reply.ok, False)
        self.assertTrue(reply.error.startswith("reply rỗng"))
        self.assertIn("finish_reason=stop", reply.error)

    def test_full_reply_with_two_blocks_harvests_workspace(self):
        content = (
            "=== FILE: systemprompt.md ===\n"
            "# Bản mới\n"
            "=== END FILE ===\n"
            "=== FILE: them.md ===\n"
            "file thêm\n"
            "=== END FILE ===\n"
        )
        reply, body = self._call(
            {
                "choices": [
                    {"message": {"content": content}, "finish_reason": "stop"}
                ],
                "usage": {"prompt_tokens": 10, "completion_tokens": 20},
            },
            harvest="context/harness",
        )

        self.assertEqual(body["reasoning_effort"], "low")
        self.assertIs(reply.ok, True)
        self.assertIsNotNone(reply.workspace)
        self.addCleanup(shutil.rmtree, reply.workspace, True)
        self.assertTrue((reply.workspace / "systemprompt.md").is_file())
        self.assertTrue((reply.workspace / "them.md").is_file())
        self.assertEqual(
            (reply.workspace / "them.md").read_text(encoding="utf-8"), "file thêm"
        )


class TestProposeSystemMessage(unittest.TestCase):
    """Lỗi thật: mission upstream dặn "sửa file trên đĩa" nên model bỏ qua khối FILE."""

    def setUp(self):
        self.root = Path(tempfile.mkdtemp(prefix="h2sys-"))
        self.addCleanup(shutil.rmtree, self.root, True)
        self.harness = self.root / "harness"
        self.harness.mkdir()
        (self.harness / "systemprompt.md").write_text("bản cũ\n", encoding="utf-8")
        self.audit_dir = self.root / "audit"

    def test_system_prompt_pinned_and_mentions_file_block(self):
        self.assertIn("KHÔNG có công cụ", proposer_llm.SYSTEM_PROPOSE)
        self.assertIn("=== FILE:", proposer_llm.SYSTEM_PROPOSE)
        self.assertIn("<edits>", proposer_llm.SYSTEM_PROPOSE)

    def test_audit_dir_defaults_to_tmp(self):
        self.assertEqual(
            proposer_llm.AUDIT_DIR, Path(tempfile.gettempdir()) / "h2-proposer"
        )

    def _call(self, content: str, *, harvest: str | None, system: str = ""):
        proposer = LLMProposer()
        captured: dict = {}

        def fake_urlopen(request, timeout=None):
            captured["body"] = json.loads(request.data.decode("utf-8"))
            return _FakeResponse(_payload(content))

        with mock.patch.dict(
            os.environ, {"CMD_API_KEY": "test-key"}, clear=False
        ), mock.patch.object(
            proposer_llm, "CMD_ENV_FILE", self.root / "khong-co.env"
        ), mock.patch.object(
            proposer_llm, "AUDIT_DIR", self.audit_dir
        ), mock.patch.object(
            proposer_llm.urllib.request, "urlopen", side_effect=fake_urlopen
        ):
            reply = proposer.call(
                "Your edits on disk ARE the proposal.",
                self.root,
                "harness.a1",
                system=system,
                harvest=harvest,
            )
        return reply, captured["body"]

    def test_harvest_prepends_system_with_file_rule(self):
        reply, body = self._call(
            "=== FILE: systemprompt.md ===\n# Mới\n=== END FILE ===",
            harvest="context/harness",
        )

        self.assertIs(reply.ok, True)
        if reply.workspace is not None:
            self.addCleanup(shutil.rmtree, reply.workspace, True)
        self.assertEqual(body["messages"][0]["role"], "system")
        self.assertIn("=== FILE:", body["messages"][0]["content"])
        self.assertEqual(body["messages"][-1]["role"], "user")

    def test_caller_system_comes_after_propose_system(self):
        _, body = self._call(
            "=== FILE: systemprompt.md ===\n# Mới\n=== END FILE ===",
            harvest="context/harness",
            system="hướng dẫn riêng của caller",
        )

        self.assertEqual(body["messages"][0]["role"], "system")
        self.assertIn("=== FILE:", body["messages"][0]["content"])
        self.assertEqual(body["messages"][1]["role"], "system")
        self.assertEqual(body["messages"][1]["content"], "hướng dẫn riêng của caller")

    def test_select_branch_has_no_propose_system(self):
        reply, body = self._call("```choice\nB\n```", harvest=None)

        self.assertIs(reply.ok, True)
        self.assertFalse(
            any(
                m["role"] == "system" and "=== FILE:" in m["content"]
                for m in body["messages"]
            )
        )
        self.assertIsNone(reply.audit)

    def test_missing_file_block_carries_finish_reason_and_writes_audit(self):
        reply, _ = self._call("tôi đã sửa file trên đĩa xong rồi", harvest="x/y")

        self.assertIs(reply.ok, False)
        self.assertIn("finish_reason", reply.error)
        self.assertIn("=== FILE: ===", reply.error)
        self.assertIn("tôi đã sửa file", reply.error)
        self.assertIsNone(reply.workspace)
        self.assertIsNotNone(reply.audit)
        self.assertTrue(Path(reply.audit).is_file())
        self.addCleanup(shutil.rmtree, self.audit_dir, True)
        written = Path(reply.audit).read_text(encoding="utf-8")
        self.assertIn("Your edits on disk ARE the proposal.", written)
        self.assertIn("tôi đã sửa file trên đĩa xong rồi", written)
        self.assertIn("finish_reason", written)

    def test_two_file_blocks_give_workspace_and_audit(self):
        content = (
            "=== FILE: systemprompt.md ===\n"
            "# Bản mới\n"
            "=== END FILE ===\n"
            "=== FILE: them.md ===\n"
            "file thêm\n"
            "=== END FILE ===\n"
        )
        reply, _ = self._call(content, harvest="context/harness")

        self.assertIs(reply.ok, True)
        self.assertIsNotNone(reply.workspace)
        self.addCleanup(shutil.rmtree, reply.workspace, True)
        self.assertTrue((reply.workspace / "systemprompt.md").is_file())
        self.assertTrue((reply.workspace / "them.md").is_file())
        self.assertIsNotNone(reply.audit)
        self.assertTrue(Path(reply.audit).is_file())
        self.assertIn("=== FILE: them.md ===", Path(reply.audit).read_text(encoding="utf-8"))

    def test_audit_dir_created_when_missing(self):
        self.assertFalse(self.audit_dir.exists())
        reply, _ = self._call("không có khối file", harvest="x/y")

        self.assertTrue(self.audit_dir.is_dir())
        self.assertTrue(Path(reply.audit).is_file())


if __name__ == "__main__":
    unittest.main()
