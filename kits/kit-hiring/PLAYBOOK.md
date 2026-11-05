# Playbook `hiring` — Tuyển dụng 9:16, 30–40 giây

> 1 tin = 1 vị trí = 1 video. Research: `sokinl-ai/docs/research/KIT-HIRING.md` (G1).
> Engine: chữ + motion + TTS tiếng Việt, không cần ảnh.

## 1. Khi nào dùng, khi nào không

- **Dùng khi:** cần tin tuyển dụng đọc được trong 3 giây đầu, có lương, có hạn nộp; đăng kênh nội bộ, TikTok, Facebook.
- **Không dùng khi:** tuyển vị trí cấp cao cần thương lượng kín (→ gửi JD), hoặc cần giới thiệu công ty (→ profile-intro).

## 2. Input tối thiểu

Tên vị trí · mức lương (khoảng) · 3 việc chính · 3 yêu cầu kiểm được · quyền lợi thật · cách nộp + hạn.

Thiếu mức lương thì **không render**: tin không lương là tin người xem bỏ qua nhanh nhất.

## 3. Cấu trúc 6 nhịp

| Nhịp | Giây | Nội dung | Chữ trên hình |
|---|---|---|---|
| 1 hook | 0–4 | vị trí + lương | thẻ lương vàng + tên vị trí, ≤ 6 từ |
| 2 việc | 4–8 | 3 việc chính | 3 dòng, mỗi dòng ≤ 8 từ, có dấu ✓ |
| 3 yêu cầu | 8–12 | 3 yêu cầu | 3 dòng, kiểm được |
| 4 quyền lợi | 12–15 | 3 quyền lợi thật | 3 dòng |
| 5 cách nộp | 15–20 | kênh + hạn | 2 dòng + 1 câu nhấn |
| 6 chốt | 20–30 | lịch phỏng vấn + CTA | 1 dòng + CTA vàng |

## 4. Giọng và nhịp

- Một giọng (Hải Đăng hoặc Thanh Bình), tempo 1,0; đọc như đang nói với người quen, không đọc văn bản.
- Nhạc 92 BPM, −18 dB dưới giọng; không nhạc ở nhịp 5 (cách nộp) để người xem nghe rõ.
- Phụ đề 4–5 từ/cụm, khớp từng từ với audio thật.

## 5. Luật nội dung

- Không hứa lương/thưởng ngoài văn bản. Không "thu nhập không giới hạn".
- Yêu cầu phải kiểm được: "sức khoẻ tốt", "đọc được phiếu", "bằng lái B2". Cấm "chăm chỉ, trung thực, nhiệt tình".
- Tin mẫu phải ghi rõ là tin mẫu, cấm dùng tin của người khác khi chưa xin phép.
- Luôn có hạn nộp; không có hạn thì người xem không hành động.

## 6. Lệnh chạy

```
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs
node scripts/build-timeline.mjs
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory
```

## 7. Đổi thời lượng

Phải đổi **cả ba**: `data/timeline-config.json` (duration + anchors), `data/script.json` (số cảnh),
và `data-duration` trong `index.html`. Sai một chỗ là lệch tiếng hoặc mất cảnh cuối.

## 8. QC

`node tools/kit-gate/qc-kit.mjs out/hiring/master-9x16.mp4 --kit hiring --out out/hiring/qc.json`
phải verdict pass, 0 freeze, loudness −14 ± 1 LUFS.
