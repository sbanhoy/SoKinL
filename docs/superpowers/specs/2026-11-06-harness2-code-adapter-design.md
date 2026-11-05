# Design , adapter Harness² cho task code trong repo này

Ngày: 2026-11-06 · Người chốt: anh Long (chọn phương án B) · Trạng thái: chờ duyệt

## 1. Vì sao

Harness² (`google-research/harness2`, Apache-2.0, 13k dòng Python) đã clone ở `/tmp/harness2` và
chạy được demo offline. Nó tiến hoá **harness** (system prompt, guardrails, memory, tool guidance,
skills, scripts, subagents, plugins) bằng vòng Propose-Probe-Compose, rồi ghi bài học chuyển giao
(`EXPERIENCE.md`) vào một thư viện dùng cho task sau.

Repo này có 26 tool và nhiều verifier sẵn (`tools/verify-tasks.sh`, `power-gate.mjs`, `qa_check.py`).
Việc hằng ngày hỏng ở tầng code/tool (hai lỗi thật hôm nay: `cc-dsh-sync` làm rơi `input`, tool
EVOLVE ghi sổ sai). Vì vậy đích tiến hoá là **task code trong repo**, không phải bài viết.

## 2. Mục tiêu

- Chạy được một vòng Harness² thật trên 3 task code của repo, model `deepseek/deepseek-v4.1-flash`,
  kết quả ghi vào thư viện của harness2 (`library/k<K>/agg/...`).
- Có verifier **có trọng số**, không phải cờ đúng/sai, để tránh bão hoà tín hiệu.
- Mọi thứ nằm trong workspace, chạy lại được bằng một lệnh, chi phí mỗi vòng ≤ 1 USD.

## 3. Không làm (non-goals)

- Không chạy benchmark chính thức (JobBench/LAB/WorkBuddy): cần Linux + Vertex + Docker.
- Không cài `opencode`/`codex`; executor là `cc-task` có sẵn.
- Không sửa code trong `/tmp/harness2` (giữ nguyên upstream, chỉ thêm file adapter trong repo).
- Không đụng tầng đóng băng (`~/.claude/skills/**`, `sokinl-ai/**`) trong 3 task đầu.

## 4. Ràng buộc

- Sandbox: ghi trong workspace; `~/.dsh` bị chặn (đã gặp), nên adapter không đọc/ghi profile.
- Task chạy `cc-task` sẽ ghi `.agents/runs/`; phải `scope-claim` trước và dọn sau.
- Mỗi lần chạy `cc-task` là một phiên agent có `write_scope`; ngoài phạm vi = FAIL.
- Model đã dồn về `deepseek/deepseek-v4.1-flash` (06/11), nên không cần cấu hình model riêng.
- Ngân sách: 3 task × 2 nhánh × k=2 = 12 rollout; mỗi rollout 1 phiên `cc-task` ngắn.

## 5. Phương án đã cân nhắc

| | Cách làm | Đánh đổi | Kết luận |
|---|---|---|---|
| A | Adapter editorial, verifier `qa_check.py` | Rẻ, có thang điểm, nhưng chỉ sửa được lời văn | Loại (không chọn) |
| B | Adapter code-fix, executor `cc-task`, verifier có trọng số | Đắt hơn, cần executor, nhưng sửa được cả script/tool | **Chọn** |
| C | Không dùng code Google, chỉ bê `EXPERIENCE.md` | Rẻ nhất, nhưng là tự chế lại | Loại |

## 6. Kiến trúc

```
tools/harness2/
├── adapter_code.py      # Adapter: tasks, execute (cc-task), delivered, trajectory
├── proposer_llm.py      # Proposer: gọi V4.1 Flash sửa harness text; select theo điểm verifier
├── verify_code.py       # verifier có trọng số: test + hồi quy + thời gian + lint
├── run.py               # runner: run_domain(...) như cli/demo.py
└── tasks/               # 3 task: spec + write_scope + qc command
```

Điểm nối (đã đọc code upstream, không đoán):

- Runner: `harness2.core.schedule.run_domain(domain, tasks, k, adapter=..., prop=..., runs_root=..., library_root=..., modes=("agg","seq"))`.
- Adapter cần: `tasks()`, `domain_of()`, `task_prompt()`, `task_files()`, `base_harness()`,
  `validate_tree()`, `execute()`, `delivered()`, `trajectory()`, `deliverable_text()`, `deliverable_files()`.
- Proposer cần: `call(mission, context_dir, label, **kw) -> Reply`; nhánh `label` gồm propose/select/experience.
- Harness base là thư mục text: `systemprompt.md`, `guardrails.md`, `tool_descriptions/tool_guidance.md`,
  `LongTermMEMORY.md` (đúng 4 file always-on của surface opencode).

## 7. Luồng một task

