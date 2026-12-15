# FORMAT CARD — Face-off (9:16)

## Khi dùng
Hai lựa chọn/hai bên cần so sánh theo **3 tiêu chí đo hoặc đối chiếu được** (template hiện cố định 3), có kết luận rõ cho người xem. Ví dụ: 5G vs 6G, CapCut vs Premiere, cloud vs on-prem, A vs B.

## Không dùng khi
- Không có 2 bên rõ ràng.
- Không có tiêu chí nào kiểm chứng/đối chiếu được.
- Chủ đề kể chuyện/bán hàng → dùng kit.

## Thông số
- **Thời lượng:** 35–45s (mục tiêu 40s).
- **Cấu trúc 5 phần:** Hook (0–4s) → Định nghĩa A (~5s) → Định nghĩa B (~6s) → Bảng tiêu chí (~16–18s) → Insight + CTA (~7s).
- **Số tiêu chí:** **3** (template hiện cố định 3 rows; 4 rows là future work). Mỗi tiêu chí 1 dòng, so 2 bên.
- **Voice:** 1 giọng, câu ngắn; tổng 120–160 từ.
- **Caption:** Tahoma, ≤7 từ/cụm, highlight từ khoá.
- **Nhạc:** bed ambient/CC0, thấp hơn voice 12–18 dB.

## Beat & visual
| Beat | Nội dung | Visual |
|---|---|---|
| Hook | Câu hỏi + 2 bên + "chọn cái nào?" | 2 plate nghiêng + VS medallion; header tiêu đề hiện rồi ẩn |
| A | Bên A là gì, dùng được ngay hay chưa | Plate A + định nghĩa + chip |
| B | Bên B là gì, đang ở giai đoạn nào | Plate B + định nghĩa + chip |
| Criteria | 3 tiêu chí; bars fill theo voice | Segmented meters A/B, hàng hiện đủ structure từ đầu, bar fill dần |
| Insight | 1 câu kết luận "đắt" + timeline mốc | Statement lớn + 3 mốc thời gian |
| CTA | Người xem làm gì | Logo + câu CTA + nguồn |

## Content bắt buộc
- **1 insight** ở phần kết: không phải "A hơn B" mà là "vì sao điều này thay đổi quyết định của bạn".
- Low-tech: giải thích mỗi tiêu chí bằng hệ quả đời thường (nhanh hơn để làm gì? trễ thấp để làm gì?).
- High-tech: ít nhất 1 điểm không hiển nhiên (trade-off, điều kiện, thời điểm).
- Số liệu: ghi rõ là **yêu cầu/tiêu chuẩn** hay **thực tế**; nếu chưa có số chính thức thì ghi "chưa chốt" — không bịa.

## Dữ liệu template
`data/video.json` với `format: "faceoff"`, các nhánh `content.faceoff.*` gồm `hook`, `definitions[2]`, `criteria.rows[3]`, `insight`, `cta`. Voice trong `lines` + scene ids: `hook, five, six, criteria, insight, cta`.
Schema chi tiết: `template/data/video.example.faceoff.json` + `template/README.md`.

## Acceptance (5 câu — phải trả lời CÓ)
1. Người xem hiểu **2 bên khác nhau ở đâu** trong 5s đầu?
2. Có ít nhất **1 insight** mà không phải ai cũng biết?
3. Người low-tech giải thích lại được bằng lời của họ?
4. Người high-tech thấy có thông tin **không hiển nhiên**?
5. Mọi claim chính có nguồn + đúng bản chất (yêu cầu vs thực tế)?

## Lỗi thường gặp
- 3 tiêu chí chỉ là định nghĩa lại tên gọi → fact dump.
- Bars vẽ số liệu không có nguồn → cấm.
- Định nghĩa quá dài, thuật ngữ không giải thích → low-tech bỏ.
- Kết luận "tùy nhu cầu" mà không đưa ra tiêu chí quyết định → vô ích.
