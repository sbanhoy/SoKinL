# Task: F7-REDO — explainer bản v2 (bỏ grain, sửa nhịp cảnh)

<!-- meta
mode=accept-edits
effort=
model=
timeout_min=75
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=out/explainer/**
write_scope=kits/kit-samples-1103/explainer/**
qc=node tools/kit-gate/qc-kit.mjs out/explainer/explainer.v2-redo.mp4 --kit explainer
-->

## Vì sao có task này

Anh Long xem `out/explainer/explainer.v1-sample.mp4` (88,6s, QC pass) và kết luận **chất lượng không bằng bản cũ**,
chấp nhận skip nhưng phải sửa lại sau. Ghi chú đầy đủ: `docs/F7-QUALITY-DEBT.md`.

Bản v1 qua được `noFrozenFrames` nhờ **hack ffmpeg**: `zoompan` push-in 6% + `noise=alls=2` + loudnorm.
Đó là thứ làm hình mềm và có hạt — lần này phải bỏ, sửa ở nguồn.

## Việc phải làm

1. **Bỏ hậu kỳ hack.** Không dùng `zoompan`/`noise` để qua `noFrozenFrames`.
2. **Sửa nhịp cảnh ở nguồn:** bản v1 có 9 sự kiện đứng hình ≥2s. Rút ngắn cảnh tĩnh hoặc thêm chuyển động nội dung
   (reveal từng dòng, underline, mascot pose đổi) trong composition trước khi render.
   Chạy lại `python ~/.claude/skills/explainer-ai-for-business-music/scripts/sync-narration.py --project .` sau khi sửa.
3. `npx --yes hyperframes@0.8.75 check` phải **0 error** (bản v1 đã vá `explainer-layout.js` để không chết
   `Cannot set properties of null (setting 'media')` — giữ bản vá đó).
4. Render `npx --yes hyperframes@0.8.75 render --quality high --output out/explainer.v2-redo.mp4`
   bằng **background job của DSH** (không `nohup` trần).
5. Chỉ chuẩn hoá loudness bằng `loudnorm` nếu lệch quá ±2 LU so với −14. `qc-kit` phải pass **khi không có grain**.

## Acceptance

- [ ] `out/explainer/explainer.v2-redo.mp4`: 1080×1920, 30/1, 60–90s, có audio; `qc-kit` pass 9/9 **không nhờ grain**.
- [ ] `ffmpeg -vf freezedetect=n=-60dB:d=2` trên file giao: 0 sự kiện (chứng minh đứng hình đã hết ở nguồn).
- [ ] `hyperframes check`: 0 error.
- [ ] Bản v1 vẫn còn; `RESULT.md` nêu rõ đã sửa cảnh nào và vì sao hết đứng hình.

## Dừng khi

- Sau 2 vòng sửa nhịp cảnh vẫn còn sự kiện đứng ≥2s → ghi rõ cảnh nào + mốc thời gian, báo `blocked`.
