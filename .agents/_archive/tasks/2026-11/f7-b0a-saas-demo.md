# Task: F7-B0a — render lại mẫu kit `saas-demo` đạt qc-kit (pass)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=normal
approved_by=lead
# render = độc quyền 1/lúc toàn máy
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:25+07:00
write_scope=out/saas-demo/**
write_scope=kits/kit-samples-1103/saas-demo/**
qc=node tools/kit-gate/qc-kit.mjs out/saas-demo/saas-demo.v4-render.mp4 --kit saas-demo
-->

## Mục tiêu

Kit `saas-demo` (Chạy thử phần mềm) đang nợ G3 vì file cũ `out/saas-demo/saas-demo.v1-orig.mp4` chỉ đạt −17,0 LUFS (chuẩn −14 ± 2).
Render lại một mẫu ngắn **12–15s, 1080×1920 @30fps**, đúng look kit, âm thanh chuẩn, rồi sinh `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-saas-demo/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-saas-demo-9x16` (Remotion template + `scripts/new-project.mjs`, `scripts/render-and-verify.mjs`)
- File cũ để tham chiếu look (đừng sửa, đừng xoá): `out/saas-demo/saas-demo.v1-orig.mp4`

## Nội dung mẫu (không bịa số)

Chủ đề: "Chạy thử 3 bước chọn look trong studio SoKinL" — quay màn hình/mock UI do chính em dựng trong `public/` của project.
Ưu tiên: 3 cảnh, mỗi cảnh 1 thao tác (chọn kit → chọn look → xuất bản), chữ overlay ngắn tiếng Việt có dấu.
Không dùng số liệu người dùng/doanh thu/tăng trưởng. Không nêu tên khách hàng thật.

## Việc phải làm

1. Tạo project: `kits/kit-samples-1103/saas-demo` bằng `node "$ENG/scripts/new-project.mjs"` (đọc `--help` trước).
2. Dựng mock UI + 3 cảnh đúng playbook; caption 2–5 từ/cụm, không che UI chính.
3. Nhạc: dùng tài nguyên CC0 có sẵn trong kit; mix về **−14 LUFS** (engine `render-and-verify` đã ép, kiểm lại).
4. Render: `node scripts/render-and-verify.mjs --out=...` (không dùng `--skip-check`, không tắt gate A/B/C).
5. Xuất bản giao: `out/saas-demo/saas-demo.v4-render.mp4`.
6. Sinh QC: `node tools/kit-gate/qc-kit.mjs out/saas-demo/saas-demo.v4-render.mp4 --kit saas-demo` → phải PASS.

## Acceptance (đo được)

- [ ] `out/saas-demo/saas-demo.v4-render.mp4` tồn tại, 1080×1920, 30/1 fps, 12–15s, có audio.
- [ ] `node tools/kit-gate/qc-kit.mjs ... --kit saas-demo` exit 0, `qc.json` có `verdict: "pass"` (9/9 check).
- [ ] Không có đoạn đen ≥ 0,1s, không đứng hình ≥ 2s, LUFS trong −16…−12, true peak ≤ −1 dBTP.
- [ ] Không tạo/xoá file ngoài `write_scope`; không sửa engine trong `~/.claude/skills/**`.

## Dừng khi

- 2 vòng vẫn fail loudness hoặc freeze → dừng, ghi `RESULT.md` số đo thật, không hạ ngưỡng qc, không sửa `tools/kit-gate/**`.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, kết quả `qc-kit`, ảnh poster nếu có, việc còn nợ.
