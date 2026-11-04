# Task: Sửa thẻ CTA góp ý kiểu mới thành 1 hàng gọn (lỗi thừa `flex-direction:column`)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=15
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T14:32+07:00
write_scope=sokinl-ai/web/**
qc=grep -q '.vsoon-cta{grid-column:1/-1;display:flex;flex-direction:row' sokinl-ai/web/studio-3d-live.html
-->

## Lỗi (thấy trên ảnh chụp thật 1440×900, trang 3)
Thẻ CTA `#vsoonCta` (`.vsoon.vsoon-cta`) đang xếp **dọc**: icon 💡 một hàng, chữ một hàng, cao ~110px, trông rỗng. Nguyên nhân: `.vsoon` đặt `flex-direction:column`, rule `.vsoon-cta` đặt lại `display:flex` nhưng **không** đặt `flex-direction:row` → vẫn kế thừa column.

## Việc phải làm (chỉ CSS trong `sokinl-ai/web/studio-3d-live.html`, không đụng file khác)
1. Trong `.vsoon-cta` thêm `flex-direction:row` (và giữ `align-items:center`), thêm `gap:10px`, padding dọc 12px để thẻ cao **≤ 64px** ở desktop ≥1100px.
2. `.vsoon-cta-txt` cho phép xuống tối đa 2 dòng trên hẹp: `flex:1;min-width:0`; ở `max-width:600px` giảm `font-size:13px`, padding `10px 12px` để không cao quá 96px.
3. Icon không co: `.vsoon-cta-icon{flex:none}` (đã có `font-size:18px`).
4. Không đổi chữ, không đổi hành vi (bấm vẫn focus `#say`; `role=button tabindex=0`), không đổi các rule khác.

## Acceptance
- [ ] `grep` thấy `.vsoon-cta` có `flex-direction:row`.
- [ ] `node tools/e2e-kit9-carousel-1030.mjs` → ALL PASS (không được vỡ 28 check).
- [ ] `node tools/e2e-guide-1029.mjs` → ALL PASS; `bash tools/qc-ux-home-1029.sh` → QC PASS.
- [ ] Chỉ `sokinl-ai/web/studio-3d-live.html` bị sửa.
- [ ] Đo trên Chrome 1440×900: `document.querySelector('.vsoon-cta').getBoundingClientRect().height <= 64`.

## Báo cáo
- File đã sửa + số đo chiều cao CTA + QC; ≤15 dòng trong `RESULT.md`.
