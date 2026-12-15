# Task: `tools/brain/truc-ca.mjs` — sinh task DSH trực ca chạy SHADOW (bậc 1, cần trước L1)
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
approved_at=2026-11-27T13:55+07:00
map_note=map/phong-ban/truc-ca.md
muc_tieu_cha=M-NEN
write_scope=tools/brain/truc-ca.mjs
write_scope=tools/brain/truc-ca.test.mjs
write_scope=map/phong-ban/truc-ca.md
write_scope=.agents/runs/p39-truc-ca-shadow-2711/**
qc=bash tools/night/checks/check-p39-truc-ca-shadow-2711.sh
qc=node --test tools/brain/truc-ca.test.mjs
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Plan sokinl-tu-chay: tick gọi DSH trực ca khi hàng đợi rỗng (`goi-truc-ca`). Bước này chỉ làm **máy sinh task ca trực**; chưa nối vào tick (để sau S0 30/11), chưa chạy DSH. Ca trực chạy shadow: mọi đề xuất nằm trong thư mục riêng của ca, không vào hàng đợi thật.

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`, `tools/brain/tick.mjs`, `tools/brain/decisions.mjs`, `.agents/decisions/**`, `.agents/roles/**`, plist, `~/claude-bridge/**`.
- Không chạy `truc-ca.mjs` trên repo thật (không `--root` = repo thật): test luôn dùng `--root <thư mục tạm>`. Không tạo `.agents/tasks/truc-ca-*` thật.
- Không đọc file khoá. Không mạng, không LLM, không cài gói (chỉ `node:*`).

## Hợp đồng CLI
`node tools/brain/truc-ca.mjs tao --shadow [--root <ws>] [--now <ISO>]` (cờ theo thứ tự bất kỳ). `--root` mặc định là repo chứa script; `--now` mặc định bây giờ. Ngày/giờ tính theo **múi giờ máy** (`TZ`). Stdout đúng **một dòng JSON**. Thứ tự kiểm:
1. Có `<root>/.agents/STOP` → `{"ok":false,"ly_do":"STOP"}`, exit 0. Có `<root>/.agents/BRAIN_OFF` → `{"ok":false,"ly_do":"BRAIN_OFF"}`, exit 0. Không tạo file, không ghi sổ.
2. Thiếu `--shadow` → `{"ok":false,"ly_do":"chua-bat-L1"}`, exit 2. Lệnh/cờ lạ → `{"ok":false,"ly_do":"sai-tham-so"}`, exit 2.
3. `id = truc-ca-<YYYYMMDD>-<HHMM>` (giờ máy). Sổ `<root>/.agents/state/truc-ca.jsonl`: đếm dòng có `ngay` = hôm nay; ≥ 6 → `{"ok":false,"ly_do":"tran-ngay"}`, exit 3.
4. `<root>/.agents/tasks/<id>.md` đã có → `{"ok":false,"ly_do":"trung-id"}`, exit 1.
5. Ghi task (mục dưới), rồi nối sổ một dòng `{"at":"<ISO>","ngay":"YYYY-MM-DD","id":"<id>","shadow":true}`, in `{"ok":true,"id":"<id>","task":".agents/tasks/<id>.md","shadow":true}`, exit 0. Tạo thư mục cha nếu thiếu.

## Task được sinh: meta (đúng các dòng, mỗi dòng một khoá)
```
mode=accept-edits
effort=medium
timeout_min=20
risk=R1
approved_by=tick
resource=normal
subagents=no
approved_at=<ISO của --now>
map_note=map/phong-ban/truc-ca.md
muc_tieu_cha=M-NEN
write_scope=.agents/night-queue-shadow/<id>/**
write_scope=.agents/decisions/shadow-truc-ca/<id>/**
write_scope=.agents/runs/<id>/**
qc=node tools/night/checks/check-truc-ca-output.mjs --queue .agents/night-queue-shadow/<id> --phieu .agents/decisions/shadow-truc-ca/<id>
```
Dòng đầu file: `# Task: DSH trực ca (shadow) <id>`.

## Task được sinh: thân (giữ nguyên văn, thay `<id>`, `<ngay>` và dòng kế hoạch)
```
## Vai
Bạn là DSH trực ca, bậc 1. Đọc `.agents/roles/truc-ca/CARD.md` rồi `NOW.md` trước mọi việc. Đây là ca SHADOW: chỉ đề xuất, không giao việc thật, không chạy task nào.

## Đầu vào (chỉ đọc)
- <DÒNG KẾ HOẠCH>
- Lộ trình `map/kenh/lo-trinh.md` (bảng "## Mốc"), hàng đợi thật `.agents/night-queue/` (đừng đề xuất trùng), 20 dòng cuối `.agents/state/run-ledger.csv`, mẫu task `.agents/task-template.md`, danh mục phiếu `.agents/decisions/schema.json`.

## Đầu ra (chỉ ghi trong write_scope)
- 0–3 task đề xuất, mỗi task một file `.agents/night-queue-shadow/<id>/<ten-ngan>.md` theo mẫu task. Meta bắt buộc: `risk=R0` hoặc `R1`, `approved_by=truc-ca`, `muc_tieu_cha=<ID có thật trong bảng Mốc>`, `timeout_min` 1–60, `write_scope` hẹp (đường tương đối, không `..`, không đụng `.agents/config`, `.agents/decisions`, `.agents/roles`, `tools/night/checks`, `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`), ít nhất một `qc=` đo được và không có lệnh xoá/mạng/push/launchctl.
- 0–2 phiếu cho việc vượt R1, mỗi phiếu một file `.agents/decisions/shadow-truc-ca/<id>/<ten-ngan>.json`: `loai` có trong schema, `options` đúng danh mục của loại đó, `mac_dinh` là `hoan`, `chon_dsh` là phương án bạn chọn, `nguoi_tao` là `dsh-truc-ca`. Phiếu `giao-task` chỉ trỏ task đã có trong `.agents/tasks/`.
- Không có việc đáng làm thì không đề xuất gì; đó là kết quả hợp lệ.
- RESULT.md: mỗi task/phiếu một dòng "vì sao", thêm các việc đã cân nhắc nhưng bỏ và lý do.

## Cấm
Không ghi `.agents/night-queue/` thật, `.agents/decisions/pending/`, không sửa code, không chạy task đề xuất, không gọi run-task, không đọc file khoá.
```
**Dòng kế hoạch:** nếu `<root>/.agents/state/team/ke-hoach-<ngay>.json` có thì là ``Kế hoạch ngày của Team nền: `.agents/state/team/ke-hoach-<ngay>.json` (bám theo nó).``; nếu không có thì là `Hôm nay không có kế hoạch ngày: chỉ đề xuất việc nền M-NEN.` Cụm `không có kế hoạch ngày` chỉ được xuất hiện khi file không có.

## Test (`tools/brain/truc-ca.test.mjs`, `node:test`)
Ít nhất: tạo ca, trần 6, trùng id, STOP, BRAIN_OFF, thiếu `--shadow`, có/không kế hoạch ngày. Mọi test dùng thư mục tạm.

## Bản đồ
`map/phong-ban/truc-ca.md`: thêm mục ngắn "Máy sinh ca (27/11)": lệnh `tao --shadow`, trần 6/ngày, sổ `.agents/state/truc-ca.jsonl`, đầu ra shadow ở `.agents/night-queue-shadow/<id>/` + `.agents/decisions/shadow-truc-ca/<id>/`, bộ kiểm `check-truc-ca-output.mjs`; chưa nối tick (sau S0). Đổi `cap_nhat`.

## Hoàn thành khi
- Mọi `qc=` xanh khi chạy lại độc lập. RESULT.md có mục **Lệch spec**.
