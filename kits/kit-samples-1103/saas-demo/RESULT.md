# Kết Quả Task F7-B0a: Render Mẫu Kit `saas-demo` Đạt QC-Kit

- **File giao chính:** `out/saas-demo/saas-demo.v4-render.mp4`
- **File phụ (project):** `kits/kit-samples-1103/saas-demo/out/proof-9x16.mp4` & `proof-16x9.mp4`
- **Poster:** `out/saas-demo/poster.jpg`
- **QA Snapshots:** `kits/kit-samples-1103/saas-demo/out/qa/` (10 ảnh kiểm định 5 cảnh cho 9:16 và 16:9)
- **ffprobe stream:** `1080,1920,30/1` · Duration: `12.05s` · Video: `h264 bt709` · Audio: `aac stereo`
- **QC Gate:** `node tools/kit-gate/qc-kit.mjs out/saas-demo/saas-demo.v4-render.mp4 --kit saas-demo` → **PASS** (9/9 checks)
  - `duration`: true (12.05s)
  - `aspect`: true (1080×1920, 9:16)
  - `fps`: true (30/1)
  - `sar`: true (1:1)
  - `audioTrack`: true (aac)
  - `loudness`: true (-14.8 LUFS, chuẩn -14 ± 2)
  - `truePeak`: true (-1.3 dBTP, chuẩn ≤ -1.0)
  - `noBlackFrames`: true (0 black frames)
  - `noFrozenFrames`: true (0 frozen frames)
- **Cổng Theme Gate (`theme-gate.mjs`):** `saas-demo` đạt đủ G0, G1, G2, G3 (`G3 ready`).
- **Nợ tồn đọng:** Không có.
