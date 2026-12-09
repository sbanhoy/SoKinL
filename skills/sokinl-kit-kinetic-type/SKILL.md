---
name: sokinl-kit-kinetic-type
description: "Playbook làm video chữ động 10–25 s bằng kit kinetic-type (engine agentvid-motion-tech-type-9x16): video 9:16 dọc, 1080x1920 @30fps, music-only — không voice, không người dẫn; chữ là nhân vật chính (1 hook word, 1 câu quote/insight, 1–3 số liệu, 1 câu chốt payoff, 1 outro SoKinL AI); 3 style thiết kế night-teal / grid-whiteboard / paper-type; động tác chuyển động từ thư viện shot card shotcraft (lead-word-zoom-assemble, flying-words, type-assembly-moves, countdown-arc-scatter, marker-underline-title, word-relay-geometry); nhận input tối thiểu 1 câu chốt + 3 ý hoặc số liệu, sinh data/storyboard.json, kiểm tra gate A/B/C, render proof và đóng gói out/. Dùng khi cần 'video chữ động', 'kinetic typography', 'quote video ngắn 9:16', 'video số liệu không cần voice', 'ad tuyên ngôn phong cách chữ'."
metadata:
  version: 1.0.0
  created: 2026-11-01
  kitId: kinetic-type
  engine: agentvid-motion-tech-type-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 10–25 s · music only"
  tags: kinetic-type, typography, 9x16, music-only, quotes, numbers, reels, tiktok
---

# Kinetic Type — Chữ Động 9:16 (Music-Only)

> 1 video = 1 chủ đề = 1 style = 1 kit. Router + luật chung: `~/.claude/skills/sokinl-video/SKILL.md`.
> `SK="$HOME/.claude/skills/agentvid-motion-tech-type-9x16"`.
> 
> **Lưu ý chuyển giao engine (v0.4.0):**
> 1. Engine cũ (`agentvid-motion-kinetic-type-9x16`, v0.1–v0.3) chính thức hạ xuống "tham chiếu — không dùng để sản xuất".
> 2. Lý do: các vòng tự dựng look độc lập từ trang trắng kẹt ở 5,5/10 điểm thị giác và thiếu tính nhất quán.
> 3. Kit kinetic-type chuyển sang kế thừa 100% hệ thị giác, runtime ổn định và script pipeline của `agentvid-motion-tech-brief-9x16` kết hợp motion cards shotcraft để giữ vững sàn chất lượng.

## 1. Khi nào dùng / Khi nào không dùng

- **Nên dùng khi:**
  - Cần truyền tải một câu quote sâu sắc, bài học kinh doanh, quy luật tâm lý hoặc thông điệp cốt lõi.
  - Video công bố con số thống kê ấn tượng (10x tăng trưởng, 85% giữ chân, 0đ chi phí...).
  - Muốn sản xuất video cực nhanh với chi phí thấp nhất (music-only, không tốn thời gian tạo voiceover hay lip-sync).
  - Định dạng hiển thị dọc 9:16 tối ưu cho TikTok, Instagram Reels, YouTube Shorts.
- **Không dùng khi:**
  - Cần người nói chuyện hoặc voice thuyết minh giải thích bài học dài (→ chuyển sang `explainer` hoặc `tech-brief`).
  - Video review sản phẩm vật lý cần bóc tách ảnh sản phẩm đa góc (→ chuyển sang `product-promo`).
  - Video phỏng vấn hoặc có cảnh quay thực tế (footage) cần dựng cut (→ chuyển sang `farm-market` hoặc dựng timeline).

## 2. Input Tối Thiểu
Để dựng 1 video kinetic-type hoàn chỉnh, chỉ cần cung cấp:
1. **Một từ khoá Hook:** Từ mạnh nhất mở đầu video (ví dụ: `BỨT PHÁ`, `SỰ THẬT`, `TỐC ĐỘ`).
2. **Một câu Quote / Insight (8–14 từ):** Kèm 1 từ khoá quan trọng nhất cần tô sáng (emphasis).
3. **1–3 Con số biết nói:** Gồm giá trị số và nhãn giải thích ngắn gọn (≤ 4 từ).
4. **Một câu Chốt (Payoff):** Thông điệp kêu gọi hành động hoặc chân lý kết luận.
5. **Lựa chọn Style:** Chọn 1 trong 3 style có sẵn (`night-teal`, `grid-whiteboard`, `paper-type`).

## 3. Các Phong Cách Thiết Kế (Styles)
- **`night-teal`** (Mặc định):
  - Phong cách sân khấu tối (`#0b1014`), quầng sáng teal trôi chậm, chữ mint và điểm nhấn hổ phách.
  - Thích hợp cho tin công nghệ, AI, tính năng phần mềm cao cấp.
