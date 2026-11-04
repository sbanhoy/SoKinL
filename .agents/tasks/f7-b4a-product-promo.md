# Task: F7-B4a — video mẫu kit `product-promo` (G3)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=90
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:42+07:00
write_scope=out/product-promo/**
write_scope=kits/kit-samples-1103/product-promo/**
qc=node tools/kit-gate/qc-kit.mjs out/product-promo/product-promo.v1-sample.mp4 --kit product-promo
-->

## Mục tiêu

Kit `product-promo` (Quảng cáo shop) nợ G3. Làm **video mẫu 15–25s, 1080×1920 @30fps**, đúng playbook product-promo, `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-product-promo/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-product-promo-9x16` (`scripts/new-project.mjs`, `scripts/build-promo.mjs`, `scripts/extract-products.mjs`, `scripts/render-and-verify.mjs`)
- Research: `sokinl-ai/docs/research/KIT-product-promo-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"Starter kit video 9:16 của SoKinL"** (sản phẩm của chính mình: 16 kiểu video dựng sẵn, xuất 1080×1920).
Ảnh/mock: dựng mock UI của studio trong `public/` (không cần ảnh sản phẩm thật). Nếu dùng ảnh AI thì phải có disclosure.
Cấm: giá, "giảm X%", đánh giá khách hàng, số người dùng.

## Việc phải làm

1. `kits/kit-samples-1103/product-promo/` — tạo bằng `new-project.mjs` (đọc `--help`).
2. 3 cảnh: hook pain → 3 lợi ích (nêu tính năng có thật trong `sokinl-ai/app/kits.mjs`) → CTA nhẹ (không hứa hẹn).
3. Nhạc CC0 có sẵn; mix −14 LUFS, true peak ≤ −1.
4. Render `render-and-verify.mjs` (không `--skip-check`) → `out/product-promo/product-promo.v1-sample.mp4`.
5. `node tools/kit-gate/qc-kit.mjs out/product-promo/product-promo.v1-sample.mp4 --kit product-promo` → PASS.

## Acceptance (đo được)

- [ ] File giao 1080×1920, 30/1, 15–25s, có audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9.
- [ ] 3 lợi ích nêu trong video đều có thật trong `sokinl-ai/app/kits.mjs` (ghi tên kit tương ứng vào `RESULT.md`).
- [ ] Không ghi ngoài `write_scope`.

## Dừng khi

- Không có asset/mock dùng được sau 2 vòng → dừng, ghi lý do.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, 3 lợi ích + kit tương ứng.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
