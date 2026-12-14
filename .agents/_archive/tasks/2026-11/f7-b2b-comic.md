# Task: F7-B2b — video mẫu kit `comic` (G3)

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
approved_at=2026-11-03T17:35+07:00
write_scope=out/comic/**
write_scope=kits/kit-samples-1103/comic/**
qc=node tools/kit-gate/qc-kit.mjs out/comic/comic.v1-sample.mp4 --kit comic
-->

## Mục tiêu

Kit `comic` (Truyện tranh ra mắt / Comic hype) nợ G3. Làm **video mẫu 15–25s, 1080×1920 @30fps** dạng truyện 3 panel, rồi `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-comic-hype/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-comic-hype-9x16` (`scripts/new-project.mjs`, `scripts/render-and-verify.mjs`)
- Research + claim bị cấm: `sokinl-ai/docs/research/KIT-comic-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"Ra mắt tính năng Auto-edit"** của studio, kể bằng 3 panel: (1) cảnh dựng tay mệt, (2) bấm Auto-edit, (3) bản cắt gọn.
Không bịa số người dùng, không bịa "nhanh gấp X lần" khi chưa đo. Panel vẽ bằng asset có sẵn hoặc sinh bằng script của engine; nếu là ảnh AI thì giữ disclosure.

## Việc phải làm

1. `kits/kit-samples-1103/comic/` — tạo bằng `new-project.mjs` (đọc `--help`).
2. 3 panel, mỗi panel 1 câu thoại ngắn ≤ 8 từ, chữ to đọc được trên mobile.
3. SFX + nhạc CC0 có sẵn; mix −14 LUFS, true peak ≤ −1.
4. Render `render-and-verify.mjs` (không `--skip-check`) → `out/comic/comic.v1-sample.mp4`.
5. `node tools/kit-gate/qc-kit.mjs out/comic/comic.v1-sample.mp4 --kit comic` → PASS.

## Acceptance (đo được)

- [ ] File giao 1080×1920, 30/1, 15–25s, có audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9.
- [ ] Đúng 3 panel, chữ không tràn safe-zone (không đè 300px trên / 300px dưới).
- [ ] Không ghi ngoài `write_scope`.

## Dừng khi

- Không dựng được 3 panel khác nhau (thiếu asset hoặc engine lỗi) sau 2 vòng → dừng, ghi lý do.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, nguồn asset từng panel.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