1. `execute(task, harness_dir)`: dựng `.agents/runs/h2-<task>-<n>/task.md` = harness text + spec task,
   chạy `bash .agents/bin/cc-task run <task.md> --role code`, chờ xong, gom `RESULT.md` làm trajectory.
2. `delivered()`: đúng file trong `write_scope` bị sửa và còn tồn tại.
3. Verifier: chạy `qc` của task, chấm điểm 0-10:
   `5×test_pass + 3×no_regression + 1×time_ok + 1×lint_clean` (mỗi phần 0/1, trừ time là tỉ lệ).
4. Proposer: đề xuất 2 biến thể harness (invariant + domain), `select` chọn theo điểm verifier cao nhất,
   `experience` ghi `EXPERIENCE.md` (cue/lesson/evidence/confidence) theo đúng format upstream.

## 8. Ba task đầu

| Task | Lỗi thật | write_scope | qc |
|---|---|---|---|
| `sync-input` | `cc-dsh-sync` làm rơi `input` khi rebuild | `.agents/bin/cc-dsh-sync`, `tools/` | chạy sync vào tmp, kiểm YAML có `input` |
| `evolve-record` | sổ EVOLVE ghi sai cycle/verdict | `tools/evolve.sh`, `tools/evolve-video.mjs` | chạy 1 vòng vào /tmp, kiểm 6 dòng + verdict |
| `kit-gate` | gate kit bỏ sót kit thiếu research | `tools/kit-gate/` | chạy gate trên fixture, so exit code |

Task 1-2 đã được sửa hôm nay, nên dùng làm **baseline đã biết đáp án**: nếu harness tiến hoá tốt, nó
phải tìm lại được cách sửa tương đương. Task 3 là lỗi còn mở.

## 9. Chi phí

Số thật từ `.agents/state/cc-usage.csv`: một phiên `summarize` ngắn 38s = **0,0377 USD** (107k in /
82k cache); các phiên kit dài 20-55 phút = **2,8-12,6 USD**. Task code ngắn nằm giữa, ước 0,05-0,15
USD/rollout. 12 rollout + 6 phiên proposer ≈ **0,8-2 USD/vòng**. Trần cứng: dừng vòng nếu vượt
**2 USD**, ghi ledger `ABORT`. Đo tiền thật sau vòng bằng `bash .agents/bin/cc-task cost`.

## 10. Rủi ro và cách chặn

| Rủi ro | Chặn |
|---|---|
| Verifier bị game (sửa test, xoá assertion) | `qc` chạy từ bản test đọc-only ngoài `write_scope`; chênh lệch test bị tính hồi quy |
| `cc-task` ghi ngoài phạm vi | `write_scope` trong task; verifier kiểm `git status` chỉ đổi file cho phép |
| Bão hoà điểm như thang viral | 4 thành phần có trọng số, không dùng cờ đúng/sai |
| Đốt tiền khi vòng lặp lỗi | trần 1 USD + timeout mỗi rollout 10 phút + dừng sau 2 lần fail |
| Dẫm chat khác | scope-claim `tools/harness2`, `.agents/runs`; chạy trong thư mục riêng |

## 11. Phần để builder tự quyết

- Cách chèn harness text vào `task.md` cho `cc-task` (đầu file hay mục riêng).
- Format `Reply` cho từng nhánh label, bám đúng demo.
- Có dùng `modes=("agg","seq")` cả hai hay chỉ `agg` ở vòng đầu.

## 12. Quyết định em tự chốt (builder check)

Builder check chạy bằng subagent bị treo, em tự đọc lại doc như người thi công và chốt 4 điểm:

1. **Task 1-2 đã được sửa hôm nay** nên baseline A sẽ pass sẵn, A/B hoà. Cách làm: mỗi task chạy
   trên **bản sao** trong `/tmp/h2-work/<task>/`, và bản sao đó được `git show HEAD:<file>` để
   **phục hồi đúng bản lỗi cũ** trước khi probe. Không đụng file thật trong repo.
2. **Nơi chạy `cc-task`**: luôn trong bản sao `/tmp/h2-work/<task>/`, không chạy trên repo thật.
   `write_scope` khi đó là đường dẫn trong bản sao, nên rủi ro ghi bẩn workspace = 0.
3. **`no_regression` lấy mốc từ đâu**: chạy bộ test của task một lần trên bản sao baseline, lưu
   `baseline.json` (số test pass, exit code, thời gian). Probe so với mốc đó, không so cảm tính.
4. **Task 3 (`kit-gate`) là lỗi còn mở**, chưa ai biết đáp án đúng. Vòng đầu chỉ chấm được "gate chạy
   không lỗi + không hồi quy", không chấm "bắt đúng kit thiếu research". Nếu vòng đầu cho kết quả
   mơ hồ, thay task 3 bằng một lỗi đã biết đáp án để giữ tín hiệu.

Ba điểm này không đổi mục tiêu, chỉ đổi cách dựng probe, nên em không hỏi lại.
