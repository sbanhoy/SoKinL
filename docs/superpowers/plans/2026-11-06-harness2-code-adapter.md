# Harness² Code Adapter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chạy một vòng Harness² thật trên 3 task code của repo, dùng `cc-task` làm executor và verifier có trọng số.

**Architecture:** Không sửa `/tmp/harness2`. Thêm 4 file Python trong `tools/harness2/` cắm vào API upstream (`run_domain`, `BenchmarkAdapter`, `Proposer`). Mỗi probe chạy trong bản sao `/tmp/h2-work/<task>/`, phục hồi bản lỗi bằng `git show HEAD:<file>` trước khi chạy.

**Tech Stack:** Python 3.12 (stdlib `unittest`), `harness2` 0.1.0 editable trong `/tmp/h2venv`, executor `.agents/bin/cc-task`, model `deepseek/deepseek-v4.1-flash`.

**Spec:** `docs/superpowers/specs/2026-11-06-harness2-code-adapter-design.md`

## Global Constraints

- Chỉ ghi trong `tools/harness2/**` và `/tmp/h2-work/**`; không sửa `/tmp/harness2`, không sửa file thật trong repo khi probe.
- Model duy nhất: `deepseek/deepseek-v4.1-flash`; không gọi model khác.
- Trần chi phí một vòng: 2 USD; vượt thì dừng, ghi `ABORT`.
- Timeout mỗi rollout: 600 giây; quá thì đánh fail, không treo.
- Test bằng `python3 -m unittest`, không dùng pytest (máy không có).
- Điểm verifier: `5×test_pass + 3×no_regression + 1×time_ok + 1×lint_clean`, thang 10.

## Review Focus

1. `cc-task` treo hoặc trả exit ≠ 0 → adapter phải ghi fail kèm log, không treo cả vòng.
2. Model sửa cả file test để "pass" → `no_regression` phải phát hiện test đổi nội dung.
3. Bản sao `/tmp/h2-work/<task>` thiếu file hoặc `git show` fail → execute báo lỗi rõ, không chạy tiếp.
4. Model trả về text không đúng khuôn (`<edits>`, ```choice```) → proposer trả `ok=False`, vòng chọn bỏ qua.
5. Chi phí vượt trần giữa vòng → runner dừng ngay, không chạy hết 12 rollout.

---

### Task 1: Verifier có trọng số

**Files:**
- Create: `tools/harness2/verify_code.py`
- Test: `tools/harness2/tests/test_verify_code.py`

**Interfaces:**
- Produces: `score(signals: dict) -> float` với khoá `tests_pass: bool`, `no_regression: bool`, `time_ratio: float`, `lint_clean: bool`, trả 0..10 làm tròn 1 chữ số.

- [x] **Step 1: Viết test fail trước**

```python
import unittest
from tools.harness2.verify_code import score

class TestScore(unittest.TestCase):
    def test_all_good_is_ten(self):
        self.assertEqual(score({"tests_pass": True, "no_regression": True,
                                "time_ratio": 0.5, "lint_clean": True}), 10.0)

    def test_tests_fail_caps_at_five(self):
        self.assertEqual(score({"tests_pass": False, "no_regression": True,
                                "time_ratio": 0.5, "lint_clean": True}), 5.0)

    def test_slow_run_loses_time_point(self):
        self.assertEqual(score({"tests_pass": True, "no_regression": True,
                                "time_ratio": 1.5, "lint_clean": True}), 9.0)
```

- [x] **Step 2: Chạy để thấy fail**

Run: `cd "/Users/luongthanhvanlong/VScode/Content Creater" && python3 -m unittest tools.harness2.tests.test_verify_code -v`
Expected: FAIL `ModuleNotFoundError`.

- [x] **Step 3: Viết `score` trong `tools/harness2/verify_code.py`**

`time_ratio` ≤ 1.0 là đạt (1 điểm), > 1.0 là 0 điểm. Không nhận `time_ratio` âm.

- [x] **Step 4: Chạy test, phải pass**

Run: `python3 -m unittest tools.harness2.tests.test_verify_code -v`
Expected: 3 test OK.

- [x] **Step 5: Commit**

```bash
git add tools/harness2/verify_code.py tools/harness2/tests/test_verify_code.py
git commit -m "feat(harness2): verifier co trong so cho task code"
```

---

### Task 2: Adapter và bản sao task

**Files:**
- Create: `tools/harness2/adapter_code.py`
- Create: `tools/harness2/tasks/sync-input.md`, `tools/harness2/tasks/evolve-record.md`, `tools/harness2/tasks/kit-gate.md`
- Test: `tools/harness2/tests/test_adapter_code.py`

