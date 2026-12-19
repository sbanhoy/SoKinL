# Rule Book · Checklist QA đo được (Q01–Q34)

**Áp cho:** nghiệm thu P3/P5, mọi skill con có hình.
> Tách nguyên văn từ `skill_knowledge/Rule Book.md` ngày 18/12/2026 (anh Long gật); bản đủ cũ: `_lich-su/Rule Book.truoc-tach-1812.md`. Thứ tự ưu tiên, quy ước, mã cảnh: `rule-book/0-chung.md`.

## 8. Checklist QA đo được

Kiểm trên 12 khung (0,2 s · 0,6 s · mỗi lần đổi người nói · mỗi cảnh toàn màn hình · mỗi cảnh có khung chọn/chữ sau chủ thể · 2 màn chữ dày nhất · khung cuối) + số liệu từ file dựng. "Máy" = kiểm được bằng script; "Mắt" = soi ảnh.

| # | Điều kiểm | Cách | Ngưỡng |
|---|---|---|---|
| Q01 | Kích thước, tốc độ khung | Máy (ffprobe) | 1080×1920, 30 khung/giây, H.264 |
| Q02 | Thời lượng | Máy | 35–60 s (hoặc số anh chốt) |
| Q03 | Không chữ trong 90 px mép trái/phải | Máy (hộp bao lớp chữ) | 0 vi phạm, trừ phần tử gắn cờ `bleed` |
| Q04 | Không chữ trong 180 px trên, 240 px dưới | Máy | 0 vi phạm |
| Q05 | Chữ lời nói A-roll trong Y 44–66 % | Máy | 100 % khối |
| Q06 | Thẻ tên trong Y 63–75 %, mép trái X 86 px ± 10 | Máy | đạt |
| Q07 | Mỗi người nói đúng 1 thẻ tên, hiện 2,5–3,5 s | Máy | đạt |
| Q08 | Mỗi khối ≤ 6 từ (≤ 7 tiếng Việt), ≤ 3 dòng | Máy | 100 % khối |
| Q09 | Mỗi khối ≤ 1 cụm nhấn, cụm nhấn ≤ 3 từ (≤ 4 tiếng) | Máy | 100 % khối |
| Q10 | Font-size nhỏ nhất | Máy | ≥ 26 px |
| Q11 | Số họ font | Máy (liệt kê font trong dự án) | ≤ 2 (+1 mono cho thẻ tên/nhãn) |
| Q12 | Màu đồ hoạ tự vẽ chỉ gồm 4 token (± đổi độ trong suốt) | Máy (liệt kê mã màu trong mã nguồn) | 0 màu lạ, trừ màu phụ L12 đã khai |
| Q13 | Diện tích màu nhấn trên khung A-roll | Máy (đếm điểm ảnh gần `ACCENT_*` trên 12 khung) | ≤ 5 % mỗi khung A-roll; ≤ 8 % trung bình |
| Q14 | Tỉ lệ A-roll / B-roll+ảnh / toàn màn hình | Máy (cộng thời lượng theo mã cảnh) | 50–62 / 20–36 / 12–22; A-roll ≥ 45 % |
| Q15 | A-roll cùng cỡ khung liên tục | Máy | ≤ 4,5 s |
| Q16 | Khoảng không có mặt người nói | Máy | ≤ 6 s |
| Q17 | Tỉ lệ cắt cứng | Máy | ≥ 85 % điểm cắt |
| Q18 | Chuyển cảnh có hiệu ứng (nhoè hai đầu, hình khối) | Máy | ≤ 2 lần |
| Q19 | Độ lệch chữ – tiếng (mốc vào của từng từ so với transcript) | Máy | −100 … +100 ms; trung vị ≤ 0 |
| Q20 | Khoảng có lời mà không có chữ | Máy | ≤ 1,5 s (trừ ngoại lệ N04) |
| Q21 | Mỗi cảnh không phải BODY có cột "lý do" trong bản kế hoạch | Máy | 100 % |
| Q22 | Chính tả chữ trên màn hình so với bản kế hoạch đã duyệt; đủ dấu tiếng Việt, không ô vuông/dấu lệch font | Máy + Mắt | 100 % |
| Q23 | Chữ không che mặt: mép trên khối chữ thấp hơn cằm ≥ 40 px | Mắt (12 khung) | đạt |
| Q24 | Tương phản chữ/nền tại chỗ đặt chữ | Máy (lấy mẫu nền sau chữ) | chữ dẫn ≥ 7:1; chữ nhấn màu ≥ 4,5:1 |
| Q25 | Không viền chữ, không hộp phụ đề, không bóng cứng | Máy (thuộc tính lớp chữ) | 0 |
| Q26 | Mọi cảnh minh hoạ có chuyển động trôi tới hết cảnh | Máy (so 2 khung cách 0,5 s) | khác nhau > 0,5 % điểm ảnh |
| Q27 | Cảnh toàn màn hình: nền tối `WARM_BLACK` + quầng `ACCENT_DARK` + 1 lớp chiều sâu; nền sáng ≤ 2 cảnh có ghi lý do | Máy + Mắt | đạt |
| Q28 | Mọi số trên màn hình có trong lời nói hoặc trong `SOURCES.md` | Máy (đối chiếu) | 100 % |
| Q29 | Mọi clip/ảnh/logo có dòng trong `SOURCES.md` (nguồn, license, ngày lấy) | Máy | 100 % |
| Q30 | Không có nhận diện kênh nguồn (tên kênh, "Comment …", thẻ kết của họ) | Mắt | 0 |
| Q31 | Chữ sau chủ thể: bị che ≤ 30 %, viền tách nền sạch | Mắt | đạt |
| Q32 | Da người nói: không cháy sáng, không mịn giả, mặt là vùng sáng nhất | Mắt (1 khung cận) | đạt |
| Q33 | Số giọng chữ: ≤ 4 cả video, ≤ 2 mỗi cảnh | Máy | đạt |
| Q34 | Kết: có thẻ CTA của anh dài 2,0–3,0 s, dùng đúng token + font + nền của video (T07); nội dung CTA khớp bản kế hoạch; không thẻ kết của kênh khác | Máy + Mắt | đạt |
