# Task: đo token theo nguồn (P3.5) — model + số bước vào sổ, token-nguon.json mỗi run, báo cáo tổng hợp
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-27T14:00+07:00
map_note=map/du-lieu/so-sach.md
muc_tieu_cha=M2412-NIGHT10
write_scope=tools/night/token-log.mjs
write_scope=tools/night/token-nguon.mjs
write_scope=map/du-lieu/so-sach.md
write_scope=.agents/runs/p40-token-nguon-2711/**
write_scope=.agents/runs/*/token-nguon.json
qc=bash tools/night/checks/check-p40-token-nguon-2711.sh
qc=bash tools/night/checks/check-token-log.sh
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Plan P3.5: "có số đo token theo nguồn rồi mới chốt mục tiêu giảm". Sổ `.agents/state/token-usage.csv` đang để trống cột `model`, `num_turns` và không biết bao nhiêu token là do luật nạp lại mỗi bước. File phiên DSH (`~/.dsh/storages/session_projcache/sessions/session-<uuid>.json`, dạng `{record:{identity,rows}}`) có sẵn:
- `rows.modelSelection.val.lastUsed.model` (vd `deepseek/deepseek-v4.1-flash`)
- `rows.tokenUsage.val.totals` (đang dùng) và `rows.tokenUsage.val.last.step` (số bước LLM)
- `rows.contextBreakdown.val` = `{surfaceTokens, breakdown:{systemTokens, toolsTokens, messageTokens}}` (ngữ cảnh lúc cuối)

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`, `~/claude-bridge/**`, `.agents/state/token-usage.csv` thật. Không ghi vào `~/.dsh`.
- Chỉ **đọc** các khoá kể trên trong file phiên; không in nội dung tin nhắn. Không đọc file khoá. Không mạng, không LLM, không cài gói.
- Không chạy `token-log.mjs` lên `.agents/state/token-usage.csv` thật. Thử trên repo tạm hoặc `--out` tạm.

## Hợp đồng `tools/night/token-log.mjs`
1. Giữ nguyên: header CSV (14 cột), cách tìm phiên, chống ghi trùng theo `run_id`, mã thoát, `total_tokens` = uncached + output + cache_read (thêm 1 dòng chú thích định nghĩa này ở đầu file).
2. Cột `model` = `modelSelection.val.lastUsed.model` nếu là chuỗi, không thì rỗng. Cột `num_turns` = `tokenUsage.val.last.step` nếu là số nguyên, không thì rỗng.
3. Thêm cờ `--dsh-home <dir>` (mặc định `~/.dsh`) và `--chi-nguon`.
4. Thấy phiên → ghi `<runDir>/token-nguon.json` (ghi đè), kể cả khi dòng CSV đã có (để bù số). Không thấy phiên → không ghi file này.
   ```
   {"run_id","model","buoc",
    "tong":{"uncached","output","cache_read","total"},
    "ngu_canh_cuoi":{"system","tools","messages","surface"} | null,
    "uoc_tinh":{"cach":"ceil(bytes/3.5) mỗi bước × số bước","luat_moi_buoc","task_moi_buoc","luat_tong","task_tong","ty_le_luat","ty_le_task"},
    "file_luat":[{"path","bytes"}]}
   ```
   - File luật (bỏ file không có): `<cwd>/AGENTS.md`, `<cwd>/AGENTS.local.md`, `<cwd>/.agents/WORKER.md`, `<cwd>/.agents/PROTOCOL.md`, `<dsh-home>/AGENTS.md`. `luat_moi_buoc = ceil(tổng bytes / 3.5)`; `task_moi_buoc = ceil(bytes của <cwd>/.agents/tasks/<run_id>.md / 3.5)` (0 nếu không có).
   - `*_tong = *_moi_buoc × buoc` (buoc null → 0). `ty_le_* = *_tong / tong.total`, làm tròn 4 chữ số (total 0 → 0).
5. `--chi-nguon`: chỉ ghi `token-nguon.json`, **không** đọc/ghi CSV; cần `started`, `finished` để tìm phiên; exit 0 khi ghi được, 3 khi không thấy phiên.

## Hợp đồng `tools/night/token-nguon.mjs` (mới)
`node tools/night/token-nguon.mjs [--runs .agents/runs] [--since YYYY-MM-DD] [--json]`
- Đọc mọi `<runs>/*/token-nguon.json` có `finished` (epoch trong cùng thư mục run) ≥ 00:00 giờ máy của `--since` (mặc định 7 ngày trước).
- Mặc định in bảng: `run_id`, `model`, `buoc`, `total`, `% luật`, `% task`; dòng cuối `TỔNG: <n> run, total=<tổng>, luật≈<tổng luật> (<x.x>%), task≈<tổng task> (<y.y>%)` (phần trăm 1 chữ số thập phân, tính trên tổng total). Không có run → `TỔNG: 0 run, ...` với 0.0%. Exit 0.
- `--json` → `{"runs":[...các token-nguon.json...],"tong":{...}}`.

## Việc khác
- `map/du-lieu/so-sach.md`: thêm mục ngắn "Token theo nguồn (P3.5, 27/11)": 2 cột mới có số, `token-nguon.json`, lệnh tổng hợp, cách ước tính (ước lượng trên, chưa tách ký ức vì chưa có kho nhớ P3.3). Đổi `cap_nhat`.
- Sau khi qc xanh: chạy `node tools/night/token-log.mjs .agents/runs/<id> --chi-nguon` cho **9 run** `p30`…`p39` hôm nay đã có trong sổ (p30-team-tick-2711 … p39-truc-ca-shadow-2711; bỏ run không có `started/finished`), rồi `node tools/night/token-nguon.mjs --since 2026-11-27`; chép dòng `TỔNG:` vào RESULT.md.

## Hoàn thành khi
- Mọi `qc=` xanh khi chạy lại độc lập. RESULT.md có mục **Lệch spec** và dòng `TỔNG:`.
