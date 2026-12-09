# Content playbook — insight-first cho Face-off & Myth vs Fact

> Đọc bắt buộc trước khi viết `data/video.json`. Mục tiêu: không lặp lỗi "fact dump" của 2 video 5G/6G đầu tiên — nhịp/visual ổn nhưng nội dung làm **low-tech không hiểu, high-tech thấy hiển nhiên**.

## 0. Chẩn đoán lỗi cũ (case study 5G vs 6G, 2026-10-23)

Hai video đầu đã:
- Liệt kê định nghĩa, 3 tiêu chí, mốc thời gian — **đúng facts nhưng không có insight**.
- Low-tech xem: "5G/6G là gì, 20 Gbps, 12/2028" → không biết **liên quan gì đến mình**.
- High-tech xem: "20 Gbps là yêu cầu IMT-2020, 3GPP freeze 2028" → **đều đã biết**, không có gì mới.
- Kết luận "6G chưa phải để chọn, là để chuẩn bị" — đúng nhưng **không đưa ra tiêu chí quyết định** cho ai, khi nào.

**Cách sửa đúng:** không thêm facts; thêm **insight + hệ quả + tiêu chí hành động**. Xem mục 2.

## 1. Ba câu hỏi trước khi viết bất kỳ chữ nào

1. **Người xem đổi gì sau khi xem?** (quyết định mua/không mua, chờ/không chờ, hiểu một rủi ro, tránh một lỗi). Nếu không trả lời được → chưa làm video.
2. **Điều gì ít người biết?** (non-obvious). Nếu ai cũng biết → không phải insight, chỉ là định nghĩa.
3. **Câu nào low-tech kể lại được cho bạn bè?** (1 câu, không thuật ngữ). Nếu không có → viết lại.

## 2. Insight-first: công thức ISA

Mỗi video phải có:
- **I — Idea:** 1 ý duy nhất, viết được trong 1 câu.
- **S — Surprise:** 1 điều làm người xem "à, ra thế" (không phải số liệu khô).
- **A — Action:** 1 việc người xem làm/không làm sau khi xem.

### Ví dụ sửa từ 5G/6G (dùng làm prompt mẫu, không bắt buộc dùng lại)

**Insight tốt hơn:** "6G không phải '5G nhanh hơn' cho điện thoại của bạn — nó là hạ tầng cho máy cảm biến, robot và AI. Với người dùng điện thoại, 5G hôm nay là đủ; với doanh nghiệp làm nhà máy/robot, mốc 2028 mới là thứ cần theo dõi."

- Low-tech hiểu: "Giống đường cao tốc mới cho xe tự lái; xe của mình vẫn chạy đường hiện tại."
- High-tech thấy mới: "6G là hạ tầng cho AIAC/ISAC, không phải băng thông cho TikTok."
- Action: "Nếu mua điện thoại hôm nay, không cần chờ 6G; nếu làm nhà máy, đưa 6G vào kế hoạch 2028–2030."

## 3. Dual-track audience (low-tech + high-tech)

| Track | Ai | Cách viết |
|---|---|---|
| **Main** (60–70%) | Low-tech | 1 thuật ngữ mới / 10s; giải thích ngay bằng ví dụ đời thường; hệ quả "bạn sẽ thấy gì" |
| **Nerd note** (30–40%) | High-tech | 1 dòng "vì sao điều này khó/đáng chú ý": trade-off, điều kiện, điều ít người nói; số liệu có ngữ cảnh |

Quy tắc:
- Không giả định người xem biết acronym. Nếu dùng, nói kèm nghĩa: "AIAC — AI và truyền thông tích hợp".
- Không hạ thấp low-tech; không chiều high-tech bằng jargon.
- Mỗi video chỉ cần **1 nerd note**, không nhồi.

## 4. "So what?" ladder

Viết mỗi fact thành 3 tầng:
1. **Fact:** "6G = IMT-2030, đang chuẩn hoá."
2. **Consequence:** "Chuẩn chưa chốt → chưa có thiết bị đại chúng, chưa có giá."
3. **Decision:** "Nên: không chờ 6G để mua điện thoại; nên: theo dõi mốc 2028 nếu làm B2B."

