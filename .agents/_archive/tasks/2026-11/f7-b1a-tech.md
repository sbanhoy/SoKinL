# Task: F7-B1a — video mẫu kit `tech` (G3)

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
approved_at=2026-11-03T17:26+07:00
write_scope=out/tech/**
write_scope=kits/kit-samples-1103/tech/**
qc=node tools/kit-gate/qc-kit.mjs out/tech/tech.v1-sample.mp4 --kit tech
-->

## Mục tiêu

Kit `tech` (Tech brief) nợ G3. Làm **video mẫu 20–30s, 1080×1920 @30fps**, look `night-teal`, đúng playbook tech-brief, rồi `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-tech-brief/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-tech-brief-9x16` (`scripts/new-project.mjs`, `scripts/render-and-verify.mjs`)
- Research + nguồn bắt buộc: `sokinl-ai/docs/research/KIT-tech-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"Vì sao SSD NVMe nhanh hơn SSD SATA"**. Mọi con số phải lấy từ file research ở trên (hoặc nguồn URL trong đó), ghi rõ nguồn trong `facts.md`. Không có nguồn thì không dùng số.

## Việc phải làm

1. `kits/kit-samples-1103/tech/` — tạo bằng `new-project.mjs` (đọc `--help` trước, chọn style `night-teal`).
2. Viết `facts.md` trước (claim | nguồn URL | ngày đọc), rồi `script.json` → `storyboard.json` → `cues.json`.
3. Voice VieNeu theo profile `tech-brief`; align mỗi cảnh ≥ 85%.
4. Nhạc/sfx CC0 có sẵn trong kit; mix −14 LUFS, true peak ≤ −1.
5. Render `render-and-verify.mjs` (không `--skip-check`), xuất `out/tech/tech.v1-sample.mp4`.
6. `node tools/kit-gate/qc-kit.mjs out/tech/tech.v1-sample.mp4 --kit tech` → PASS.

## Acceptance (đo được)

- [ ] `out/tech/tech.v1-sample.mp4` tồn tại, 1080×1920, 30/1, 20–30s, có audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9 (đen 0 sự kiện, freeze 0 sự kiện ≥2s, LUFS −16…−12, TP ≤ −1).
- [ ] `facts.md` có ≥ 3 dòng claim-số-nguồn URL; mỗi số trên hình khớp `facts.md`.
- [ ] Không ghi ngoài `write_scope`; không sửa engine/kit.

## Dừng khi

- Không có nguồn cho một con số → bỏ con số đó, không bịa.
- 2 vòng vẫn fail qc → dừng, ghi số đo thật.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, danh sách nguồn đã dùng.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
