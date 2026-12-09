---
name: agentvid-kids-story-9x16
description: "SoKinL AI motion skill: turn ONE children's fable or folk tale into a 60–180 s vertical (1080x1920) storybook video in 7 scenes: hook-character (0–3s) -> problem -> 3 beats -> refrain (>=2x verbatim) -> moral (1 sentence <=20 words) + credit. Look 'storybook-pastel' (warm cream paper #FFFDF5, soft pastel shapes, rounded typography, geometric characters with dot eyes), safe top 300 / bottom 300, on-screen captions <=6 words."
user-invocable: true
metadata:
  author: SoKinL AI
  version: "0.1.0"
---

# Kids Story Engine (9:16) — Kể Chuyện Thiếu Nhi 60–180 Giây

Engine dựng video kể chuyện thiếu nhi định dạng dọc 9:16 (1080×1920), thời lượng chuẩn 60–180 giây (thích hợp nhất 60–120s cho bé 3–5 tuổi và 120–180s cho bé 6–8 tuổi). Khuôn mẫu dựa trên nghiên cứu tâm lý học tiếp nhận của lứa tuổi mầm non: **"lặp lại có chủ đích"** (nhân vật quen thuộc + câu lặp refrain xuất hiện ≥2 lần + bài học moral 1 câu trong sáng), nhịp thở chậm rãi, chuyển cảnh bằng âm nhạc êm dịu thay vì whip-pan hay SFX dồn dập.

## Look: Storybook Pastel (`storybook-pastel`)
- **Nền giấy kem ấm** (`#FFFDF5` / `#FAF6EB`), quầng sáng pastel dịu mắt (`radial-gradient`), bảo vệ thị lực trẻ nhỏ.
- **Khối màu phẳng mềm pastel**: Xanh ngọc đồi cỏ (`#E8F5E9` / `#C8E6C9`), xanh mây trời (`#E1F5FE`), vàng nắng ấm (`#FFF3E0`), hồng phấn (`#FCE4EC`).
- **Typography tròn thân thiện**: Font **Be Vietnam Pro** (tròn nét, bo mềm, hiển thị chuẩn dấu tiếng Việt), kích thước chữ to rõ ràng.
- **Nhân vật = Khối hình học + Mắt chấm tròn**: Nhân vật minh hoạ bằng các khối hình học cơ bản (tròn, oval, bo góc lớn 36–48px) kết hợp mắt chấm tròn đen tinh nghịch có đốm sáng trắng phản chiếu (tuyệt đối không dùng nhân vật Disney/Pixar/Peppa, không dùng ảnh trẻ em thật).
- **Safe zones:** Top 300 px (tránh status bar, avatar kênh), Bottom 300 px (tránh caption nền tảng, nút tương tác). Chữ và nhân vật nằm trọn trong vùng an toàn y 300–1620.
- **Chữ on-screen tối thiểu**: Mỗi cảnh tối đa ≤ 6 từ (dạng pill badge bo tròn), caption đọc 2–4 từ (bé chưa biết đọc chữ, hình ảnh và giọng kể là chính).

## Đúng 7 Cảnh Chuẩn Theo Research
1. `hook-character` (0.0s – ~3.0s): Giới thiệu nhân vật chính bằng **1 câu + hình ảnh khối hình học mắt chấm**. Không mở bằng logo hay intro dài dòng.
2. `problem` (~3.0s – ~12.0s): Đặt vấn đề / hoàn cảnh thử thách (ví dụ: mùa đông tuyết rơi lạnh giá, thức ăn khan hiếm).
3. `beat-1` (~12.0s – ~25.0s): Nhịp 1 — nhân vật tìm được giải pháp (tìm thấy củ cải) và thốt lên **câu lặp Refrain lần 1**.
4. `beat-2` (~25.0s – ~40.0s): Nhịp 2 — nhân vật mang tặng bạn bè (Thỏ tặng Dê con).
5. `beat-3` (~40.0s – ~55.0s): Nhịp 3 — món quà lan tỏa thành vòng tròn yêu thương (Dê tặng Hươu, Hươu đem tặng lại Thỏ).
6. `refrain` (~55.0s – ~68.0s): **CÂU LẶP XUẤT HIỆN TO, ĐỌC CHẬM** — Câu nói cốt lõi lặp lại đúng nguyên văn lần 2, chữ to nổi bật trên dải băng hoàng kim pastel, mời bé nhắc lại theo các bạn.
7. `moral` (~68.0s – ~80.0s+): **BÀI HỌC Ý NGHĨA** — Đúng 1 câu ý nghĩa (≤ 20 từ), hiển thị trang trọng giữ tối thiểu 3 giây + Khung credit (tên truyện, nguồn gốc bản kể, giấy phép bản quyền) + Lời chúc bé ngủ ngoan.