- **`grid-whiteboard`**:
  - Phong cách bảng trắng kẻ ô vuông (`#f2f2f2`), mực navy, thẻ trắng viền mực có bóng cứng.
  - Thích hợp cho phân tích logic, kiến trúc hệ thống, sơ đồ tư duy.
- **`paper-type`** (Mới):
  - Phong cách giấy ngà cổ điển (`#f6f1e5`), mực đen đậm, gạch chân marker hổ phách.
  - Rất thích hợp cho quote danh nhân, bài học kinh doanh, tuyên ngôn thương hiệu.

## 4. Quy Trình Sản Xuất 4 Bước

### Bước 1: Khởi tạo dữ liệu
Tạo storyboard `data/storyboard.json` sử dụng các scene kinetic typography (`hook-word`, `quote-assemble`, `number-slam`, `title`, `outro`):
```json
{
  "topic": "Sức mạnh của chữ động",
  "style": "night-teal",
  "keywords": ["BỨT PHÁ", "rõ ràng", "sức mạnh", "10x", "SoKinL AI"],
  "scenes": [
    {
      "id": "s01-hook",
      "type": "hook-word",
      "word": "BỨT PHÁ",
      "kicker": "XU HƯỚNG 2026",
      "sub": "Làm video bằng chữ động tốc độ cao",
      "lines": [{ "text": "ĐỘT PHÁ TỐC ĐỘ" }]
    },
    {
      "id": "s02-quote",
      "type": "quote-assemble",
      "lines": [
        { "text": "Nội dung rõ ràng", "emphasis": ["rõ ràng"] },
        { "text": "tạo nên sức mạnh vô hạn.", "emphasis": ["sức mạnh"] }
      ],
      "author": "SoKinL AI Manifesto"
    },
    {
      "id": "s03-number",
      "type": "number-slam",
      "value": "10x",
      "label": "Tốc độ sản xuất video ngắn",
      "sub": "Tiết kiệm 90% thời gian dựng",
      "sequence": ["50x", "30x", "20x", "10x"]
    },
    {
      "id": "s04-outro",
      "type": "outro",
      "question": "Bạn đã sẵn sàng *bứt phá*?",
      "cta": "Bình luận để nhận hướng dẫn",
      "credit": "Phong cách: SoKinL Tech Type"
    }
  ]
}
```

### Bước 2: Review Gates (A / B / C)
- **Gate A (Content & Safe Box):**
  - Mọi dòng chữ chính không quá 5 từ / 30 ký tự.
  - Chữ nằm trong vùng an toàn `safe` (y: 300–1620, x: 60–1020).
  - Không có chữ chạm mép hoặc tràn màn hình.
- **Gate B (Visual & Theme):**
  - Màu sắc chuẩn theo palette của style được chọn trong `theme.json`.
  - Mọi cảnh dùng cùng một nền (cùng palette/texture/thang sáng, chỉ đổi accent).
  - Từ nhấn mạnh (emphasis) được làm nổi bật bằng màu hổ phách hoặc gạch marker.
  - Lấp khung: hook word và số liệu chiếm diện tích chủ đạo của stage.
- **Gate C (Outro & Hold):**
  - Cảnh Outro SoKinL AI phải giữ tĩnh tối thiểu 1.0 giây trước khi kết thúc (Luật R1).
  - Signature outro đọc rõ, chữ không chạm mép.

### Bước 3: Dựng Timeline & Render Master
```bash
node scripts/build-timeline.mjs --no-audio
node scripts/render-and-verify.mjs --out=out/proof-10s.mp4
```

### Bước 4: Kiểm tra QA & Đóng gói
Chạy trích xuất snapshot các cảnh để đối chiếu chất lượng:
```bash
python3 tools/kit-gate/qc-frames.py --dir out/qa --min-bbox 0.40 --min-std 30 --safe-top 300 --safe-bottom 1620 --safe-left 60 --safe-right 1020 --min-frames 5
```
Kiểm tra `out/` đảm bảo có:
- `out/proof-10s.mp4`: Video đúng 1080x1920, 30fps, không frame đen đầu/cuối, thời lượng 9–14 s.
- `out/qa/*.jpg`: Bộ ≥5 ảnh chụp các scene hook, quote, number, payoff, outro.

## 5. Ngưỡng Thị Giác (Visual Quality Gate)
1. **BBox Cao Tối Thiểu (Mọi ảnh):** `≥ 40%` chiều cao khung hình.
2. **BBox Hook Tối Thiểu (Cảnh 01):** `≥ 55%` chiều cao khung hình.
3. **Độ Giàu Tương Phản (Std Trung Bình):** `≥ 30.0` trên các ảnh QA.
4. **Vùng an toàn:** y: 300–1620 px, x: 60–1020 px.
