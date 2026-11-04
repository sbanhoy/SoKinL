# Task: F7-B0b — render lại mẫu kit `app-teardown` đạt qc-kit (pass)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:25+07:00
write_scope=out/app-teardown/**
write_scope=kits/kit-samples-1103/app-teardown/**
qc=node tools/kit-gate/qc-kit.mjs out/app-teardown/app-teardown.v4-render.mp4 --kit app-teardown
-->

## Mục tiêu

Kit `app-teardown` (Bung máy) nợ G3: file cũ `out/app-teardown/app-teardown.v1-orig.mp4` fail loudness −18,8 LUFS, true peak dương, có đoạn đen 0,33s và đứng hình 2,1s ở cuối.
Render lại mẫu **12–15s, 1080×1920 @30fps**, cắt lớp 3D thật (không phải ảnh phẳng), âm thanh chuẩn, `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-app-teardown/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-app-teardown-9x16` (`scripts/new-project.mjs`, `scripts/render-and-verify.mjs`, `scripts/cutout-packshot.mjs`)
- File cũ tham chiếu look (đừng sửa, đừng xoá): `out/app-teardown/app-teardown.v1-orig.mp4`

## Nội dung mẫu (không bịa số)

Chủ đề: bung 1 thiết bị dạng packshot có sẵn trong `public/` của engine (hoặc ảnh packshot CC0 cùng loại).
Bắt buộc: ≥ 3 lớp tách bằng `translateZ`/`perspective`, camera quét nhẹ, mỗi lớp có nhãn spec do chính em khai (không bịa thông số kỹ thuật của thiết bị thật — nếu không có nguồn thì nhãn chỉ ghi tên linh kiện, không ghi số).

## Việc phải làm

1. Tạo project `kits/kit-samples-1103/app-teardown` bằng `new-project.mjs` (đọc `--help`).
2. Dựng cảnh 3 lớp 3D + explode/ráp, nhịp khớp beat; **không** dùng `useFrame()` nếu render bằng Remotion.
3. Không để cảnh tĩnh ≥ 2s ở cuối; kết bằng chuyển động hoặc outro ngắn có nhịp.
4. Mix nhạc CC0 về −14 LUFS, true peak ≤ −1.
5. Render bằng `render-and-verify.mjs` (không `--skip-check`), xuất `out/app-teardown/app-teardown.v4-render.mp4`.
6. `node tools/kit-gate/qc-kit.mjs out/app-teardown/app-teardown.v4-render.mp4 --kit app-teardown` → PASS.

## Acceptance (đo được)

- [ ] File giao đúng tên, 1080×1920, 30/1 fps, 12–15s, có audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9 check (đặc biệt: `noBlackFrames`, `noFrozenFrames`, `loudness`, `truePeak`).
- [ ] `grep -c "translateZ\|perspective"` trong cảnh > 0 (cắt lớp 3D thật, có thể chứng minh).
- [ ] Không ghi ngoài `write_scope`, không sửa engine.

## Dừng khi

- 2 vòng vẫn fail `noFrozenFrames`/loudness → dừng, ghi số đo, không hạ ngưỡng.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, bằng chứng 3D (grep), việc còn nợ.