## Schema Dữ Liệu `data/story.json`
```json
{
  "title": "Củ Cải Trắng",
  "source": "Truyện dân gian VN – public domain, bản kể tự viết",
  "ageTarget": "3-5",
  "characters": [
    {
      "name": "Thỏ Trắng",
      "desc": "Bé thỏ trắng lông mềm, tốt bụng và hay quan tâm bạn bè",
      "color": "#FFFFFF",
      "accent": "#F8BBD0"
    }
  ],
  "refrain": "Trời lạnh rồi, mình cùng chia sẻ nhé!",
  "beats": [
    {
      "title": "Tìm thấy củ cải",
      "caption": "Tìm Thấy Củ Cải",
      "text": "May sao, Thỏ Trắng nhổ được hai củ cải ngọt. Thỏ reo lên: Trời lạnh rồi, mình cùng chia sẻ nhé!"
    },
    {
      "title": "Tặng bạn Dê con",
      "caption": "Tặng Bạn Dê Con",
      "text": "Thỏ mang củ cải sang nhà Dê con. Dê đi vắng, Thỏ liền để củ cải ngon lành trên bàn rồi vui vẻ về nhà."
    },
    {
      "title": "Vòng tròn yêu thương",
      "caption": "Vòng Tròn Yêu Thương",
      "text": "Dê con về thấy củ cải, lại mang tặng Hươu con. Hươu con lại mang đến tặng lại Thỏ Trắng lúc Thỏ đang ngủ say."
    }
  ],
  "moral": "Biết yêu thương và sẻ chia sẽ mang lại niềm vui cho tất cả mọi người.",
  "voice": {
    "engine": "vieneu",
    "voice": "Ngọc Linh",
    "tempo": 0.98
  },
  "music": {
    "tempo": 84,
    "key": "C major",
    "bed": "storybook-acoustic-lullaby"
  }
}
```

## Gate A — Kiểm Soát Cứng Trong Code (Throw Error)
Pipeline tự động chặn và ném lỗi (`throw Error`) nếu phát hiện bất kỳ vi phạm nào sau đây:
1. **Thiếu nguồn gốc (`source`):** Bắt buộc phải có nguồn và giấy phép bản kể (ví dụ: "Truyện dân gian VN – public domain, bản kể tự viết") tuân thủ Điều 27 Luật SHTT.
2. **Refrain lặp lại < 2 lần:** Câu lặp `refrain` phải xuất hiện tối thiểu 2 lần đúng nguyên văn trong timeline/voice để giữ chân bé 3–5 tuổi.
3. **Moral rỗng hoặc quá dài:** `moral` rỗng hoặc vượt quá 20 từ sẽ bị chặn ngay lập tức (bài học cho trẻ mầm non phải cô đọng, dễ hiểu).
4. **Caption cảnh on-screen > 6 từ:** Chữ hiển thị mỗi cảnh vượt quá 6 từ sẽ bị chặn (trẻ chưa biết đọc, không nhồi nhét chữ trên màn hình).
5. **Claim cấm:** Chặn tuyệt đối các cam kết vô căn cứ: `/(thông minh hơn|tăng IQ|chữa biếng ăn|chuyên gia khuyên dùng|\d+%\s*trẻ\s*em|phần\s*trăm\s*trẻ\s*em)/i`.
6. **CTA bán hàng / Link sản phẩm:** Chặn tuyệt đối mọi lời kêu gọi mua hàng hoặc chèn link sản phẩm trong video thiếu nhi: `/(mua ngay|đặt hàng|link bio|sản phẩm|giảm giá|khuyến mãi|shopee|lazada|tiktok shop)/i`.

## Tuân Thủ Quy Định Made-for-Kids & Pháp Lý
- **Gắn nhãn Made for Kids (COPPA):** Khi xuất bản lên YouTube/nền tảng, bắt buộc phải chọn "Nội dung dành cho trẻ em" (Made for Kids). Không gắn disclaimer "13+" để lách luật (FTC phạt tới 10 triệu USD nếu gắn nhãn sai).
- **Luật Trẻ Em Việt Nam:** Luật Trẻ em 2016 (Điều 6) và Luật Quảng cáo 2012 cấm lợi dụng hình ảnh trẻ em vì mục đích thương mại; Nghị định 38/2021 xử phạt 10–70 triệu đồng nếu vi phạm.
- **Âm lượng nhạc nền:** Nhạc nền có bản quyền license sạch, chỉnh âm lượng nhỏ hơn giọng đọc từ 12–18 dB (`musicDb: -14`), không gây giật mình cho trẻ.

## Điều Cấm Tuyệt Đối
- Không lấy tranh minh hoạ, bản dịch hoặc bản kể có bản quyền của tác giả khác khi chưa xin phép.
- Tuyệt đối không dùng nhân vật thương hiệu bản quyền (Disney, Pixar, Peppa Pig, Marvel, Doraemon...).
- Tuyệt đối không dùng hình ảnh trẻ em thật (kể cả ảnh có cha mẹ chụp) để tránh rủi ro bảo vệ dữ liệu trẻ em.
- Không đưa link tiếp thị liên kết, mã giảm giá hay lời kêu gọi mua sắm vào video.

## Lệnh Chạy Pipeline
```bash
# 1. Khởi tạo dự án mới từ skill
node ~/.claude/skills/agentvid-kids-story-9x16/scripts/new-project.mjs <project-dir> [--story=path/to/story.json]

# 2. Tạo giọng đọc kể chuyện AI (VieNeu local Ngọc Linh/Thanh Bình, tempo 0.98)
node scripts/generate-voiceover.mjs

# 3. Canh chỉnh timing từng từ (Faster-Whisper local)
node scripts/align-voiceover.mjs

# 4. Phối nhạc nền acoustic ru ngủ êm dịu
node scripts/compose-calm-bed.mjs

# 5. Dựng timeline chuyển cảnh êm dịu (fade & rise, không whip-pan)
node scripts/build-timeline.mjs

# 6. Render master video và kiểm tra chất lượng (Gate A, B, C)
node scripts/render-and-verify.mjs
```
