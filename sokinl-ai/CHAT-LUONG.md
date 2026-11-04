# Vì sao chất lượng tụt — đọc lại 2 zip gốc

Hai zip gốc không chỉ có script render. Mỗi kit còn `SKILL.md` + 9 tài liệu `references/` mô tả **cách viết nội dung**,
không phải chỉ cách bấm máy. Bản “luồng đơn giản” mới của SoKinL AI đã bỏ qua phần lớn các tài liệu đó — đó là lý do
video tự động trông “thô” hơn 2 video demo làm tay trước đây.

## Những gì 2 zip có mà luồng tự động đang bỏ qua

| # | Trong kit | Luồng tự động hiện tại | Hậu quả |
|---|---|---|---|
| 1 | `facts.md`: mỗi claim một dòng kèm nguồn, giá/số liệu ghi nguyên văn, cấm claim sức khoẻ (`evidence-discipline.md`) | sinh facts chung chung từ prompt | câu chữ không có “chất liệu thật”, dễ nói sai |
| 2 | Script 6–8 cảnh, **≤12 từ/dòng**, ~3,5 từ/giây, cảnh cuối `outro`, giá đọc bằng chữ | cắt prompt thành các mảnh theo dấu phẩy | câu vụn (“dân”, “trái”, “cây…”), không có mạch kể |
| 3 | `storyboard-reference.md`: cố định hook → label → 1–3 photo/illus → howto → tips → offer; giới hạn ký tự từng field; anchor phải là từ được đọc | dùng 4–5 scene type tối thiểu, không map ảnh theo ý nghĩa, không anchor | bố cục nghèo, chữ tràn, cảnh không khớp lời |
| 4 | Media craft: xem contact sheet, điền `data/media.json` “shows”, đặt focal point, chọn clip hero | chỉ liệt kê ảnh, không gán “ảnh nào cho cảnh nào” | ảnh hiện chưa đúng vai, crop xấu |
| 5 | `craft.md` / `director-mode.md`: nhịp cắt, ưu tiên hình ảnh thật, câu chữ bán hàng, style angle (kraft/gift/fresh) | không dùng | video mất “giọng” thương hiệu |
| 6 | `music-and-mix.md`: music plan theo style, fit beat grid, SFX cue, nhạc thấp hơn giọng 4–6 dB | copy một bed chung | nhạc không khớp nhịp, không có SFX điểm nhấn |
| 7 | `review-gates.md`: gate A **trước** voice/music, gate B trước render, reviewer khác người dựng, độ chặt cho bản bán demo | chỉ chạy report sau khi đã dựng, người dùng tự bấm duyệt | lỗi nội dung phát hiện muộn, phải dựng lại |
| 8 | Brand & setup: `brand.json`, logo/màu, voice preset theo vùng, style mặc định | dùng brand mặc định “Nhà vườn” của kit | video không mang tên sản phẩm/người bán |
| 9 | Snapshot review: `snapshots/` + contact sheet do người/agent xem trước render | mới chỉ hiện khung gần đây | ảnh bị cắt xấu/đè chữ dễ lọt |
| 10 | “Done when” + QC: 1080×1920, 30fps, −14 LUFS, peak ≤ −1 dBTP, không khung đen, nhạc 4–6 dB dưới giọng | giữ được phần máy (vì dùng đúng script kit) | máy ổn, **nội dung không ổn** |

## Kết luận

- Phần **máy** (voice, align, music, timeline, HyperFrames, gate, render, QC) vẫn dùng đúng script từ zip.
- Phần **nội dung** (facts → script → storyboard → media mapping) của kit vốn do **AI coding agent/người viết** đảm nhận.
  Luồng đơn giản thay bằng bộ sinh nháp deterministic từ prompt → nhanh nhưng không thể hay như bản viết tay.
- Vì vậy chất lượng tụt ở **nội dung + trình bày**, không phải ở bộ render.

## Cách lấy lại chất lượng

1. **Việc đang làm:** nhờ agent viết lại `data/facts.md`, `data/script.json`, `data/storyboard.json` theo đúng
   `references/storyboard-reference.md` của kit (6 cảnh, câu ≤12 từ, price đọc bằng chữ, ảnh gán đúng cảnh, hero clip).
2. Trong app: thêm **cảnh báo chất lượng** ở bước Nội dung (câu cụt, thiếu dấu kết câu, <3 từ, quá dài) và nhãn
   “bản nháp tự động” để không nhầm là bản hoàn chỉnh.
3. Với dự án thật: dùng tab **Bản nâng cao → Edit** để dán script/storyboard do agent viết, hoặc nhờ agent viết trực tiếp
   trong workspace (như cách 2 video demo trước đây được làm).
