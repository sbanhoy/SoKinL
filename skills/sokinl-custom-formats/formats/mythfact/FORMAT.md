# FORMAT CARD — Myth vs Fact (9:16)

## Khi dùng
Bẻ **2 hiểu lầm phổ biến** (template hiện cố định 2) bằng sự thật có nguồn; mỗi cặp myth → fact rõ ràng. Phù hợp chủ đề công nghệ/sức khoẻ/tài chính cơ bản (lưu ý claim pháp lý/y tế phải có chuyên gia).

## Không dùng khi
- Hiểu lầm không phổ biến hoặc không có nguồn đính chính.
- Vấn đề nhiều chiều, không thể nói "đúng/sai" rõ.
- Cần so sánh 2 lựa chọn → dùng Face-off.

## Thông số
- **Thời lượng:** 20–30s (mục tiêu 24s).
- **Cấu trúc:** **2 cặp** Myth → Fact (template hiện cố định 2 pairs; 1 pair là future work); mỗi cặp ~9–11s; CTA ~3–4s.
- **Voice:** 1 giọng, câu ngắn; 70–110 từ.
- **Caption:** Tahoma, ≤7 từ/cụm, highlight từ khoá.
- **Visual:** MYTH outline amber + gạch ngang + BUSTED; FACT card viền mint + source; timeline/date hoặc chips cho dữ kiện.

## Beat & visual
| Beat | Nội dung | Visual |
|---|---|---|
| Myth 1 | Câu hiểu lầm | MYTH + trích dẫn + gạch ngang + BUSTED |
| Fact 1 | Sự thật + nguồn | FACT + fact card + mốc/date |
| Myth 2 (tuỳ) | Hiểu lầm thứ 2 | như Myth 1 |
| Fact 2 (tuỳ) | Sự thật + chi tiết | FACT + chips/6 nhóm... |
| CTA | Hiểu đúng trước khi… | Logo + câu CTA + nguồn |

## Content bắt buộc
- Mỗi myth phải là câu **nhiều người thật sự tin**, không phải bịa "người ta nói".
- Fact phải có **nguồn chính thức** + ngày đọc; nếu mốc thời gian là dự kiến, ghi "dự kiến".
- Tránh "đúng/sai" tuyệt đối khi nguồn còn mơ hồ; dùng "chưa có bằng chứng/sẽ tuỳ".
- Low-tech: giải thích thuật ngữ trong fact bằng ví dụ.
- High-tech: fact phải có **hệ quả/trade-off**, không chỉ định nghĩa.

## Dữ liệu template
`data/video.json` với `format: "mythfact"`, `content.mythfact.pairs[2]` (myth, fact, factType date/chips), `cta`. Voice scene ids: `myth1, fact1, myth2, fact2, cta`.
Schema chi tiết: `template/data/video.example.mythfact.json` + `template/README.md`.

## Acceptance (5 câu — phải trả lời CÓ)
1. Myth có phải điều người xem **thật sự đang tin**?
2. Fact có nguồn chính thức + ngày đọc?
3. Người low-tech hiểu **vì sao** myth sai, không chỉ biết nó sai?
4. Người high-tech thấy fact có **hệ quả đáng kể**?
5. CTA rõ người xem nên làm gì tiếp?

## Lỗi thường gặp
- Myth tự tạo (strawman) để dễ bẻ.
- Fact chỉ là định nghĩa lại, không có bằng chứng.
- Dùng "sẽ thay thế hoàn toàn" trong khi nguồn nói "dự kiến/đang nghiên cứu".
- BUSTED quá sớm trước khi người xem kịp đọc myth.
