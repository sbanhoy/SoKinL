# B0b — hiệu chuẩn M3 làm người duyệt hình

**Câu hỏi cố định:** "ô nào KHÔNG phải mặt người nói (B-roll, thẻ đồ hoạ, màn hình)?"
Đáp án: nhãn hình của bộ kiểm (`do-duoc/<tag>_nhan_hinh.tsv`, do `do_broll.py` ghi). Không dùng M3, không dùng mắt DSH.

| nhóm | lưới | lần gọi | ô đúng | precision "khác" | recall "khác" | tỉ lệ bịa |
|---|---|---|---|---|---|---|
| Brooks | 6 | 12 | 68,06 % (98/144) | 0,750 | 0,542 | 0 % |
| v4 | 6 | 12 | 100 % (144/144) | 1,000 | 1,000 | 0 % |
| tổng | 12 | 24 | 84,03 % (242/288) | — | — | 0 % (0/24) |

Độ nhất quán 2 lần gọi: Jaccard 0,926 (Brooks) · 1,000 (v4). M3 **không bịa nhãn** lần nào (0/24), khác hẳn 2/2 lần bịa ở ảnh 1600 px ghi trong `03-giao-trinh.md`.

## Lưới sai nặng nhất

| lưới | ô đúng | chẩn đoán |
|---|---|---|
| L05 (Brooks ref_39) | 0/12 rồi 4/12 | M3 khai "khác" cho cả 6 ô có mặt người của một clip podcast (nữ + nam áo UCLA trước micro). Đây là ảo giác kiểu "có mặt người = người nói", đúng chiều ngược lại của luật. |
| L03 (Brooks ref_14) | 6/12 | M3 bỏ qua cả 6 ô "khác" (cảnh phim có mặt diễn viên đang uống rượu). Có mặt người nhưng KHÔNG nói → M3 xếp "nguoi-noi". |
| L06 (Brooks ref_57) | 6/12 | Cùng lỗi: cận mặt nữ đang nói trước micro bị xếp "khác" (6 ô), rồi 6 ô A-roll thật lại đúng. |
| L04 (Brooks ref_30) | 11/12 | Chỉ sai 1 ô: collage bài báo bị khai "khác" (đúng ra key ghi nguoi-noi — xem mục cuối). |

Nguyên nhân chung: M3 trả lời theo **cảnh có mặt người** chứ không theo **có đang nói**, và với cảnh phim/B-roll có diễn viên thì nó theo "có người = người nói". Đây là lỗi nội dung, không phải lỗi thị lực.

## Cảnh báo: chính đáp án của bộ kiểm có chỗ sai

14/288 ô (4,9 %) em nghi key sai, ghi ở `nghi-key-sai.tsv`. Kiểm chéo bằng biến thể Haar ngưỡng mặt 6 % (không sửa bộ kiểm): 6/72 ô Brooks đổi nhãn. Thêm nữa: trên đúng 14 ô em nghi, M3 nói ngược key 28/28 lượt — nhưng đó là thiên lệch chọn mẫu, em chọn ô vì M3 đã nói ngược, nên con số này chỉ để loại trừ khả năng M3 bịa, không phải bằng chứng key sai.
Bỏ 14 ô nghi ngờ: Brooks 80,17 %, v4 100 %, tổng 91,15 %.

Nói thẳng: **68 % của Brooks là sàn dưới, không phải số đúng thật của M3** — key Haar bỏ sót mặt người nói nhỏ/nghiêng. Nhưng ngay cả khi bù key, M3 vẫn sai ở L05 (nhầm hẳn một clip podcast 6 ô) và bỏ trắng 6 ô khác ở L03.

## Kết luận: CHƯA đủ tin ở mức gợi ý

Ngưỡng em dùng trước khi chạy (ghi trước, không sửa sau):
- **đủ tin làm điều kiện dừng**: ≥ 90 % ô đúng trên CẢ HAI nhóm, ≥ 6 lưới mỗi bên, và tỉ lệ bịa ≤ 5 %.
- **đủ tin ở mức gợi ý chỗ sửa**: ≥ 85 % ô đúng trên cả hai nhóm, không lần nào sai cả lưới.

Kết quả: v4 đạt 100 % nhưng Brooks chỉ 68 % (sàn dưới; 80,2 % nếu bỏ ô nghi) → **trượt cả hai ngưỡng**. Không dùng M3 làm điều kiện dừng. Dùng được để **chỉ chỗ cần soi lại** trên lưới dạng v4 (thẻ đồ hoạ rõ ràng), nhưng phải coi Brooks là vùng mù.
Cỡ mẫu nhỏ: 12 lưới, 24 lần gọi, một người dựng lưới, một bộ key. Chỉ đủ để đặt quy tắc, không đủ để chấm điểm M3.

## Soát của chỉ huy (04/12, em xem mắt L05 và L06)
- L06 cả 6 ô 9,0-11,5 s và L05 các ô 7,5-10,0 s đúng là người nói (cận mặt, phụ đề đang chạy). Key của bộ kiểm ghi "khac" là SAI: bộ dò mặt bỏ sót mặt to và mặt nghiêng, không chỉ mặt nhỏ như DSH viết. Ở các ô này M3 trả lời đúng, nên đoạn "L05/L06 M3 nhầm" ở trên bị đảo chiều.
- Ước lượng của em (chưa chạy lại script): nếu 14 ô nghi đều tính M3 đúng thì Brooks ≈ 112/144 = 77,8 %, vẫn dưới ngưỡng 85 %. Lỗi M3 thật còn lại chủ yếu ở L03 (cảnh phim có diễn viên không nói, M3 xếp người nói).
- Kết luận "chưa đủ tin" giữ nguyên, lý do đổi: một phần lớn sai số nằm ở key của bộ dò mặt, không ở M3.
