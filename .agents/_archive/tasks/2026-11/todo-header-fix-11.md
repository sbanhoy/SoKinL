# Task: fix header tràn trên mobile 390px + thêm assert chống tái phát

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
approved_by=lead
resource=normal
depends_on=todo-export-deploy-10
subagents=no
approved_at=2026-11-02T17:45+07:00
write_scope=react-todo/src/**
write_scope=react-todo/scripts/**
write_scope=react-todo/screenshots/**
qc=cd react-todo && python3 scripts/verify_ui.py
qc=cd react-todo && python3 scripts/check_pwa.py
qc=cd react-todo && npm test --silent
qc=cd react-todo && npm run build
-->

## Lỗi

Viewport 390×844 (iPhone 12/13/14): header tràn. Đo thật bằng Playwright:

```
.masthead__actions x=164.2 w=211.8
.sync-chip         x=164.2 w=70.0
.export-btn        x=244.2 w=109.8
.icon-button       x=363.9 w=42.0   → mép phải 405.9 > 390 ⇒ nút đổi theme bị cắt mất
```

`document.scrollWidth` vẫn 390 nên `verify_ui.py` báo `mobile_no_h_overflow: true` → **check hiện tại không bắt được lỗi này**.

## Việc phải làm

1. `src/App.tsx`: bọc nhãn nút xuất trong `<span className="export-btn__label">Xuất JSON</span>` (giữ `aria-label` + `title`).
2. `src/styles.css`:
   - `@media (max-width: 430px)`: `.export-btn { width: 44px; min-width: 44px; padding: 0; }` và `.export-btn__label { display: none; }` (chỉ còn icon, vẫn 44×44 chạm được).
   - `@media (max-width: 430px)`: `.masthead { gap: 10px 12px; flex-wrap: wrap; }` và `.masthead__actions { margin-left: auto; }` — nếu vẫn không đủ chỗ thì xuống dòng, **không được cắt**.
   - Giữ nguyên mọi thứ khác (theme, hover trong `@media (hover: hover)`, safe-area).
3. `scripts/verify_ui.py`: thêm assert mobile (đặt cạnh check `mobile_no_h_overflow`, cùng context 390px):
   - mọi `.masthead button, .masthead .sync-chip` có `x >= 0` và `x + width <= 390 + 0.5`;
   - `.icon-button` visible và `width >= 44`? (`42` hiện tại là do CSS; chỉ cần trong viewport, đừng đổi cỡ icon) → assert chỉ điều kiện trong viewport.
   - in ra `mobile_header_fits: true` và tên control nào tràn nếu fail.
4. Chạy lại `python3 scripts/verify_ui.py` (cập nhật `screenshots/mobile.png`), `python3 scripts/check_pwa.py` (cập nhật `screenshots/pwa-390x844.png`), `npm test`, `npm run build`.

## Acceptance

- [ ] Ở 390px: không control nào của header tràn (`x + width <= 390`), nút theme bấm được.
- [ ] Assert mới nằm trong `scripts/verify_ui.py`, fail nếu tái phát (thử bằng cách tạm bỏ CSS sửa rồi chạy lại — ghi lại bằng chứng assert đỏ, sau đó khôi phục).
- [ ] 4 lệnh `qc=` pass, không sửa test cũ để pass.
- [ ] Chỉ ghi trong `react-todo/src`, `react-todo/scripts`, `react-todo/screenshots`.

## Báo cáo

Cập nhật cuối `docs/superpowers/plans/briefs/task-10-report.md` (mục "Fix sau QC"), commit `fix(web): keep header controls inside 390px viewport`.
Trả lời cuối: status, commit hash, số đo header sau khi sửa (x/width từng control), test summary.