**Interfaces:**
- Consumes: `score` của Task 1.
- Produces: `CodeAdapter(root: Path, *, dry: bool = False)` với `tasks()`, `domain_of()`, `task_prompt()`, `task_files()`, `base_harness()`, `validate_tree()`, `execute(task_id, harness_dir, run_id, timeout=None) -> Path`, `delivered(run_dir)`, `trajectory(run_dir, obs_trunc)`, `deliverable_text(run_dir)`, `deliverable_files(run_dir)`; thuộc tính `substrate` (dùng `harness2.substrate.opencode.OpencodeSubstrate()`), `spec` (`BenchSpec`), `cost_usd`.
- Produces: `prepare_workspace(task_id: str) -> Path` tạo `/tmp/h2-work/<task>/` từ file trong task spec, phục hồi bản lỗi bằng `git show HEAD:<file>`.

- [x] **Step 1: Viết test fail trước** cho `prepare_workspace`: trả thư mục có đúng file, và file khôi phục khớp `git show HEAD:<file>`; gọi 2 lần không nhân đôi file.
- [x] **Step 2: Chạy thấy fail** (module chưa có).
- [x] **Step 3: Viết `adapter_code.py` + 3 task spec.** Mỗi task md có: mục tiêu, `write_scope`, `qc`, danh sách file gốc.
- [x] **Step 4: Chạy test pass.** Thêm test: `execute` với `dry=True` trả run_dir có `answer.txt` rỗng và không gọi `cc-task`.
- [x] **Step 5: Commit.**

---

### Task 3: Proposer gọi V4.1 Flash

**Files:**
- Create: `tools/harness2/proposer_llm.py`
- Test: `tools/harness2/tests/test_proposer_llm.py`

**Interfaces:**
- Consumes: `Reply` của `harness2.core.proposer`.
- Produces: `LLMProposer(Proposer)` với `call(mission, context_dir, label, **kw) -> Reply`; hàm thuần `parse_choice(text) -> str | None` đọc khối ```choice```; `parse_edits(text) -> list[tuple[str, str]]` đọc `<edits>` thành `(component, change)`.

- [x] **Step 1: Test fail** cho `parse_choice` (có/không có khối), `parse_edits` (2 dòng component), và trường hợp text rác trả `None`/`[]`.
- [x] **Step 2: Chạy thấy fail.**
- [x] **Step 3: Viết parser + `call`.** `call` gửi prompt tới `https://api.commandcode.ai/provider/v1/chat/completions`, model cố định, `max_tokens` 2000, timeout 120s; lỗi mạng trả `Reply(ok=False, error=...)`.
- [x] **Step 4: Test pass** (parser thuần, không gọi mạng).
- [x] **Step 5: Commit.**

---

### Task 4: Runner một lệnh

**Files:**
- Create: `tools/harness2/run.py`
- Test: `tools/harness2/tests/test_run_dry.py`

**Interfaces:**
- Consumes: `CodeAdapter`, `LLMProposer`.
- Produces: CLI `python3 -m tools.harness2.run --k 2 --mode agg --dry --max-usd 2`; in JSON tổng kết ra stdout; `--dry` không gọi model.

- [x] **Step 1: Test fail** cho `--dry`: exit 0, JSON có `tasks`, `execution_count`, `cost_usd` = 0.
- [x] **Step 2: Chạy thấy fail.**
- [x] **Step 3: Viết `run.py`** gọi `run_domain` cho domain `repo`, dừng khi `adapter.cost_usd > max_usd`.
- [x] **Step 4: Test pass.**
- [x] **Step 5: Commit.**

---

### Task 5: Một vòng thật, có trần tiền

**Files:**
- Modify: `docs/superpowers/plans/2026-11-06-harness2-code-adapter.progress.md` (tạo mới, tick từng bước)

- [x] **Step 1:** Chạy `python3 -m tools.harness2.run --k 1 --mode agg --max-usd 2` trên 3 task.
- [x] **Step 2:** Kiểm `library/agg/repo/**/EXPERIENCE.md` có ít nhất 3 mục, mỗi mục đủ 4 dòng cue/lesson/evidence/confidence.
- [x] **Step 3:** `bash .agents/bin/cc-task cost` ghi lại số tiền thật vào progress.
- [x] **Step 4:** Nếu vòng hỏng: ghi nguyên nhân + lệnh tái hiện vào progress, không sửa lung tung.
- [x] **Step 5:** Commit kết quả và progress.

---

## Self-Review

- Spec coverage: mục 6 (kiến trúc) → Task 2–4; mục 7 (luồng) → Task 2, 3; mục 8 (3 task) → Task 2; mục 9 (chi phí) → Task 4, 5; mục 10 (rủi ro) → Review Focus 1–5.
- Type consistency: `score(dict)->float` dùng lại ở Task 2 và 4; `Reply` lấy từ upstream, không tự định nghĩa.
- Không có bước "TBD"; phần để builder tự quyết nằm trong spec mục 11.
