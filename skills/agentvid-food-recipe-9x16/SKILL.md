---
name: agentvid-food-recipe-9x16
description: "SoKinL AI motion skill: turn ONE dish into a 18–45 s vertical (1080x1920) recipe video in 3 steps with exact quantities and timings. 7 scenes: hero -> meta -> step1 -> step2 -> step3 -> finale -> cta. Look 'bếp sáng' (warm cream, dark ink, chili red accent, Be Vietnam Pro font), safe top 300 / bottom 300, chunked captions 2–5 words."
user-invocable: true
metadata:
  author: SoKinL AI
  version: "0.1.0"
---

# Food Recipe Engine (9:16) — Món Ăn 30 Giây

Engine dựng video công thức nấu ăn dọc 9:16 (1080×1920), thời lượng 18–45 giây cho TikTok / Reels / Shorts. Khuôn mẫu chuẩn thắng reach: mở bằng **món thành phẩm** (reveal ngay frame 0) → tóm tắt số bước & thời gian → 3 bước định lượng chính xác → nhắc ăn nóng → CTA lưu công thức.

## Look: Bếp Sáng (`bep-sang`)
- **Nền kem ấm** (`#fbf8f2` / `#f5efe6`), họa tiết chấm nhẹ trang nhã, quầng sáng ấm (`rgba(217, 56, 41, 0.12)`).
- **Chữ ink đậm** (`#1c1917`), font **Be Vietnam Pro** (600, 700, 800) hiển thị sắc nét mọi dấu tiếng Việt.
- **Accent ớt đỏ** (`#d93829`) cho số bước lớn, huy hiệu, điểm nhấn; điểm xuyết cam vàng mật (`#f59e0b`).
- **Thẻ trắng ngọc** (`rgba(255, 255, 255, 0.95)`), viền tinh tế và đổ bóng mềm.
- **Safe zones:** Top 300 px (tránh status bar, search), Bottom 300 px (tránh caption nền tảng, nút tương tác). Text, thẻ và nội dung chính nằm trọn trong vùng an toàn y 300–1620.
- **Phụ đề (Captions):** Chunk 2–5 từ ở y ≈ 1300–1380, chữ ink nổi bật trên nền kem, từ khóa tô đỏ ớt.

## Đúng 7 Cảnh Chuẩn (Không Thêm / Bớt)
1. `hero` (0.0s – ~3.0s): Ảnh món thành phẩm full-bleed bắt buộc ở frame 0. Tiêu đề món ăn nổi bật với badge "CÔNG THỨC 3 BƯỚC".
2. `meta` (~3.0s – ~6.0s): Chip lớn "3 BƯỚC · X PHÚT · Y NGƯỜI" + 3 thẻ thông số nhanh (bước, thời gian, khẩu phần).
3. `step1` (~6.0s – ~10.0s): Số bước "01" lớn (110px đỏ ớt), câu hành động ≤ 12 từ, badge định lượng (số + đơn vị) và badge thời gian (ví dụ: 1 phút).
4. `step2` (~10.0s – ~14.0s): Số bước "02" lớn, câu hành động ≤ 12 từ, badge định lượng và thời gian.
5. `step3` (~14.0s – ~18.0s): Số bước "03" lớn, câu hành động ≤ 12 từ, badge định lượng và thời gian.
6. `finale` (~18.0s – ~22.0s): Ảnh món góc khác + callout nổi bật "Ăn nóng với cơm" + mẹo nhỏ khi nấu.
7. `cta` (~22.0s – ~26.0s): Thẻ kêu gọi "LƯU ĐỂ NẤU" + nhận diện thương hiệu.

*Chuyển cảnh mượt mà không hard cut:* Board/ảnh cũ mờ dần (opacity fade 0.35s), board mới trồi lên nhẹ nhàng (rise 0.45s). Nhịp cắt đoạn bước từ 1,2–2,0 giây.

## Schema Dữ Liệu `data/recipe.json`
```json
{
  "dish": "Tên món ăn",
  "photos": [
    "assets/media/dish-hero.jpg",
    "assets/media/dish-finale.jpg"
  ],
  "servings": 2,
  "minutes": 10,
  "steps": [
    {
      "n": 1,
      "text": "Câu mô tả bước 1 dưới 12 từ",
      "quantity": "Số lượng cụ thể + đơn vị (ví dụ: 3 quả trứng · 1/2 thìa muối)",
      "time": "Thời gian (ví dụ: 1 phút)"
    },
    {
      "n": 2,
      "text": "Câu mô tả bước 2",
      "quantity": "2 quả cà chua · 1 thìa dầu",
      "time": "3 phút"
    },
    {
      "n": 3,
      "text": "Câu mô tả bước 3",
      "quantity": "Đảo nhẹ tay trên chảo",
      "time": "2 phút"
    }
  ],
  "tip": "Mẹo nhỏ (tuỳ chọn)",
  "voice": {
    "engine": "vieneu",
    "voice": "Hải Đăng",
    "tempo": 1.12
  },
  "music": {
    "tempo": 96
  }
}
```

## Gate A — Kiểm Soát Cứng Trong Code (Throw Error)
Pipeline tự động chặn và ném lỗi (`throw Error`) nếu vi phạm bất kỳ điều nào sau đây:
1. **Thiếu `photos[]`:** Phải có ít nhất 1 ảnh món thành phẩm.
2. **Số bước khác 3:** `steps.length !== 3` dừng ngay lập tức.
3. **Định lượng mơ hồ:** `quantity` khớp `/^(một ít|vừa đủ|chút|xíu)$/i` dừng kèm thông báo "phải có số + đơn vị".
4. **Claim cấm:** Bất kỳ chuỗi nào trong dữ liệu khớp `/(chữa bệnh|trị bệnh|thay thế thuốc|giảm cân|giảm mỡ|thải độc|detox|bổ máu|bổ não|phòng ung thư|100% an toàn)/i` đều bị chặn triệt để.

## Lệnh Chạy Pipeline
```bash
# 1. Khởi tạo dự án mới từ skill
node ~/.claude/skills/agentvid-food-recipe-9x16/scripts/new-project.mjs <project-dir> [--recipe=path/to/recipe.json]

# 2. Tạo giọng đọc AI (VieNeu local miễn phí)
node scripts/generate-voiceover.mjs

# 3. Canh chỉnh timing từng từ (Faster-Whisper local)
node scripts/align-voiceover.mjs

# 4. Tạo nhạc nền lofi synth theo nhịp
node scripts/compose-calm-bed.mjs

# 5. Dựng master timeline + phụ đề + SFX
node scripts/build-timeline.mjs

# 6. Render và kiểm định chất lượng video
node scripts/render-and-verify.mjs --social
```
