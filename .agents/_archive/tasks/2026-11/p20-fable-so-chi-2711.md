# Task: fable.json + sổ chi Fable + module ngân sách (P2.0 plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=R1
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-26T22:55+07:00
map_note=map/du-lieu/so-sach.md
muc_tieu_cha=M2412-NIGHT10
write_scope=tools/brain/fable.json
write_scope=tools/brain/fable-budget.mjs
write_scope=tools/brain/fable-budget.test.mjs
write_scope=.agents/state/fable-spend.jsonl
write_scope=map/du-lieu/so-sach.md
write_scope=.agents/runs/p20-fable-so-chi-2711/**
qc=bash tools/night/checks/check-p20-fable-so-chi-2711.sh
qc=node --test tools/brain/fable-budget.test.mjs
qc=node tools/brain/fable-budget.mjs status
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Cổng Fable (P2.3b, làm sau) cần biết trước khi gọi: đã chi bao nhiêu, còn được chi không. Task này dựng 3 thứ, **không gọi Fable, không gọi mạng**:
1. `tools/brain/fable.json` — cấu hình ngân sách + bảng giá + trần từng việc.
2. `.agents/state/fable-spend.jsonl` — sổ chi, ghi bù 2 lần Fable QC plan ngày 26/11.
3. `tools/brain/fable-budget.mjs` — đọc sổ, tính đã chi theo quỹ/tháng/ngày, `canSpend()` chặn trước khi gọi.

## Cấm (đọc trước)
- Không mở, đọc, grep file khoá (`~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`). Module này không cần khoá.
- Không import `@anthropic-ai/sdk`, không `fetch`, không `node:http(s)`, không đọc `ANTHROPIC_API_KEY`. Không cài gói npm.
- Không sửa `tools/night/checks/**`. Không ghi tên model cứng trong `fable-budget.mjs` (lấy từ `cfg.model`): luật CI sau này chỉ cho tên model nằm trong allowlist.

## `tools/brain/fable.json` (đúng các giá trị này)
```json
{
  "model": "claude-fable-5-2",
  "gia": { "input": 8, "output": 40, "cache_read": 0.2, "cache_write_5m": 10, "cache_write_1h": 16 },
  "gia_don_vi": "USD / 1 triệu token",
  "gia_nguon": "skill claude-api (bản cache 2026-11-03, shared/models.md): Fable 5.2 $8/$40, cache read $0.20, ghi cache 5m $10, 1h $16; khớp số đo QC 26/11 (11,6k vào + 14,3k ra = 0,665$)",
  "van_hanh": 15,
  "du_phong": 5,
  "nguong": 0.8,
  "tran_ngay": 1.5,
  "tran_leo_thang_thang": 10,
  "viec": {
    "duyet-dang":      { "max_tokens": 10000, "effort": "medium", "input_uoc": 12000 },
    "ke-hoach-tuan":   { "max_tokens": 12000, "effort": "medium", "input_uoc": 18000 },
    "leo-thang":       { "max_tokens": 5000,  "effort": "low",    "input_uoc": 6000 },
    "kiem-toan-thang": { "max_tokens": 16000, "effort": "medium", "input_uoc": 32000 }
  },
  "so_chi": ".agents/state/fable-spend.jsonl"
}
```
Được thêm khoá mô tả (vd `"ghi_chu"`), không đổi khoá/giá trị trên. `nguong` tính trên quỹ `van_hanh` (0,8 × 15 = 12$). `input_uoc` chọn để mức xấu nhất khớp bảng plan mục 4 (0,50 / 0,63 / 0,25 / 0,90$).

## `.agents/state/fable-spend.jsonl` (mỗi dòng một JSON)
Trường mỗi dòng: `at` (ISO 8601 có múi giờ), `viec` (chuỗi), `quy` (`van_hanh`|`du_phong`), `usd` (số ≥ 0), `model`, tuỳ chọn `input_tokens`, `output_tokens`, `ghi_chu`, `ghi_bu`.
Tạo file với đúng 2 dòng ghi bù (cả hai chạy theo lệnh anh nên trả từ quỹ dự phòng):
- `{"at":"2026-11-26T12:00:00+07:00","viec":"qc-plan","quy":"du_phong","usd":0.665,"input_tokens":11600,"output_tokens":14300,"model":"claude-fable-5-2","ghi_chu":"Fable QC plan v1 (P0.2), effort high, giờ ước","ghi_bu":true}`
- `{"at":"2026-11-26T22:00:00+07:00","viec":"qc-plan","quy":"du_phong","usd":0.361,"input_tokens":null,"output_tokens":null,"model":"claude-fable-5-2","ghi_chu":"Fable QC lần 2 (cost + phân công), số token không ghi lại, giờ ước","ghi_bu":true}`
Nếu file đã có (chạy lại task) thì không ghi trùng: chỉ thêm dòng ghi bù còn thiếu.

## Hợp đồng `tools/brain/fable-budget.mjs` (ESM, chỉ module có sẵn của Node)
Ngày/tháng tính theo **giờ Việt Nam (UTC+7) cố định**, không theo múi giờ máy. "Tháng" = tháng lịch; sổ reset ngày 1 (không xoá dòng, chỉ lọc theo tháng). Mọi so sánh tiền làm tròn 6 chữ số thập phân; **bằng trần vẫn được**.
- `export const DEFAULT_CONFIG` = `<gốc>/tools/brain/fable.json`.
- `export function loadConfig(file = DEFAULT_CONFIG)` → object; thiếu khoá bắt buộc (`gia.input`, `gia.output`, `van_hanh`, `du_phong`, `nguong`, `tran_ngay`, `tran_leo_thang_thang`, `viec`, `so_chi`) → ném `Error` nêu tên khoá.
- `export function readLedger(file)` → `{ entries, errors }`. File chưa có → `{ entries: [], errors: [] }`. Dòng trống bỏ qua. Dòng không phải JSON hoặc thiếu/sai `at`, `quy`, `usd` → **không** vào `entries`, thêm `errors` dạng `dòng N: <lý do>` (N đếm từ 1 theo dòng vật lý của file).
- `export function spent(entries, { now = new Date(), quy } = {})` → `{ thang, ngay, leo_thang_thang }`: `thang`/`ngay` = tổng `usd` các dòng cùng tháng/cùng ngày (giờ VN) với `now`, lọc theo `quy` nếu có; `leo_thang_thang` = số dòng `viec === "leo-thang"` trong tháng của `now` (mọi quỹ).
- `export function worstCaseUsd(viec, { inputTokens, cfg = loadConfig() } = {})` = `(inputTokens ?? cfg.viec[viec].input_uoc) × gia.input / 1e6 + cfg.viec[viec].max_tokens × gia.output / 1e6`. `viec` lạ → ném `Error`.
- `export function canSpend(worstCaseUsd, { quy = "van_hanh", viec, now = new Date(), cfg = loadConfig(), ledgerFile } = {})` → `{ ok, ly_do, da_chi_thang, da_chi_ngay, con_lai_thang }`. `ledgerFile` mặc định `<gốc>/` + `cfg.so_chi`. Xét **đúng thứ tự**, gặp điều đầu tiên thì trả:
  1. `worstCaseUsd` không phải `number` hữu hạn > 0 → `tham-so-sai`
  2. `quy` không phải `van_hanh`/`du_phong` → `quy-la`
  3. `readLedger` có `errors` → `so-chi-hong` (sổ hỏng thì chặn)
  4. đã chi tháng (quỹ đó) + worst > `cfg[quy]` → `vuot-tran-thang`
  5. quỹ `van_hanh`: đã chi tháng + worst > `nguong × van_hanh` → `cham-nguong`
  6. quỹ `van_hanh`: đã chi ngày (quỹ `van_hanh`) + worst > `tran_ngay` → `vuot-tran-ngay` (quỹ dự phòng không có trần ngày)
  7. `viec === "leo-thang"` và `leo_thang_thang ≥ tran_leo_thang_thang` → `vuot-tran-leo-thang`
  8. còn lại → `{ ok: true, ly_do: "ok" }`
- `export function appendSpend(entry, { ledgerFile })`: kiểm `at` parse được, `quy` hợp lệ, `usd` số ≥ 0, `viec` không rỗng; sai → ném `Error`, **không ghi gì**; đúng → nối 1 dòng JSON (thiếu `model` thì lấy `cfg.model`), trả entry đã ghi.
- CLI (exit 0 = được/ổn, 1 = bị chặn, 2 = tham số sai; cờ chung `--now <ISO>`, `--ledger <file>`, `--config <file>`):
  - `node tools/brain/fable-budget.mjs status [--json]`: không `--json` thì in vài dòng tiếng Việt; `--json` in đúng dạng `{"thang":"YYYY-MM","ngay":"YYYY-MM-DD","quy":{"van_hanh":{"tran":15,"da_chi_thang":…,"con_lai":…,"nguong_usd":12,"da_chi_ngay":…,"tran_ngay":1.5},"du_phong":{"tran":5,"da_chi_thang":…,"con_lai":…}},"leo_thang_thang":…,"tran_leo_thang_thang":10,"loi_so":[…]}` (số lấy từ cấu hình, làm tròn 6 số).
  - `node tools/brain/fable-budget.mjs check <usd> [--quy van_hanh|du_phong] [--viec <mã>]`: in `ly_do`; `<usd>` không phải số → exit 2.

## Việc khác
1. `tools/brain/fable-budget.test.mjs` (`node:test`, sổ giả trong `os.tmpdir()`): ranh giới tháng/ngày giờ VN (vd `2026-11-30T17:30:00Z` là ngày 01/12), reset ngày 1, đủ 8 `ly_do`, biên bằng trần, sổ hỏng, `appendSpend` sai không ghi, `worstCaseUsd` 4 việc.
2. `map/du-lieu/so-sach.md` mục "Sổ đang sống": thêm 2–4 dòng — `.agents/state/fable-spend.jsonl` (sổ chi Fable, 2 quỹ, reset ngày 1, ghi bù 26/11 = 1,026$ dự phòng), cấu hình `tools/brain/fable.json`, đọc bằng `node tools/brain/fable-budget.mjs status`. Đổi `cap_nhat`.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p20-fable-so-chi-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/brain/fable-budget.test.mjs` xanh
- [ ] `node tools/brain/fable-budget.mjs status` exit 0, dự phòng tháng 11 đã chi 1,026$, còn 3,974$
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`; không đọc file khoá; không gọi mạng
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục nào và vì sao; không sửa bộ kiểm.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); output `status`; lệch spec; rủi ro; việc tiếp theo.
