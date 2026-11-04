# Task: F7-B5b — video mẫu kit `big-canvas` (G3)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=75
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:44+07:00
write_scope=out/big-canvas/**
write_scope=kits/kit-samples-1103/big-canvas/**
qc=node tools/kit-gate/qc-kit.mjs out/big-canvas/big-canvas.v1-sample.mp4 --kit big-canvas
-->

## Mục tiêu

Kit `big-canvas` (Bản đồ tư duy lớn) nợ G3. Làm **video mẫu 40–45s, 1080×1920 @30fps**: bản đồ 4 nhánh mở dần, camera pan/zoom, `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-big-canvas/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16` (`scripts/new-project.mjs`, `scripts/render-and-verify.mjs`)
- Research: `sokinl-ai/docs/research/KIT-big-canvas-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"4 nhánh của 1 video ngắn"**: Ý tưởng → Kịch bản → Dựng → QC.
Mỗi nhánh 2–3 nút con, tổng 10–12 nút; chữ ngắn ≤ 4 từ/nút. Không thêm số liệu thị trường.

## Việc phải làm

1. `kits/kit-samples-1103/big-canvas/` — tạo bằng `new-project.mjs` (đọc `--help`).
2. Dựng 4 nhánh, mở dần theo nhịp; camera pan/zoom mượt, không giật.
3. Nhạc CC0 có sẵn; mix −14 LUFS, TP ≤ −1.
4. Render `render-and-verify.mjs` (không `--skip-check`) → `out/big-canvas/big-canvas.v1-sample.mp4`.
5. `node tools/kit-gate/qc-kit.mjs out/big-canvas/big-canvas.v1-sample.mp4 --kit big-canvas` → PASS.
   (Nếu có cảnh giữ tĩnh ≥ 2s vì "chờ đọc": thêm chuyển động camera nhẹ, **không** sửa qc-kit.)

## Acceptance (đo được)

- [ ] File giao 1080×1920, 30/1, 40–45s, có audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9 (đặc biệt `noFrozenFrames`).
- [ ] Đủ 4 nhánh, 10–12 nút, không nút nào tràn safe-zone.
- [ ] Không ghi ngoài `write_scope`.

## Dừng khi

- Engine không render được 40s trong 2 vòng (timeout) → giảm còn 25–30s và ghi rõ trong `RESULT.md`; vẫn phải đạt qc.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, ảnh contact sheet 3 mốc.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
