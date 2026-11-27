---
loai: du-lieu
cap_nhat: 2026-11-27
nguon: ls và head các file sổ trong $WS/.agents/state (25/11), kế hoạch v3 §6, AGENTS.md v3 §10, sổ chi Fable dựng 26/11 (P2.0)
chu_so_huu: claude-chi-huy
---

# Sổ sách

Một bảng việc = `run-ledger.csv` + `status.md`. Sổ nằm trên Mac, trong `$WS/.agents/state/`. Luật RESULT xem `$WS/.agents/PROTOCOL.md` và `result.schema.json`.

## Sổ đang sống
| Sổ | Ghi gì | Ai ghi | Hiện trạng 25/11 |
|---|---|---|---|
| `run-ledger.csv` | Mỗi run DSH một dòng | `tools/night/ledger-sync.mjs` (gọi cuối `run-task.sh`) | 318 dòng |
| `llm-usage.jsonl` | Mỗi lần gọi LLM qua gateway | `tools/llm/gateway.mjs` | 1.397 dòng, mới ghi 25/11 |
| `token-usage.csv` | Token mỗi run DSH | `tools/night/token-log.mjs` (gắn 25/11) | 242 dòng. Chết 09/11–24/11, sống lại 25/11 |
| `sokinl-intelligence-ledger.json` | kitOrder, bài học, đo kit | Script/DSH | 41 KB, sửa 25/11 19:24 |
| `.agents/budget/spend-log.jsonl` | Chi credit gflow (qua cổng) | `gflow_gate.py` | 2 dòng, lần cuối 12/11 |
| `.agents/state/fable-spend.jsonl` | Chi Fable (2 quỹ `van_hanh` 15$/tháng, `du_phong` 5$/tháng) | `tools/brain/fable-budget.mjs appendSpend()` | 2 dòng ghi bù 26/11 = 1,026$ (quỹ dự phòng); reset ngày 1, lọc theo giờ VN |
| `tools/brain/fable.json` | Cấu hình ngân sách Fable: bảng giá, trần tháng/ngày, trần leo thang, 4 mã việc | tay (có duyệt) | Bản 26/11, giá $8/$40 per MTok |

## Sổ đã chết (đừng dựa vào)
- `cc-usage.csv` (dừng 07/11), `qoder-usage.csv` (27/10), `quota-ledger.csv` (30/10).
- `LEDGER-CHI-HUY-FLOW-2026-11-06.md`, `.studio/flow-credits-ledger.json` (07/11, chưa kiểm lại), `evolve/LEDGER.md`.
- `_archive/run-ledger-20261124.csv`: bản chụp cũ trước khi dựng lại.
- Kế hoạch: gộp thành một sổ. Chưa làm. File cũ để chỉ đọc 14 ngày khi gộp.

## Cột thật
- `run-ledger.csv`: `id,started,finished,sec,exit,result_status,qc_pass,qc_total,note`.
- `llm-usage.jsonl`: `at, caller, model, ok, status, ms, attempts, empty, prompt_tokens, completion_tokens, reasoning_tokens, error`. Token nhiều lượt còn `null`.
- `token-usage.csv`: `timestamp,run_id,task,status,model,conversation_id,input_tokens,output_tokens,thinking_tokens,cache_read_tokens,total_tokens,duration_seconds,num_turns,exit_code`.

## Cột dự kiến (chưa có)
- Thêm vào task và ledger: `tier`, `model`, `effort`, `video_id`. Nấc thang model/effort của Claude xem [[chi-huy]] và kế hoạch §2; model của DSH xem [[dsh-tho]]. Mục lục chung: [[00-bat-dau]].
- View chi phí: % Claude đầu/cuối phiên, phút DSH, credit. Ghi `get_usage` mỗi phiên.
- View kênh: view, sub, giờ xem, CTR, giữ chân, Stars/donate. `tools/youtube/metrics.mjs` cần thêm CTR và retention.
- Mục thuế trong sổ. Anh tự kiểm nghĩa vụ.

## Token theo nguồn (P3.5, 27/11)

- Hai cột trước đây để trống giờ có số: `model` (model của phiên LLM) và `num_turns` (số bước LLM), đọc từ file phiên DSH. Trong 279 dòng hiện có, 227 dòng đã điền; 52 dòng cũ (trước 27/11) vẫn trống vì phiên đã hết hạn lưu.
- Mỗi run có thêm `<runDir>/token-nguon.json`: `tong` (uncached/output/cache_read/total), `ngu_canh_cuoi` (`system`/`tools`/`messages`/`surface`), `uoc_tinh` token luật + token task nạp lại mỗi bước, `file_luat`. `node tools/night/token-log.mjs <runDir> --chi-nguon` bù file này cho run cũ, không đụng CSV.
- Tổng hợp: `node tools/night/token-nguon.mjs --since 2026-11-27` (thêm `--json` cho máy). Dòng `TỔNG:` in tổng token, `luật≈…` và `task≈…` kèm phần trăm. Mẫu 27/11, 10 run p30–p39: `total=27151794, luật≈6388158 (23.5%), task≈700835 (2.6%)`.
- Cách ước tính: `ceil(bytes/3.5)` mỗi bước × số bước. File luật = `AGENTS.md`, `AGENTS.local.md`, `.agents/WORKER.md`, `.agents/PROTOCOL.md`, `~/.dsh/AGENTS.md`; file task = `.agents/tasks/<run_id>.md`. Đây là **ước lượng trên** (coi như luật nạp nguyên văn mỗi bước), chưa tách được phần ký ức vì kho nhớ P3.3 chưa có.

## Cách đọc nhanh
- Ngân sách Fable còn bao nhiêu: `node tools/brain/fable-budget.mjs status` (thêm `--json` cho máy đọc). Chặn trước khi gọi: `node tools/brain/fable-budget.mjs check <usd> --quy van_hanh|du_phong --viec <mã>` (exit 0 được, 1 bị chặn, 2 tham số sai).
- Run nào xong chưa: `tail -5 $WS/.agents/state/run-ledger.csv`.
- Kết quả một run: `$WS/.agents/runs/<id>/RESULT.md` (≤40 dòng) và `QC.json`.
- Máy kiểm lại: `~/claude-bridge/verify-task.sh <id>`. Không tin lời worker.
- Tuần một lần mở lại 1 RESULT xanh để kiểm ngẫu nhiên.
- Ngày 24/11 sổ có nhiều run thiếu RESULT. Hook mới chỉ áp từ 18:41 hôm đó, nên run cũ thiếu là bình thường.

## Bảng việc
- Hiện có 7 chỗ: `.agents/tasks` (411), `queue`, `night-queue`, House (`data/tasks`, `house.db`), `.studio/jobs`, `.agents/runs`, PC `quan-ly\jobs.base`.
- Đích: một bảng. Việc mới ghi vào `.agents/tasks`, trạng thái ở `run-ledger.csv` và `status.md`.
- `status.md` sinh tự động: chưa xác minh đã có.
- Bảng của House hiển thị trạng thái đã cũ (đứng từ ~10/11). Đừng tin.

## Bí mật
- Sổ không được chứa khoá. `llm-usage.jsonl` chỉ ghi số đo, không ghi nội dung prompt. Nếu thấy khoá trong sổ: coi là S2, xoay khoá, báo anh.

Liên quan: [[cau-truc-ws]], [[o-dia-va-don-dep]].
