# Task: F7-B3a — video mẫu kit `option-compare` (G3)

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
approved_at=2026-11-03T17:40+07:00
write_scope=out/option-compare/**
write_scope=kits/kit-samples-1103/option-compare/**
qc=node tools/kit-gate/qc-kit.mjs out/option-compare/option-compare.v1-sample.mp4 --kit option-compare
-->

## Mục tiêu

Kit `option-compare` (So sánh lựa chọn) nợ G3. Làm **video mẫu 20–30s, 1080×1920 @30fps**, 2 bên đối chiếu rồi chốt 1 lựa chọn, `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-option-compare/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-option-compare-basic-9x16` (ưu tiên bản basic cho mẫu; `scripts/new-project.mjs`, `scripts/render-and-verify.mjs`)
- Research: `sokinl-ai/docs/research/KIT-option-compare-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"Tự edit trên điện thoại vs thuê editor: chọn cái nào?"** — so sánh định tính: thời gian, tiền, độ đều, khả năng sửa.
Cấm: giá cụ thể, "tiết kiệm X%", số liệu khảo sát không nguồn. Kết bài phải chốt 1 lựa chọn theo tiêu chí rõ.

## Việc phải làm

1. `kits/kit-samples-1103/option-compare/` — tạo bằng `new-project.mjs` (đọc `--help`).
2. 4–5 cảnh: hook 2 bên → 3 tiêu chí đối chiếu → verdict 1 bên.
3. Nhạc CC0 có sẵn; mix −14 LUFS, true peak ≤ −1.
4. Render `render-and-verify.mjs` (không `--skip-check`) → `out/option-compare/option-compare.v1-sample.mp4`.
5. `node tools/kit-gate/qc-kit.mjs out/option-compare/option-compare.v1-sample.mp4 --kit option-compare` → PASS.

## Acceptance (đo được)

- [ ] File giao 1080×1920, 30/1, 20–30s, có audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9.
- [ ] Có ≥ 3 tiêu chí so sánh và 1 kết luận rõ; không có số liệu không nguồn.
- [ ] Không ghi ngoài `write_scope`.

## Dừng khi

- Engine basic không dựng được 2 cột (lỗi template) sau 2 vòng → dừng, ghi lỗi cụ thể.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, 3 tiêu chí đã dùng.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
