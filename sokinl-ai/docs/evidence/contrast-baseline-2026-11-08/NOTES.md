# Baseline contrast 2026-11-08 — bằng chứng chống PASS giả

Chụp lúc 2026-11-08 15:50 (+07) bởi teammate `gate-audit` (task-2), TRƯỚC khi task-1 sửa phép đo màu chữ.

## 1. Cái gì được chụp

| File | Nguồn | sha256 | Ghi chú |
|---|---|---|---|
| `KIT-STYLE-CONTRAST.json` | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` | `ba0550e7…d7d4a88e` | copy nguyên byte (`cmp` + `shasum` khớp) |
| `KIT-STYLE-CONTRAST.md` | `sokinl-ai/docs/KIT-STYLE-CONTRAST.md` | `a848bfd1…405b6b3d` | copy nguyên byte |
| `blind-text-baseline.json` | `node tools/kit-style-contrast.mjs --lint` (bản CŨ) | — | 6/52 kit có `color` khai bằng `color-mix()` mà hyperframes bỏ qua |
| `lint-baseline-raw.txt` | stdout của lệnh lint trên | — | giữ nguyên văn, kèm file:line + selector |
| `diff-baseline-vs-itself.txt` | `node tools/kit-style-contrast-diff.mjs --strict` | — | bằng chứng "0 khác biệt" khi so báo cáo với chính baseline |

Baseline JSON: `generatedAt 2026-11-08T06:35:53.346Z`, lệnh
`node tools/kit-style-contrast.mjs --both-styles --surface-report`, 104 dòng kit × style,
`summary {pass:94, total:104, noText:10, sample:94}`.

## 2. 6 kit từng BLIND-TEXT (đo mù)

`chom-chom-vuon-quang-ngai-chi`, `day-la-minh-nhot-1-dop`, `gemini-4-agron-vs-claude-fable`,
`gioi-thieu-toi-la-kien-truc`, `nha-toi-ban-mat-ong-rung`, `so-sanh-suc-manh-giua-gemini`.

5 kit đang PASS trên báo cáo cũ (mẫu số bị hụt vì phần tử khai `color-mix()` không được đo);
`gioi-thieu-toi-la-kien-truc` là NO-TEXT. Sau task-1, 5 kit này phải có ratio THẬT. Nếu vẫn
PASS mà không có ratio → công cụ diff báo `PASS GIẢ` / `BLIND-STILL-PASS` và `--strict` exit 1.

## 3. Cách dùng harness diff

```bash
node tools/kit-style-contrast-diff.mjs                       # in bảng diff (exit 0)
node tools/kit-style-contrast-diff.mjs --strict              # exit 1 nếu có hồi quy không miễn trừ
node tools/kit-style-contrast-diff.mjs --strict --json tmp/contrast-diff.json
node --test tools/kit-style-contrast-diff.test.mjs           # 13 test, dữ liệu giả
```

Mặc định đọc baseline ở thư mục này + báo cáo hiện tại `sokinl-ai/docs/KIT-STYLE-CONTRAST.json`.
`--strict` fail khi: `VERDICT-REGRESSION` (PASS→không-PASS), `ROW-VANISHED` (dòng kit biến khỏi
báo cáo), `MEASURED-DROP` (số phần tử đo được tụt, tức mẫu số nhỏ đi), `BLIND-STILL-PASS`
(kit từng đo mù nay vẫn PASS mà không có ratio). Miễn trừ phải có lý do:
`--exempt <file>` với `[{kit,styleId,selector?,reason}]` hoặc text `kit|styleId|selector|reason`.
Miễn trừ thiếu `reason` bị coi là không hợp lệ và vẫn fail.

## 3b. Kết quả audit độc lập (task-4)

Xem `REPORT-AUDIT.md` cùng thư mục: diff baseline→mới (`--strict` exit 1 với 15 hồi quy, exit 0 khi có
`exemptions-2026-11-08.txt`), audit 4 kiểu PASS giả, spot-check 6 vi phạm bằng Chrome + pixel,
6 kit từng BLIND. Kết luận: **REJECT** — lỗ xác định nền sibling (`chainOpaque` dòng 833/840,
ghép phẳng dòng 411) tạo được PASS giả (repro: cổng 16.67 vs thật 1.09).

## 4. Nguyên tắc

- Báo cáo cũ là mốc so sánh, KHÔNG sửa tay. Cần baseline mới thì chụp thư mục mới có ngày.
- Số trong `summary` được đếm lại từ `kits`; lệch thì diff in `CẢNH BÁO summary … lệch`.
- Không có ngoại lệ "chắc cũng giống": mọi hồi quy phải hiện ra hoặc nằm trong file miễn trừ có lý do.
