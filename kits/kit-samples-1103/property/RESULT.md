# Kết Quả Task F7-B1b: Render Mẫu Kit `property` Đạt QC-Kit (G3)

- **File giao chính:** `out/property/property.v1-sample.mp4`
- **File phụ:** `out/property/property.mp4`
- **Poster:** `out/property/poster.jpg`
- **Project config:** `kits/kit-samples-1103/property/project.json`
- **ffprobe stream:** `720,1280,30/1` · Duration: `25.00s` · Video: `h264 yuv420p` · Audio: `aac stereo 48kHz` · Size: `8.78 MB`
- **Nguồn km/phút:** Tuyến Metro 2A (Cát Linh - Yên Nghĩa), 12 ga, 12,3 km, 23 phút; toạ độ corridor 630 điểm và ga đo kiểm bằng OSRM ngày 01/11/2026.
- **QC Gate:** `node tools/kit-gate/qc-kit.mjs out/property/property.v1-sample.mp4 --kit property` → **PASS** (9/9 checks)
  - `duration`: true (25.00s, chuẩn 20–30s)
  - `aspect`: true (720×1280, 9:16)
  - `fps`: true (30/1)
  - `sar`: true (1:1)
  - `audioTrack`: true (aac)
  - `loudness`: true (-14.5 LUFS, chuẩn -14 ± 2)
  - `truePeak`: true (-2.4 dBTP, chuẩn ≤ -1.0)
  - `noBlackFrames`: true (0 black frames)
  - `noFrozenFrames`: true (0 frozen frames, hook 1.8s < 2.0s)
- **Cổng Theme Gate (`theme-gate.mjs`):** Kit `property` đạt đủ G0, G1, G2, G3 (`G3 ready`).
- **Nợ tồn đọng:** Không có.
