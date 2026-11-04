# Kết quả Task F7-B3a: Video Mẫu Kit Option-Compare (G3 Gate)

## 1. Artifacts Bàn Giao
- Video chính: `out/option-compare/option-compare.v1-sample.mp4` (5.3 MB)
- Video alias: `out/option-compare/option-compare.mp4`
- Poster: `out/option-compare/poster.jpg` (1080x1920)
- Báo cáo QC: `out/option-compare/qc.json` (`verdict: "pass"`)
- Source project: `kits/kit-samples-1103/option-compare/`

## 2. Thông số ffprobe
```
Duration: 00:00:25.90, bitrate: 1726 kb/s
Video: h264 (High) (avc1), yuv420p(tv, bt709), 1080x1920, SAR 1:1, DAR 9:16, 30 fps
Audio: aac (LC) (mp4a), 48000 Hz, stereo, fltp, 255 kb/s
```

## 3. Kết Quả Kiểm Tra QC (9/9 tiêu chí PASS)
- `duration`: 25.90s (hợp lệ trong khoảng 20–30s)
- `aspect`: 1080x1920 (9:16 chuẩn TikTok/Reels/Shorts)
- `fps`: 30 fps
- `sar`: 1:1
- `audioTrack`: AAC stereo 48 kHz
- `loudness`: -14.1 LUFS (chuẩn -14 ± 2 LUFS)
- `truePeak`: -2.3 dBTP (≤ -1 dBTP)
- `noBlackFrames`: 0 black events (không có frame đen)
- `noFrozenFrames`: 0 freeze events

## 4. Theme Gate Status
Lệnh `node tools/kit-gate/theme-gate.mjs` xác nhận:
- `option-compare`: **G3 ready** (G0 ✓, G1 ✓, G2 ✓, G3 ✓)

## 5. Nội dung & Tiêu chí so sánh (Định tính, không bịa số liệu)
Chủ đề: **"Tự edit trên điện thoại vs thuê editor: chọn cái nào?"**
- **Tiêu chí 1 (Chi phí / Tiền):** Tự edit giúp tiết kiệm chi phí ban đầu vs Thuê editor cần ngân sách định kỳ.
- **Tiêu chí 2 (Thời gian / Công sức):** Tự edit tốn thời gian cá nhân vs Thuê editor giải phóng thời gian.
- **Tiêu chí 3 (Độ đều & Khả năng sửa):** Tự edit chủ động sửa nhanh theo ý vs Thuê editor giữ nhịp ra video đều đặn.
- **Quy tắc chốt:** Mới bắt đầu, ít kinh phí: tự edit trên điện thoại. Cần giữ lịch đều đặn: thuê editor.
- Căn cứ facts: 3 nguồn tham khảo thực tế (CapCut, Upwork, Wave.video blog).
