# Task: tools/gsap-gate — cổng kiểm GSAP cho engine studio (theo hợp đồng GSAP)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=35
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T16:25+07:00
write_scope=tools/gsap-gate/**
qc=node tools/gsap-gate/self-test.mjs
qc=node tools/gsap-gate/check.mjs --path sokinl-ai/kits; test $? -eq 0
qc=node tools/gsap-gate/check.mjs --path sokinl-ai/kits --strict; test $? -le 1
qc=node tools/gsap-gate/check.mjs --path tools/house-review --json > /tmp/gsap-gate-json.txt && grep -q '"summary"' /tmp/gsap-gate-json.txt
-->

## Mục tiêu
Viết công cụ dòng lệnh `tools/gsap-gate/` để **soi tĩnh** mọi file engine của studio (HTML/JS) và báo vi phạm
theo đúng bảng rule trong `sokinl-ai/docs/GSAP-CONTRACT.md` mục 3. Không sửa file engine nào — chỉ đọc và báo.

## Input (đọc trước, đây là nguồn chân lý)
- `sokinl-ai/docs/GSAP-CONTRACT.md` — mục 3 là danh sách rule **bắt buộc đủ 16 mã**, mục 6 là cách chạy.
- File engine mẫu để thử: `sokinl-ai/kits/kit10-study-roadmap/engine/index.html` + `engine.js`,
  `tools/house-review/template.html`.

## Việc phải làm
1. `tools/gsap-gate/rules.mjs` — mảng rule `{ id, severity, re | test, message, hint }`. **Đủ 16 mã**:
   `G-SEEK-01..07`, `G-TL-01`, `G-TL-02`, `G-COMP-01..03`, `G-PLUG-01`, `G-UTIL-01`, `G-PERF-01`.
   - `G-TL-02` là rule ngữ nghĩa: `fromTo(` có tham số thứ 3 là mốc thời gian (số > 0, chuỗi `"label+=x"`)
     mà vars thứ 2 **không** chứa `immediateRender` → error. Mốc `0` hoặc không có mốc → không báo.
   - `G-SEEK-06`: `requestAnimationFrame(` báo warn **trừ khi** nằm trong thân hàm `window.renderAt`.
   - `G-COMP-02`: chỉ báo khi ghi `style.width|height|top|left` **trong** hàm `renderAt` hoặc hàm animate
     (`function ... (t)`), không báo cho CSS tĩnh trong `<style>`.
   - Miễn trừ: comment `// gsap-gate: allow <MÃ> <lý do>` cùng dòng hoặc dòng ngay trước → bỏ qua rule đó cho dòng đó.
     Không có lý do (chỉ có mã) → **vẫn tính vi phạm**.
2. `tools/gsap-gate/check.mjs` — CLI Node ≥ 20, ESM, **không dependency ngoài**:
   - `--path <dir|file>` (lặp được nhiều lần; mặc định = thư mục hiện tại).
   - `--json` → in 1 object JSON `{ summary: { files, errors, warns, infos, byCode }, findings: [{file, line, code, severity, message, snippet}] }`.
   - `--strict` → exit 1 nếu có ≥1 `error`; mặc định **luôn exit 0** (trừ lỗi I/O → exit 2).
   - Bỏ qua: `node_modules`, `.git`, `writings`, `backup`, `*.bak*`, `*.min.js`, thư mục `frames`, `out/*/renders`.
   - In dạng người đọc: `relative/path:line  [ERROR] G-XXX-NN  message` rồi bảng tổng kết theo mã.
3. `tools/gsap-gate/self-test.mjs` — tự sinh fixture trong `tools/gsap-gate/fixtures/` (2 file: 1 "sạch" và 1 "bẩn"
   có **đúng** các vi phạm đã định), chạy gate, assert **đúng tập mã** kỳ vọng (không thừa, không thiếu),
   assert file sạch = 0 error, assert `--strict` exit 1 trên file bẩn và exit 0 trên file sạch.
   In `SELF-TEST PASS n/n` và exit 0; sai → in diff và exit 1.
4. `tools/gsap-gate/README.md` — 25–40 dòng: mục đích, cách chạy, bảng 16 mã (ngắn), cách miễn trừ, cách thêm rule.

## Acceptance (đo được)
- [ ] 4 file trên tồn tại; `rules.mjs` có **đủ 16** mã (đếm được bằng `grep -c "G-"`).
- [ ] `node tools/gsap-gate/self-test.mjs` → exit 0, in `SELF-TEST PASS`.
- [ ] `node tools/gsap-gate/check.mjs --path sokinl-ai/kits` → exit 0, in bảng tổng kết.
- [ ] `node tools/gsap-gate/check.mjs --path tools/house-review --json` → JSON parse được, có `summary.byCode`.
- [ ] Không tạo/sửa file ngoài `tools/gsap-gate/**`.
- [ ] Không cài npm package; chỉ `node:fs`, `node:path`, `node:url`.

## Ràng buộc
- Chỉ đọc file engine; **tuyệt đối không sửa** engine/template của studio.
- Không false-positive trên file sạch: `sokinl-ai/kits/kit10-study-roadmap/engine/*.js` phải ra 0 error
  (nếu ra error thì phải chứng minh là vi phạm thật bằng trích dòng).
- Code ngắn gọn, không over-engineer; regex đủ chắc, chấp nhận bỏ sót hơn là báo sai.
- Thời gian tối đa 35 phút.

## Báo cáo cần có
- Tóm tắt; danh sách file đã ghi; kết quả `self-test` + gate trên 2 đường dẫn thật (kèm số error/warn);
  ca nào là false-positive đã xử lý thế nào; việc tiếp theo.
