# Task: Lớp phủ comic vòng 2 — ô nổ không đè dải đỏ, tiêu đề dài không bị che, tiêu đề panel đọc rõ

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026)
approved_at=2026-11-14T17:40+07:00
resource=light
subagents=no
write_scope=sokinl-core/engines/motion/overlays/comic/**
write_scope=sokinl-core/engines/motion/overlays/OVERLAYS.md
write_scope=.agents/runs/c17-comic2/**
qc=node tools/studio-ci/checks/check-comic2.mjs
qc=node tools/studio-ci/checks/check-overlays3.mjs
-->

## Lỗi (Claude thấy trên video THẬT "làm video về hesman" engine v2, 14/11 16:36 + vòng 3 của DSH)
1. `.cover-burst` (`top:44px`) đè dải đỏ `.cover-strip` ("SOKINL STUDIO COMICS · SỐ 01") — DSH đo [586,372–890,552] đè dải [85,327–931,421].
2. Tiêu đề thật dài 3 dòng "HESMAN: 160 TẬP, MỘT HỌA SĨ" → dòng 3 bị `.cover-sub` (đang neo `bottom:190px`, scenes.css:17) che mất. Mẫu cũ "9 KHO NHẠC" chỉ 1 dòng nên vòng trước không lộ.
3. Tiêu đề panel chữ vàng trên nền sunburst cam/vàng (ví dụ "HỌA SĨ NGUYỄN HÙNG LÂN") gần như chìm vào nền.
Mẫu đo: mẫu comic trong `SAMPLES.json` + **`kits/sample-comic-hesman`** (bản sao project thật, tiêu đề dài — CHỈ ĐỌC).

## Việc phải làm (chỉ `overlays/comic/**`)
1. Ô nổ/logo nằm GỌN dưới dải đỏ, không đè chữ dải, không che tiêu đề (cân lại vị trí/cỡ).
2. Cover xếp theo dòng chảy: tiêu đề (tự co cỡ chữ khi dài: 1 dòng to, 3 dòng nhỏ lại vừa khung) rồi tới `.cover-sub` ngay dưới, không chồng nhau với tiêu đề 1–3 dòng; mọi thứ nằm trong panel.
3. Tiêu đề panel đọc rõ trên mọi nền của style: viền/bóng tối đủ dày hoặc nền chữ (theo phong cách truyện tranh, không làm xấu); không đổi màu thương hiệu.
4. `roles.json` comic phải có: `logo` ⊇ `.cover-burst`, `hud` ⊇ `.cover-strip`, `content` ⊇ `.cover-sub`, `title` ⊇ `.cover-title .w` (giữ các selector cũ).
5. Tự soi sau mỗi lần sửa: `tools/core/overlay-compare.sh comic` + `tools/llm/look.mjs` trên TỪNG khung 720 px (cả mẫu `kits/sample-comic-hesman`). Tối đa 4 vòng. Cập nhật `OVERLAYS.md`.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa lớp phủ tech/option-compare, `overlay-geometry.mjs`, template kit, project mẫu, `sokinl-ai/**`. Không render video đầy đủ, không restart. Gọi LLM thật ≤ 70 lần. Ghi file từng phần nhỏ.

## Acceptance
- [ ] 2 lệnh `qc=` pass. Claude vẫn tự soi ảnh cuối + render thật.
