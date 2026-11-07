# Task 5 — Một vòng Harness² thật, có trần tiền

- Ngày chạy: 2026-11-07, nhánh `feat/harness2-code-adapter`
- Lệnh: `/tmp/h2venv/bin/python -m tools.harness2.run --k 1 --mode both --max-usd 2 --out /tmp/h2-run/task5c`
- Model: `deepseek/deepseek-v4.1-flash` cho cả executor (`cc-task`, role `code`) và proposer (Command-Code API).
- Kết quả đầu ra lưu ở `docs/harness2/task5-20261107/` (library + 3 summary.json).

## Kết quả

| Hạng mục | Số thật |
|---|---|
| Task chạy | 3/3 `ok` (`sync-input`, `evolve-record`, `kit-gate`) |
| Mode | `agg` + `seq`, `k = 1` |
| Propose fell_back | 0 lần (trước khi sửa là 100%) |
| Tiền | **1,2474 USD** — rollout 1,0824 + proposer 0,165; trần 2 USD, không abort |
| Thời gian | ~70 phút |
| `EXPERIENCE.md` | **3 mục**, mỗi mục đủ `cue` / `lesson` / `evidence` / `confidence` |

Ba mục experience:

1. `library/agg/repo/harnesses/sync-input/EXPERIENCE.md`
2. `library/seq/repo/harnesses/sync-input/EXPERIENCE.md`
3. `library/seq/repo/harnesses/kit-gate/EXPERIENCE.md`

## Bài học rút ra từ chính vòng chạy (nội dung upstream distil)

Mục đáng chú ý nhất (sync-input, agg): thêm file mới vào slot capability
(`skills/<tên>/SKILL.md`, `scripts/<tên>.py`) **không tới được bản sao của
worker**, nên hai rollout báo "file không tồn tại trong bản copy" và lặng lẽ bỏ
qua. Muốn đổi hành vi thì phải viết vào prose always-on (`systemprompt.md`,
`tool_descriptions/tool_guidance.md`). Đây là phát hiện thật về chính adapter
này, có `evidence` trích từ 2 candidate độc lập.

## Sáu lỗi thật đã sửa trong quá trình chạy vòng (đều có commit riêng)

| # | Lỗi | Commit |
|---|---|---|
| 1 | Bản sao probe thiếu `.agents/bin/cc-task` → mọi rollout `FileNotFoundError` | `5dcf900` |
| 2 | Thiếu `User-Agent` → Cloudflare 403 (`error code: 1010`), proposer chết 100% | `906a0cb` |
| 3 | `task_files()` dựng lại `__base__` mỗi lần → race giữa stage song song | `906a0cb` |
| 4 | `max_tokens=2000` bị `reasoning_tokens` ăn hết, content rỗng | `8882344` |
| 5 | Mission upstream bảo "sửa file trên đĩa", model bỏ qua khối FILE | `42c7cef` |
| 6 | Runner gọi `run_domain` từng task → `retain([])` xoá library mỗi task | `50864dd` |

Cả 6 lỗi đều **không** bị 133 test đơn vị bắt (test dùng `dry=True` hoặc patch
executor). Chỉ vòng chạy thật mới lộ.

## Sai lệch so với plan (ghi lại, không sửa lung tung)

- `kit-gate` ở mốc `git_ref: d4cdc68^` **đã pass qc** khi kiểm trực tiếp
  (`prepare_workspace` rồi chạy qc: exit 0). Task này hết là "lỗi mở" → điểm
  bão hoà, đúng như spec §12.4 đã lường trước. Vòng sau nên thay bằng lỗi đã
  biết đáp án hoặc lỗi còn mở thật.
- `evolve-record` không distil được lesson (`NO_ENTRY`): ở `k=1` mỗi biến thể chỉ
  có 1 rollout nên mọi so sánh đều "confounded" — upstream từ chối viết lesson,
  đúng luật của nó. Muốn có tín hiệu thì cần `k=2` (ước ~2,4 USD/vòng, vượt trần
  hiện tại → phải xin anh nâng trần).
- Plan ghi `max_tokens=2000`; đã nâng 16.000 + `reasoning_effort=low` vì model
  luôn suy luận và ăn hết budget.

## Lệnh tái hiện

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
rm -rf /tmp/h2-run/task5c
/tmp/h2venv/bin/python -m tools.harness2.run --k 1 --mode both --max-usd 2 --out /tmp/h2-run/task5c
find /tmp/h2-run/task5c/library -name EXPERIENCE.md          # phải ra 3 file
bash .agents/bin/cc-task cost | grep 2026-11-07              # tiền thật của cc-task trong ngày
```
