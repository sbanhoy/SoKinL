# Task: F7-B4b — video mẫu kit `profile-intro` (G3, 16:9)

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
write_scope=out/profile-intro/**
write_scope=kits/kit-samples-1103/profile-intro/**
qc=node tools/kit-gate/qc-kit.mjs out/profile-intro/profile-intro.v1-sample.mp4 --kit profile-intro --aspect 16:9
-->

## Mục tiêu

Kit `profile-intro` (Giới thiệu hồ sơ) nợ G3. Làm **video mẫu 15–25s, 1920×1080 @30fps (16:9)**, đúng playbook profile-intro, `qc.json` pass với `--aspect 16:9`.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-profile-intro/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-profile-intro-16x9` (`scripts/new-project.mjs`, `scripts/build-profile.mjs`, `scripts/render-and-verify.mjs`)
- Research: `sokinl-ai/docs/research/KIT-profile-intro-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"Hồ sơ SoKinL AI Studio"** — 3 slide: làm gì (video ngắn bằng code), quy trình (brief → render → QC), liên hệ.
Không bịa số dự án khách, không bịa giải thưởng. Số kit (16) phải khớp `sokinl-ai/app/kits.mjs`.

## Việc phải làm

1. `kits/kit-samples-1103/profile-intro/` — tạo bằng `new-project.mjs`, chọn aspect 16:9 (đọc `--help`).
2. 3 slide, chữ lớn, an toàn với màn hình ngang; nhạc CC0 có sẵn, mix −14 LUFS, TP ≤ −1.
3. Render `render-and-verify.mjs` (không `--skip-check`) → `out/profile-intro/profile-intro.v1-sample.mp4`.
4. `node tools/kit-gate/qc-kit.mjs out/profile-intro/profile-intro.v1-sample.mp4 --kit profile-intro --aspect 16:9` → PASS.
   (`qc-kit` mặc định kiểm 9:16; với kit này **bắt buộc** truyền `--aspect 16:9`, nếu không sẽ fail oan.)

## Acceptance (đo được)

- [ ] File giao 1920×1080, 30/1, 15–25s, có audio.
- [ ] `qc-kit ... --aspect 16:9` exit 0, `verdict: "pass"`, 9/9.
- [ ] Số kit nêu trong video khớp `sokinl-ai/app/kits.mjs` (16).
- [ ] Không ghi ngoài `write_scope`.

## Dừng khi

- Engine chỉ xuất 9:16 không đổi được → dừng, ghi lỗi (không tự crop bằng ffmpeg để lách).

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit --aspect 16:9` kết quả, 3 slide đã dựng.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