Nếu chỉ có tầng 1 → fact dump.

## 5. Chọn tiêu chí (Face-off)

Tiêu chí phải **giúp ra quyết định**, không phải thông số cho vui:
- Tốt: "Dùng được ngay hay phải chờ?", "Chi phí chuyển đổi", "Ai hưởng lợi rõ nhất?", "Rủi ro nếu chọn sai".
- Kém: "Băng tần", "số lượng thiết bị", "tốc độ lý thuyết" — trừ khi nó trực tiếp đổi quyết định.
- Với mỗi tiêu chí, trả lời: "Nếu tiêu chí này cao/thấp, người xem nên làm gì khác?"

## 6. Script templates

### Face-off (35–45s)
```
Hook: "<A> và <B> khác nhau ở đâu? Có cần chờ <B> không?"
Def A: "<A> là <định nghĩa 1 câu>. <Hệ quả đời thường>."
Def B: "<B> là <định nghĩa 1 câu>. <Nó đang ở giai đoạn nào>."
Criteria: "<Tiêu chí 1>: <A>... <B>..."; ... (3 tiêu chí)
Insight: "Điều ít người để ý: <surprise>."
Action: "Nếu <tình huống A> → <làm gì>; nếu <tình huống B> → <làm gì>."
```
Bắt buộc có **2 nhánh hành động** (không chỉ "tùy nhu cầu").

### Myth vs Fact (20–30s)
```
Myth: "Nhiều người nghĩ <myth>."
Fact: "Nhưng <fact + nguồn>."
Why: "<vì sao myth sai — hệ quả/điều kiện>."
Myth 2 (nếu có): "<myth 2>."
Fact 2: "<fact 2 + nguồn>."
Action: "Hiểu đúng trước khi <quyết định>."
```
Fact phải nói **"vì sao"**, không chỉ "đúng là...".

## 7. Source rules

- Mỗi claim chính: 1 nguồn chính thức (ITU, 3GPP, nhà sản xuất, cơ quan nhà nước, paper peer-reviewed) + URL + ngày đọc.
- Phân biệt rõ:
  - **Yêu cầu/tiêu chuẩn** (VD: 20 Gbps là yêu cầu IMT-2020) ≠ **thực tế** (tốc độ người dùng).
  - **Dự kiến** (3GPP freeze 12/2028) ≠ **đã xảy ra**.
  - **Mục tiêu nghiên cứu** ≠ **tính năng đã có**.
- Không dùng số liệu từ blog không nguồn; không tự suy ra "gấp X lần" nếu nguồn không nói.
- Nếu thiếu số: nói "chưa có số chốt" — đó cũng là thông tin.

## 8. Caption / voice

- Voice: câu ≤20 từ; mỗi câu 1 ý; tránh đọc dấu ngoặc, acronym liên tiếp.
- Caption: ≤7 từ/cụm, highlight từ khoá; không che mặt/sản phẩm.
- Low-tech: caption có thể giải thích thêm thuật ngữ bằng 2–3 từ.

## 9. Acceptance card (5 câu CÓ/KHÔNG)

1. Có **1 insight** không phải định nghĩa?
2. Low-tech kể lại được bằng 1 câu không thuật ngữ?
3. High-tech thấy **1 điều không hiển nhiên**?
4. Có **hành động cụ thể** (2 nhánh) không?
5. Mọi claim chính có nguồn + đúng bản chất (yêu cầu vs thực tế, dự kiến vs đã xảy ra)?

Chỉ cần 1 câu KHÔNG → quay lại viết content, chưa render.

## 10. Test nhanh trước khi render

- **Mom test:** đưa 1 câu insight cho người không làm tech; họ có hỏi "vậy tôi nên làm gì?" không?
- **Expert test:** đưa cho người trong ngành; họ có nói "cái này ai chẳng biết" không? Nếu có → thêm trade-off/điều kiện.
- **Scroll test:** đọc caption liên tiếp (không xem hình) có thành 1 câu chuyện không?
