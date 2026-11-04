# Kết Quả Task F7-B0b: Render Mẫu Kit `app-teardown` Đạt QC-Kit

- **File giao chính:** `out/app-teardown/app-teardown.v4-render.mp4`
- **File phụ (project):** `kits/kit-samples-1103/app-teardown/out/proof-15s.mp4`
- **Poster:** `out/app-teardown/poster.jpg`
- **QA Snapshots:** `kits/kit-samples-1103/app-teardown/out/qa/` (6 ảnh kiểm định các cảnh 01-hero-macro, 02-exploded-separation, 02-exploded-hold, 03-hud-specs, 04-detail-cut, 05-outro-logo)
- **ffprobe stream:** `1080,1920,30/1` · Duration: `15.10s` · Video: `h264 bt709` · Audio: `aac stereo`
- **Bằng chứng 3D (grep):** `grep -c "translateZ\|perspective" = 3` (cắt lớp 3D thật dọc trục Z với `perspective: 2200` và `translateZ`)
- **QC Gate:** `node tools/kit-gate/qc-kit.mjs out/app-teardown/app-teardown.v4-render.mp4 --kit app-teardown` → **PASS** (9/9 checks)
  - `duration`: true (15.10s)
  - `aspect`: true (1080×1920, 9:16)
  - `fps`: true (30/1)
  - `sar`: true (1:1)
  - `audioTrack`: true (aac)
  - `loudness`: true (-14.5 LUFS, chuẩn -14 ± 2)
  - `truePeak`: true (-1.0 dBTP, chuẩn ≤ -1.0)
  - `noBlackFrames`: true (0 black frames)
  - `noFrozenFrames`: true (0 frozen frames)
- **Cổng Theme Gate (`theme-gate.mjs`):** `app-teardown` đạt đủ G0, G1, G2, G3 (`G3 ready`).
- **Nợ tồn đọng:** Không có.
