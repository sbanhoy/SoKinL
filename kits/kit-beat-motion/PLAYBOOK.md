# PLAYBOOK — kit-beat-motion (Motion theo nhịp nhạc)

Slot #36 · 9:16 1080×1920 · **15–60 giây** · chỉ nhạc, **không giọng đọc** · hình vectơ cắt theo lưới beat.
Research G1: `sokinl-ai/docs/research/KIT-BEAT-MOTION.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có **một bản nhạc** (hoặc đoạn nhạc có giấy phép) và cần teaser/opening cắt đúng nhịp.
- Muốn trình diễn hình + chữ, không cần giải thích, không cần người nói.

**Không dùng — sang kit khác:**
- Chữ là nhân vật chính, nhịp theo câu chữ → `kinetic-type`.
- Có giọng đọc giải thích → `cinematic-explain`.
- Bán một sản phẩm có giá, có CTA → `product-launch`.
- Có linh vật 3D → `mascot-3d`.
- Meme người que có tình huống hài → `stickman-meme`.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| nhạc | Có | 1 track hoặc 1 đoạn; **phải có giấy phép**, ghi credit ở khung cuối |
| `bpm` | Có | Đọc từ file hoặc nhập tay; **đếm sai BPM là lệch dần cả video** |
| `cues[]` | Có | Mỗi khung: `beat` (số beat bắt đầu), `text` ≤ 4 từ, `section` (intro/build/drop/outro) |
| `drops[]` | Không | Beat có nháy sáng; tối đa 2 lần, không nháy nhanh hơn 3 lần/giây |

## 3. Bốn đoạn theo nhạc

1. **Intro — 4–8 beat:** chỉ 1 phần tử (một khung chữ hoặc một khối). Chưa có khối đỏ nhảy.
2. **Build — 8–16 beat:** thêm dần; khối đỏ nhảy mỗi 4 beat; chữ vào ở half-beat.
3. **Drop — 8–16 beat:** dày nhất, chữ chính ở đây, có nháy sáng ngắn ở beat drop.
4. **Outro — 4–8 beat:** lùi về 1 phần tử + logo + dòng credit nhạc.

Nhấn mạnh ở **mỗi 4 beat**, không cắt ở mọi beat. Cắt mọi beat thì mắt mỏi và mất nhấn.

## 4. Ba lỗi hay gặp + cách tránh

1. **Đếm sai BPM** → lệch tích luỹ, cuối video lệch cả nửa beat. Kiểm bằng `data/timeline.json`: `beatLen` phải = 60/BPM, mốc cắt chia hết cho `beatLen` ±0,02.
2. **Nhồi 10 hiệu ứng** → không còn nhấn. Trần: ≤ 3 loại chuyển động/video, mỗi phần tử 1 chuyển động vào + tối đa 1 chuyển động nhấn.
3. **Chữ to hơn khung** → bị UI TikTok che. Chữ ≤ 4 từ/khung, ≤ 6 khung/video, nằm trong safe zone 60–1020.

## 5. Gate kiểm

**QC máy (script, bắt buộc PASS trước khi giao):**
- MP4, 9:16, đúng **1080×1920**, **30fps** (trên 140 BPM thì 60fps), **0 freeze > 1,2s** (khung tĩnh phải có zoom/quét rất chậm).
- Loudness **−14 LUFS ±1**, true peak ≤ −1 dBTP (nhạc một mình dễ clip: giữ limiter).
- **0 khung đen chết**: nền đen brutalist phải có chữ/khối sáng trong mọi khung — đặt `theme.render.blackPictureThreshold` = 0.995.
- Thời lượng 15–60s.

**Gate nội dung (người duyệt):**
- Đúng **một** BPM; cắt chính ở mỗi 4 beat, chi tiết ở half-beat.
- ≤ 4 từ/khung, ≤ 6 khung chữ, ≤ 3 loại chuyển động.
- Nhạc có giấy phép + credit ở khung cuối 2 giây.
- Bỏ nhạc đi thì video vẫn còn nghĩa (nếu không, phải viết lại nội dung).

## 6. Lệnh dựng

```bash
node scripts/build-beats.mjs        # trộn nhạc một mình tới -14 LUFS + bơm TIMING theo lưới beat
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory
```

Kit này **không dùng** `generate-voiceover` / `build-timeline`: `build-timeline` đòi mỗi cảnh có lời đọc.
`build-beats.mjs` thay cả hai bước đó (audio chỉ có nhạc, TIMING không có captions).
