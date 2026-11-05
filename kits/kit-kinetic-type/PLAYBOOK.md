# Playbook — Chữ động theo nhạc (kinetic-type, 9:16, music-only)

Chữ là nhân vật chính. 5 cảnh kể chuyện cố định trên một lưới nhạc 96 BPM, không voice, không caption.

## Đầu vào (4 dòng, không cần gì thêm)

1. **1 từ khoá hook** — 2–3 từ, in hoa, gây tò mò ("MUA RẺ", "3 GIÂY").
2. **1 câu quote / insight** — 8–14 từ, chia 2 dòng, mỗi dòng ≤5 từ.
3. **1–3 con số biết nói** — kèm hậu tố ngắn ("LẦN", "%", "NGÀY") và một nhãn giải thích.
4. **1 câu chốt (payoff)** — ≤12 từ, đọc xong phải nhớ.

## Cấu trúc 15s (khung mặc định)

| Cảnh | Mốc | Dài | Việc |
|---|---|---|---|
| `kt-hook` | 0,0s | 5,0s | Hook word trồi lên, khối nhấn bật vào, chữ bóng mờ trôi chậm |
| `kt-quote` | 5,0s | 2,5s | Quote vào từng dòng, gạch chân marker chạy |
| `kt-number` | 7,5s | 2,5s | Số đếm tăng, hậu tố nhỏ bên cạnh, nhãn dưới |
| `kt-payoff` | 10,0s | 2,5s | Câu chốt trồi lên, tracking siết dần |
| `kt-outro` | 12,5s | 2,5s | Logo + SoKinL AI + credit nhạc (giữ ≥1,0s theo luật R1) |

Đổi nội dung: sửa `data/storyboard.json`, giữ `at` trên mốc bar (2,5s). Muốn dài hơn thì tăng `duration`
trong `data/timeline-config.json` và thêm bar cho cảnh, **đừng** kéo dài một cảnh quá 3 bar.

## Ba style

| Style | Nền | Chữ | Dùng khi |
|---|---|---|---|
| `neon-signal` | than #09090b, quầng neon | trắng, glow cyan, tracking âm | tin công nghệ, AI, cảnh báo |
| `ink-editorial` | giấy ngà #f7f4ed | mực #18181b, gạch chân cam, không in hoa toàn bộ | quote triết lý, bài học kinh doanh |
| `kinetic-brutal` | đen tuyệt đối | trắng cỡ 186px, khối đỏ, cắt thẳng | tuyên ngôn, năng lượng cao |

Style chọn lúc tạo project (`/api/projects`) và ghi vào `#root[data-style]` của `index.html`.

## Luật không được vi phạm

- Chữ trong safe box: x 80–900, y 360–1620 (`data/aspect.json`).
- ≤5 từ / ≤30 ký tự mỗi dòng chính. Dài hơn thì xuống dòng, không thu nhỏ chữ xuống dưới 108px.
- Không voice, không caption, không nhạc ngoài kit (`assets/audio/music/bgm-raw.mp3`, CC0).
- Không dùng `Date`, `requestAnimationFrame`, CSS animation: renderer tua timeline từng frame.

## Chạy

```bash
node scripts/build-timeline.mjs          # nhạc -14 LUFS + TIMING/BRAND/STORYBOARD vào index.html
node scripts/snapshot-scenes.mjs         # 5 ảnh + renders/contact-sheet.jpg
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4
```

Render cần `hyperframes@0.8.75`; kit có `.npmrc` trỏ cache sang `/tmp/npmcache` vì `~/.npm` trên máy này có
file root-owned.

## Những gì đã thay khi port từ Remotion (05/11)

- Bỏ project Remotion (`src/scenes/*.tsx`, `remotion.config.ts`), dựng lại bằng DOM + GSAP 3.14.2 theo khung
  `kit-beat-motion`.
- 9 card React gộp còn 5 cảnh có tham số; 3 style đổi bằng CSS variable, không nhân ba code path.
- Mất: filter nặng và transition WebGL của bản Remotion. Thay bằng mask-reveal, khối nhấn, quầng sáng và
  tracking động — cùng cảm giác, nhẹ hơn, render nhanh hơn.
