# 10s proof — Style 03B (Broadcast Paper)

Mục tiêu: duyệt **nhịp + motion + typography** của style 03B trước khi dựng 2 video thật (Face-off 5G vs 6G + Myth vs Fact). Đây **không phải bản publish**.

## Xem gì
- Video: [`out/proof-10s-9x16.mp4`](out/proof-10s-9x16.mp4) — 10.0s, 1080×1920, 30fps, có bed CC0 (placeholder), **không voice**.
- Poster: [`out/poster.jpg`](out/poster.jpg) · Contact sheet: [`out/contact-sheet.jpg`](out/contact-sheet.jpg)
- QC: [`out/qc/qc-report.txt`](out/qc/qc-report.txt) — 10/10 PASS.

## 3 nhịp trong 10s
| Thời gian | Nội dung | Motion chính |
|---|---|---|
| 0.0–4.0s | Hook Face-off: plates 5G/6G, VS medallion, “CHỌN CÁI NÀO?”, caption Tahoma, ticker | plates trượt vào (spring), VS slam, câu hỏi reveal 2 dòng, header tiêu đề fade-out ~2–2.7s, caption trồi lên, ticker trượt lên |
| 4.0–7.0s | Bảng 3 tiêu chí: tốc độ / độ trễ / mật độ; nguồn ITU-3GPP | h2 + source vào, 3 hàng meters stagger, segments fill, ghi chú phương pháp, caption |
| 7.0–10.0s | Myth vs Fact: MYTH/FACT 2 cột, gạch ngang cả 2 dòng, fact card, BUSTED | 2 cột trượt vào, gạch ngang hiện dần, fact card trồi lên, BUSTED stamp slam, caption |

## Ghi chú
- **Audio chỉ là bed CC0** (cắt 10s từ pack CC0 của dự án, loudnorm −14) để cảm nhịp; bản thật sẽ có voice + music mix.
- Số liệu trên meters chỉ là **mức tương quan**; bản thật sẽ khoá số + nguồn (ITU/3GPP) trong `data/facts.md` trước khi render.
- Header tiêu đề chỉ hiện trong hook (đúng yêu cầu); later frames chỉ còn logo.
- Ticker static, fit khung (đã sửa lỗi tràn).
- Frame Myth/Fact không line chéo/mảng chéo; chỉ divider dọc.

## Kỹ thuật
- Stack: **Remotion 4 + FFmpeg** (custom format, ngoài 5 kit SoKinL) — mọi animation tính từ `useCurrentFrame()`, không dùng thời gian thực.
- Font: Archivo 900 (title), Be Vietnam Pro (body), JetBrains Mono (label), **Tahoma** (karaoke) — đều load qua `@remotion/fonts`.
- Brand: SoKinL AI (logo light, palette giấy-teal-mint-amber).
- Lệnh render: `npm run render` (sau khi `npm install`). Output 1080×1920 H.264 CRF18 yuv420p.

## Bước tiếp sau khi anh duyệt proof
1. Chốt nhịp/motion (nếu cần chỉnh timing, tốc độ, thứ tự beat).
2. Viết facts 5G/6G có nguồn (ITU IMT-2030, 3GPP) + script voice.
3. Dựng **2 video thật**: Face-off (35–45s) và Myth vs Fact (20–30s), có voice VieNeu + music + gate QC.


## 2 video thật (final — 2026-10-23 11:23)

| Video | File | Thời lượng | QC | Sha256 |
|---|---|---|---|---|
| Face-off 5G vs 6G | `out/faceoff/master-9x16.mp4` | 41.8s | 10/10 PASS (−14.4 LUFS, TP −1.3, 1.6 Mbps) | `fece36d4…25ebbd` |
| Myth vs Fact 6G | `out/mythfact/master-9x16.mp4` | 23.8s | 10/10 PASS (−14.2 LUFS, TP −1.2, 1.64 Mbps) | `368f4cfd…bf771` |

Kèm mỗi video: `poster.jpg`, `contact-sheet.jpg`, `captions.srt`, `qc/qc-report.txt`.

- Voice: VieNeu `Hải Đăng`; bed ambient CC0 tự soạn (`data/make-bed.py`); caption Tahoma; brand SoKinL AI.
- Facts: `data/facts.md` (ITU-R M.2410, M.2160; 3GPP Rel-21; đọc 23/10/2026).
- Render: `npm run render:faceoff` / `npm run render:myth` (Remotion 4, 1080×1920, 30fps).
- Lưu ý: 20 Gbps là **yêu cầu** IMT-2020, không phải tốc độ thực tế; 6G chưa có yêu cầu chính thức được ITU phê duyệt (TPR dự kiến 12/2026).
