# Playbook `unboxing` — Mở hộp sản phẩm (9:16, 20–30 giây)

> 1 video = 1 sản phẩm = 1 kit. Song song với research `sokinl-ai/docs/research/KIT-UNBOXING.md` (G1).
> Engine dùng lại: khung ảnh + chuyển động của `agentvid-motion-product-promo-9x16`, thêm thoại qua TTS Việt.

## 1. Khi nào dùng, khi nào không

- **Dùng khi:** shop có **hộp thật** và ảnh lúc mở (niêm phong, lúc bóc, sản phẩm, chi tiết, phụ kiện); cần video cho người mua thấy đúng cảm giác nhận hàng.
- **Không dùng khi:** không có ảnh hộp hoặc không có quá trình mở (→ `product-promo`); muốn bóc tách linh kiện (→ `app-teardown`); cần bảng thông số so sánh nhiều máy (→ `tech-brief`).

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| 4–8 ảnh | có | hộp niêm phong, tay đang bóc, sản phẩm, 2–3 chi tiết, phụ kiện |
| 3 thông số | có | số thật, khách cung cấp, không suy đoán |
| Giá + kênh mua | có | giá niêm yết; kênh: Zalo / Shopee / TikTok Shop |
| 1 câu cảm nhận | có | câu mở đầu, viết như người vừa mở hộp, không phải slogan |
| Nhạc nền | không | mặc định dùng nhạc có license trong `music-lib/` |
| Giọng đọc | không | có thì dùng VieNeu; không có thì music-only + chữ |

## 3. Ngữ pháp hình: 4 nhịp, tổng 20–30 giây

| Nhịp | Thời gian | Hình | Chữ | Âm |
|---|---|---|---|---|
| 1. Cold open | 0–3s | tay đang bóc seal, cận cảnh, không logo mở đầu | 1 dòng ≤6 từ, góc trên | tiếng bóc thật, nhạc vào ở 2.5s |
| 2. Mở hộp | 3–8s | 2 lớp: hộp ngoài, giấy hoặc seal | 1 dòng: tên sản phẩm | tiếng giấy, không thoại |
| 3. Chi tiết | 8–18s | 2–3 close-up, mỗi cảnh 3–4s, punch-in 6% | mỗi cảnh 1 con số hoặc 1 chi tiết | thoại (nếu có) đọc 2–3 thông số |
| 4. Chốt | 18–25s | sản phẩm full khung trên nền sạch | giá + kênh mua + 1 lý do | nhạc lên, tiếng chốt |

Luật khung: 1080×1920 @30fps; chừa 120px trên và 220px dưới (UI TikTok); chữ không đè sản phẩm; mỗi cụm ≤6 từ, không quá 2 dòng.

## 4. Style (chọn 1)

- `ban-go-am`: nền gỗ ấm, ánh sáng cửa sổ, phù hợp thủ công, gia dụng, nông sản.
- `studio-toi`: nền đen, viền sáng, phù hợp đồ công nghệ, phụ kiện.
- `ban-bep-sang`: nền trắng sáng, phù hợp mỹ phẩm, thực phẩm, mẹ và bé.

## 5. Pipeline

```bash
# 1. Kiểm ảnh và số trước khi dựng
node scripts/review-product.mjs --data data/product.json

# 2. Dựng khung ảnh + chuyển động (khung product-promo)
node scripts/build-promo.mjs --storyboard data/storyboard.json --style ban-go-am

# 3. Thoại (bỏ qua nếu music-only)
python3 tools/voice-gen.py --script data/voice.txt --out out/voice.mp3

# 4. Trộn âm: thoại −14 LUFS, nhạc thấp hơn 12–18 dB
ffmpeg -i out/voice.mp3 -i music/bed.mp3 -filter_complex "[0:a]loudnorm=I=-14:TP=-1.5[a0];[1:a]volume=-15dB[a1];[a0][a1]amix=inputs=2:duration=longest" -c:a aac out/audio.m4a

# 5. Render + verify
node scripts/render-and-verify.mjs --storyboard data/storyboard.json --require-review

# 6. QC
bash ~/.claude/skills/ds-tao-video/scripts/qc-video.sh out/master-9x16.mp4
```

## 6. Gate trước khi gọi là xong

- Gate A (nội dung): 4 nhịp đúng thứ tự, không có số liệu không nguồn, giá khớp `product.json`.
- Gate B (khung hình): không chữ nào nằm trong vùng UI, không cắt mất sản phẩm, không chữ lẻ dòng cuối.
- QC: `qc.json` cạnh video, âm thanh −14 LUFS ±0.5, không khung đen, không đứng hình >0.5s, không khoảng lặng >1.2s.

## 7. Claim bị cấm

"Chính hãng 100%", "rẻ nhất", "tốt nhất", cam kết bảo hành không văn bản, so sánh giá đối thủ không nguồn. Mỹ phẩm/thực phẩm: không nói trị mụn, trắng da, giảm cân, chữa bệnh. Ảnh dàn dựng phải ghi "hình dàn dựng" ở caption.
