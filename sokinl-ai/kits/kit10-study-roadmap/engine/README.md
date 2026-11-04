# Engine kit10-study-roadmap — "Lộ trình học"

Engine HyperFrames cho video mẫu 30 s (1080×1920, 30 fps): hook 0–3 s → mốc Ngày 30 / 60 / 90 → CTA 24–30 s,
timeline 30/60/90 xuyên suốt, caption burn-in theo `../captions.srt` (23 cue, 2–5 từ/cụm).
Design tokens theo `SKILL.md` §4 (nền `#080d10`, mint `#52d6a4`, teal `#264a40`, amber `#ffc21a`, Be Vietnam Pro).

## Chạy

```bash
bash engine/render.sh          # lint + render + poster, log ra ../out/render.log
```

Output: `../out/master-9x16.mp4`, `../out/poster.jpg`, `../out/render.log`.
Render trực tiếp (không qua script):

```bash
cd engine
npx --yes hyperframes@0.8.75 lint .
npx --yes hyperframes@0.8.75 render -q high -f 30 --strict -o ../out/master-9x16.mp4 .
```

## Cấu trúc

- `index.html` — khung composition; đăng ký `window.__timelines["main"]`.
- `engine.js` — DOM 5 khối + timeline GSAP paused, deterministic (renderer seek từng frame).
- `theme.css`, `fonts.css` — layout theo safe area (trên 120 / dưới 320 / phải 120) + Be Vietnam Pro 400–800.
- `brand.json` — brand SoKinL AI (đúng `sokinl-brand/brand.default.json`).
- `hyperframes.json` — cấu hình HyperFrames; `vendor/gsap.min.js` — GSAP 3.14.2 vendored (render offline).
- `assets/fonts/` — Be Vietnam Pro OFL; `assets/brand/logo-dark-bg.png` — logo SoKinL AI.

## Ghi chú

- Caption trong `engine.js` sao chép đúng `../captions.srt`; sửa SRT thì cập nhật mảng `CAPTIONS` theo.
- Chữ trên màn hình đúng `shotlist.md`; không thêm giá/số liệu/claim ngoài brief.
- Video mẫu chưa có voice/nhạc (audio track sẽ thêm ở bước voice một take + nhạc có license trước Gate B).
