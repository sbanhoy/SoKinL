# Option "có so sánh đối thủ" — thiết kế + hàng rào pháp lý

- nguồn: ý anh Long 2026-11-01 (nhánh từ kit saas-demo: kit hiện tại chỉ nói về sản phẩm mình,
  thiếu vế "so với cái rẻ hơn đang bán tràn lan").
- trạng thái: **đề xuất — chờ anh duyệt** (đổi hành vi kit + rủi ro pháp lý).

## 1. Ý tưởng gốc (đúng hướng)
Ví dụ farm-market bán mật ong: thay vì chỉ khoe hủ mật ong nhà mình, thêm 1 đoạn **đối chứng**:
người mua đang gặp loại mật giá rẻ tràn sàn, review 1 sao phản ánh gì → từ đó làm rõ tiêu chí phân biệt
(màu, độ sệt, mùi, giấy kiểm nghiệm). So sánh là khuôn nội dung mạnh: nó trả lời câu "vì sao đắt hơn".

## 2. Hàng rào bắt buộc (không thể bỏ)
1. **Không nêu tên shop/người bán/người mua.** Không username, avatar, tên thật → nếu cần ảnh review thì che hết.
2. **Không dùng từ buộc tội**: "lừa đảo", "hàng giả", "độc hại" — trừ khi có kết luận của cơ quan có thẩm quyền
   hoặc giấy giám định, và dẫn được nguồn. Mặc định dùng ngôn ngữ mô tả: "review phản ánh…", "không khớp mô tả".
3. **Không dùng logo/nhãn/ảnh sản phẩm đối thủ** → dùng đồ hoạ ẩn dụ do mình dựng.
4. **Không scrape sàn**. Ảnh chụp review do anh cung cấp hoặc API chính thức; ghi ngày truy cập.
5. **Disclosure trên video**: "so sánh dựa trên review công khai ngày DD/MM".
6. **Claim về sản phẩm mình chỉ dùng số kiểm được** (giấy kiểm nghiệm, chứng nhận, quy trình) — không "tốt hơn 10x".
7. **Không so sánh giá trực tiếp** với một listing cụ thể (dễ thành công kích thương mại + sai lệch thời điểm).

## 3. Thiết kế option
```
compare: {
  enabled: false,          // default tắt
  mode: "implicit",        // implicit = chỉ tiêu chí; named = có nêu loại hàng (vẫn cấm nêu shop)
  evidence: [],            // ảnh review đã ẩn danh + ngày + sàn
  claims: []               // câu claim đã qua gate kiểm chứng
}
```
Khi bật: thêm **1 segment 5–8s** vào kit đang dùng (không đẻ kit mới): câu hỏi → 2–3 mảnh bằng chứng ẩn danh
→ tiêu chí khác biệt (3 gạch đầu dòng) → chốt "tự kiểm chứng".

## 4. Ai làm gì
- Chọn góc so sánh + viết claim: **model tư duy cao** (Gemini high qua `gem-task`), có `facts.md` bắt buộc.
- Gate bắt buộc trước render: script check từ khoá cấm (§2.2) + check PII + check disclosure + check nguồn có ngày.
- DSH soi frame + đọc script lần cuối; **anh duyệt** trước khi đăng vì rủi ro pháp lý.

## 5. Việc trước mắt
1. Viết `tools/kit-gate/claim-gate.py`: chặn từ buộc tội khi thiếu `evidence.type=authority`,
   chặn username/handle pattern, bắt buộc có `source_date` + disclosure.
2. Thêm `compare` vào schema kit (chưa bật) + 1 mẫu demo mật ong để anh xem.
3. Chỉ mở cho farm-market + product-promo; kit tin tức không dùng option này.
