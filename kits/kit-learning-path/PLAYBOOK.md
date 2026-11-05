# Playbook `learning-path` — Lộ trình học 9:16, 25–40 giây

> 1 mục tiêu = 1 lộ trình. Research: `sokinl-ai/docs/research/KIT-LEARNING-PATH.md` (G1).
> Engine: chữ + thẻ mốc + TTS, không cần ảnh.

## 1. Khi nào dùng

Dùng khi mục tiêu **đo được** và chia được thành mốc tuần. Không dùng cho mục tiêu mơ hồ ("giỏi tiếng Anh").

## 2. Input tối thiểu

Mục tiêu cuối · số tuần · số buổi/tuần · 3–4 mốc · cách kiểm mỗi mốc · 1 lỗi hay gặp.

## 3. Cấu trúc 5 nhịp

| Nhịp | Nội dung | Chữ |
|---|---|---|
| 1 hook | mục tiêu + số tuần | thẻ số tuần + tên mục tiêu |
| 2 mốc 1 | việc dễ nhất, làm được ngay | 3 dòng, ≤ 8 từ |
| 3 mốc 2 | tăng nhẹ, có cách kiểm | 3 dòng |
| 4 mốc 3 | mốc giữa, dễ bỏ nhất | 3 dòng |
| 5 mốc 4 | mốc cuối + CTA lưu | 1–2 dòng + CTA |

## 4. Giọng và nhịp

Một giọng, tempo 1,0–1,05; nhạc 92 BPM −18 dB; phụ đề 4–5 từ/cụm khớp audio.

## 5. Luật nội dung

- Mỗi mốc phải là **việc làm được trong tuần**, không phải trạng thái ("hiểu", "nắm").
- Không hứa kết quả tuyệt đối; lộ trình sức khoẻ phải thêm "người có bệnh nền hỏi bác sĩ".
- Không tăng khối lượng quá 10%/tuần với lộ trình thể chất.
- Luôn có cách kiểm: đo phút, đo số buổi, đo số trang.

## 6. Lệnh chạy

```
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs
node scripts/build-timeline.mjs
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory
```

## 7. QC

`node tools/kit-gate/qc-kit.mjs out/learning-path/master-9x16.mp4 --kit learning-path --out out/learning-path/qc.json`
