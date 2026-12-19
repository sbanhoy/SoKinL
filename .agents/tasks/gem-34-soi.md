# Task: gem-34-soi — Soi trình duyệt bản tĩnh studio-next.html cho PHIEU-GEM-34

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=gem
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T12:30+07:00
map_note=khong-doi: chỉ chụp ảnh soi bản tĩnh studio-next.html cho PHIEU-GEM-34
muc_tieu_cha=M-NEN
write_scope=tmp/eyes/**
qc=test -f tmp/eyes/gem34-desk.png
qc=test -f tmp/eyes/gem34-mob.png
-->

## Mục tiêu
Chụp ảnh trình duyệt bản tĩnh `sokinl-ai/web/studio-next.html` (không đụng cổng 4317) ở màn hình desktop và điện thoại 390px để kiểm tra dòng chân trang và tràn ngang cho `PHIEU-GEM-34`.

## Việc phải làm
1. `node tools/browse.mjs "file://$PWD/sokinl-ai/web/studio-next.html" tmp/eyes/gem34-desk.png --full --js "({overflow:document.documentElement.scrollWidth>window.innerWidth,footer:document.querySelector('footer')?.innerText})"`
2. `node tools/browse.mjs "file://$PWD/sokinl-ai/web/studio-next.html" tmp/eyes/gem34-mob.png --w 390 --h 844 --full --js "({overflow:document.documentElement.scrollWidth>window.innerWidth,footer:document.querySelector('footer')?.innerText})"`

Không sửa code nguồn trong phiếu DSH này.

## Acceptance (đo được)
- [ ] `tmp/eyes/gem34-desk.png` và `tmp/eyes/gem34-mob.png` tồn tại.
- [ ] `overflow` là `false` ở cả hai kích thước, `footer` hiển thị đủ chữ.

## Lệch spec
- không
