# Task: Đưa R&D vào Phòng 3 (Sản phẩm & R&D) trên SOKINL HOUSE

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=30
risk=normal
approved_by=lead
approved_at=2026-10-27T17:05+07:00
write_scope=sokinl-house/roster.v3.json
write_scope=sokinl-house/server/dispatch.mjs
write_scope=sokinl-house/server/chat.mjs
write_scope=sokinl-house/server/workflow.mjs
write_scope=sokinl-house/server/agents-state.mjs
write_scope=sokinl-house/src/scene-v3/HudV3.jsx
write_scope=sokinl-house/src/scene-v3/TaskBoardV3.jsx
write_scope=sokinl-house/README-V3-TEAM.md
write_scope=sokinl-house/scripts/test-v3-team.mjs
write_scope=sokinl-house/dist/**
subagents=no
qc=node --check sokinl-house/server/dispatch.mjs
qc=node --check sokinl-house/server/chat.mjs
qc=node --check sokinl-house/server/workflow.mjs
qc=node --check sokinl-house/server/agents-state.mjs
qc=node sokinl-house/scripts/test-v3-team.mjs
qc=grep -q "R&D" sokinl-house/roster.v3.json
qc=grep -q "R&D" sokinl-house/server/dispatch.mjs
-->

## Mục tiêu

Tích hợp chức năng và bộ phận **Nghiên cứu & Phát triển (R&D)** vào **Phòng 3 (Sản phẩm)** theo đúng chỉ đạo của anh Long. Phòng 3 trở thành **"Phòng 3 — Sản phẩm, R&D & Vận hành"** (short label: `P3 · R&D & SẢN PHẨM`), cập nhật đầy đủ từ dữ liệu roster, router phân loại lệnh, chat điều phối CEO AI, giao diện HUD/TaskBoard đến tài liệu vận hành và build lại dist.

## Việc phải làm

1. **Cập nhật `sokinl-house/roster.v3.json` cho Phòng 3 (id: `p3`):**
   - `dept_name`: `"Sản phẩm, R&D & Vận hành"`
   - `fullName`: `"PHÒNG 3 — SẢN PHẨM, R&D & VẬN HÀNH"`
   - `shortLabel`: `"P3 · R&D & SẢN PHẨM"`
   - `summary`: `"Nghiên cứu công nghệ AI & sản phẩm mới, phát triển sản phẩm in 3D, mua hàng, sản xuất, giao nhận đúng chất lượng và có lãi."`
   - `focus`:
     - `"R&D công nghệ & sản phẩm mới"`
     - `"Danh mục SKU & giá vốn"`
     - `"In 3D · QC & thử nghiệm"`
     - `"Đơn hàng & chuỗi cung ứng"`
   - `kpi`:
     - `"Tiến độ R&D & ứng dụng"`
     - `"Tỷ lệ lỗi in & chất lượng"`
     - `"Biên lợi nhuận & đúng hạn"`
   - Cập nhật vai trò nhân sự Phòng 3:
     - `head-p3` (Đức Long): `role`: `"Trưởng phòng R&D & Sản phẩm"`
     - `staff-p3-1` (Hoàng Nam): `role`: `"Kỹ sư R&D & Thử nghiệm In 3D"`
     - `staff-p3-2` (Thảo Vy): `role`: `"Chuyên viên SKU & Chuỗi cung ứng"`
   - `decor`: bổ sung `"bảng nghiên cứu R&D"`, `"mô hình prototype"` (giữ nguyên layout 3D hiện tại).

2. **Cập nhật backend router `sokinl-house/server/dispatch.mjs`:**
   - Trong `DEPT_METADATA.p3`:
     ```js
     p3: { code: 'P3', name: 'Sản phẩm, R&D & Vận hành', color: '#F9A825' },
     ```
   - Trong `classifyDepartment`: bổ sung các từ khoá R&D vào `p3Keywords`:
     `'r&d', 'rnd', 'nghiên cứu', 'phát triển', 'thử nghiệm', 'prototype', 'repo', 'công nghệ mới', 'khảo sát công nghệ', 'lab'`

3. **Cập nhật `sokinl-house/server/chat.mjs`:**
   - Cập nhật prompt CEO AI mô tả P3:
     `- P3: Sản phẩm, R&D & Vận hành (nghiên cứu công nghệ mới, sản phẩm in 3D, giá vốn, mã SKU, file in, đơn hàng, giao nhận, QC, thử nghiệm).`

4. **Cập nhật `sokinl-house/server/workflow.mjs` & `sokinl-house/server/agents-state.mjs`:**
   - Trong `workflow.mjs` dept `p3`: `name: 'Sản phẩm, R&D & Vận hành'`.
   - Trong `agents-state.mjs` fallback array: P3 `dept_name`: `'Sản phẩm, R&D & Vận hành'`.

5. **Cập nhật frontend UI fallbacks (`sokinl-house/src/scene-v3/HudV3.jsx` & `TaskBoardV3.jsx`):**
   - `HudV3.jsx`: cập nhật `deptName: 'Sản phẩm & R&D'`, role Đức Long `Trưởng phòng R&D & Sản phẩm`, role Hoàng Nam `Kỹ sư R&D & In 3D`.
   - `TaskBoardV3.jsx`: cập nhật tên phòng P3 thành `Sản phẩm & R&D`.

6. **Cập nhật test `sokinl-house/scripts/test-v3-team.mjs` & tài liệu `sokinl-house/README-V3-TEAM.md`:**
   - Cập nhật assertion kiểm tra `dept_name` thành `'Sản phẩm, R&D & Vận hành'`.
   - Đảm bảo `node sokinl-house/scripts/test-v3-team.mjs` PASS 100%.

7. **Build lại frontend:**
   - Chạy `cd sokinl-house && npm run build` để cập nhật `dist/`.

## Acceptance (đo được)
- [ ] Tất cả lệnh `qc=` đều PASS.
- [ ] `node sokinl-house/scripts/test-v3-team.mjs` chạy thành công không có lỗi.
- [ ] `npm run build` hoàn tất không lỗi cú pháp.
- [ ] Trả về JSON đúng schema `.agents/result.schema.json`.
