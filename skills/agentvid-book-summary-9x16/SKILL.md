---
name: agentvid-book-summary-9x16
description: "SoKinL AI motion skill: turn ONE book into a 60–90 s vertical (1080x1920) book summary video in 4 phases: hook (quote ≤ 25 words) -> stakes -> payoff (3 ideas) -> action (24h habit + CTA save). Look 'giấy sách' (warm paper #F7F4EC, dark ink #1B1A17, navy ink accent #1B365D, Be Vietnam Pro + serif font for quote), safe top 300 / bottom 300, chunked captions 2–5 words."
user-invocable: true
metadata:
  author: SoKinL AI
  version: "0.1.0"
---

# Book Summary Engine (9:16) — Tóm Tắt Sách 90 Giây

Engine dựng video tóm tắt sách định dạng dọc 9:16 (1080×1920), thời lượng chuẩn 60–90 giây (khoảng 55–95s) cho TikTok / Reels / Shorts. Khuôn mẫu chuẩn giữ chân người xem theo 4 nhịp tâm lý: mở bằng **một câu trích đắt giá** (≤ 25 từ, kèm tác giả & nguồn gốc theo Đ25.2 Luật SHTT) → chạm đúng **nỗi đau người xem** → bẻ gãy thành **3 ý cốt lõi** (mỗi ý gồm khái niệm, ví dụ đời thường và hành động nhỏ) → kết bằng **1 việc làm trong 24h** và CTA lưu video.

## Look: Giấy Sách (`giay-sach`)
- **Nền giấy ấm** (`#F7F4EC` / `#EFE9DC`), vân hạt giấy nhẹ trang nhã, quầng sáng ấm (`rgba(27, 54, 93, 0.08)`).
- **Chữ ink đậm** (`#1B1A17` / `#383630`), font **Be Vietnam Pro** (600, 700, 800) hiển thị sắc nét mọi dấu tiếng Việt.
- **Font Serif cho trích dẫn**: Font Lora / Merriweather tạo cảm giác trang trọng, uy tín của trang sách kinh điển.
- **Accent mực xanh navy** (`#1B365D` / `#1D4ED8`) cho huy hiệu, số thứ tự ý, điểm nhấn tri thức.
- **Thẻ trắng ngọc** (`rgba(255, 255, 255, 0.95)`), viền tinh tế và đổ bóng mềm.
- **Safe zones:** Top 300 px (tránh thanh trạng thái, avatar), Bottom 300 px (tránh caption nền tảng, nút tương tác). Text, thẻ và nội dung chính nằm trọn trong vùng an toàn y 300–1620.
- **Phụ đề (Captions):** Chunk 2–5 từ ở y ≈ 1320–1380, chữ ink nổi bật trên nền giấy ấm, từ khóa tô mực xanh.

## Đúng 4 Nhịp Chuẩn Theo Research
1. `hook` (0.0s – ~3.0s): Mở bằng **một câu trích** đắt giá của cuốn sách (không mở bằng câu hỏi tu từ). Hiển thị rõ tên tác giả, tên sách và vị trí chương/trang.
2. `stakes` (~3.0s – ~7.0s): Nêu đúng nỗi đau hoặc bế tắc của người xem trong đời thực (1 câu ngắn gọn).
3. `payoff` (~7.0s – ~50.0s): **3 ý, 3 khối** riêng biệt (~12–15s mỗi khối):
   - `idea1`: Khái niệm 1 câu + Ví dụ thực tế 1 câu + Việc làm 1 câu.
   - `idea2`: Khái niệm 1 câu + Ví dụ thực tế 1 câu + Việc làm 1 câu.
   - `idea3`: Khái niệm 1 câu + Ví dụ thực tế 1 câu + Việc làm 1 câu.
4. `action` (~50.0s – ~65.0s+): **1 việc làm được trong 24h** + CTA "Lưu video để áp dụng" + Credit nhận diện sách và tác giả.

*Chuyển cảnh mượt mà không hard cut:* Chuyển cảnh mờ dần (`fade`) và trồi lên (`rise`), nhịp cắt đoạn từ 1.2–2.0 giây.

## Schema Dữ Liệu `data/book.json`
```json
{
  "title": "Tên cuốn sách",
  "author": "Tên tác giả (bắt buộc theo Đ25.2)",
  "year": 180,
  "quote": {
    "text": "Câu trích dẫn đắt giá dưới 25 từ",
    "chapter": "Chương hoặc đoạn trích (hoặc page: 'Trang 45')"
  },
  "stakes": "Nỗi đau người xem đang gặp phải trong 1 câu",
  "ideas": [
    {
      "concept": "Khái niệm cốt lõi của ý 1",
      "example": "Ví dụ thực tế đời sống của ý 1",
      "action": "Việc làm cụ thể của ý 1"
    },
    {
      "concept": "Khái niệm cốt lõi của ý 2",
      "example": "Ví dụ thực tế đời sống của ý 2",
      "action": "Việc làm cụ thể của ý 2"
    },
    {
      "concept": "Khái niệm cốt lõi của ý 3",
      "example": "Ví dụ thực tế đời sống của ý 3",
      "action": "Việc làm cụ thể của ý 3"
    }
  ],
  "doThis": "1 hành động làm được trong 24h tới",
  "voice": {
    "engine": "vieneu",
    "voice": "Hải Đăng",
    "tempo": 1.12
  },
  "music": {
    "tempo": 96,
    "key": "Am"
  }
}
```

## Gate A — Kiểm Soát Cứng Trong Code (Throw Error)
Pipeline tự động chặn và ném lỗi (`throw Error`) nếu vi phạm bất kỳ điều nào sau đây:
1. **Số ý khác 3:** `ideas.length !== 3` dừng ngay lập tức.
2. **Độ dài trích dẫn:** `quote.text` vượt quá 25 từ dừng ngay lập tức.
3. **Số lượng trích dẫn:** Số trích dẫn > 2 (schema chuẩn chỉ cho 1) dừng ngay lập tức.
4. **Thiếu tác giả hoặc nguồn gốc:** Thiếu `author` hoặc thiếu cả `chapter` lẫn `page` trong quote dừng ngay lập tức (Luật Đ25.2 Luật SHTT).
5. **Claim cấm:** Bất kỳ chuỗi nào trong dữ liệu khớp `/(đổi đời|giàu sau 1 đêm|chữa bệnh|100% hiệu quả|bí quyết thành công duy nhất)/i` đều bị chặn triệt để.

## Điều Cấm Tuyệt Đối
- Không đọc nguyên chương hoặc nguyên trang sách (tránh bản quyền và reused content).
- Không spoil kết cục tác phẩm fiction nếu không phải kênh chuyên review spoil.
- Không bịa số liệu, giải thưởng hoặc trích dẫn sai của tác giả.
- Không dùng footage phim chuyển thể hoặc audio audiobook chưa cấp phép bản quyền.

## Lệnh Chạy Pipeline
```bash
# 1. Khởi tạo dự án mới từ skill
node ~/.claude/skills/agentvid-book-summary-9x16/scripts/new-project.mjs <project-dir> [--book=path/to/book.json]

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
