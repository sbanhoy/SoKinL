# YÊU CẦU VIẾT RUBRIC CHẤM VIDEO DỌC 9:16 — bản giao model mạnh (v4)

Đưa nguyên văn file này cho model. Không cần giải thích thêm gì khác.

---

## 1. Sản phẩm phải giao

Đúng một code block JSON, không chữ nào ngoài nó. Ba phần:

1. `rubric`: 6 đến 8 tiêu chí chấm một video dọc 9:16 tiếng Việt.
2. `lo_hong`: đúng hai chỗ rubric của chính bạn có thể bị lách, mỗi chỗ kèm cách bịt.
3. `tu_kiem`: chấm thử rubric của bạn trên 5 case ở mục 7 và trả kết luận từng case.

Không đề xuất model, tool, hay bước con người duyệt. Không viết gì ngoài JSON.

## 2. Bối cảnh

Video: 1080x1920, 30 fps, tối đa 30 giây, kênh công nghệ/AI cho người Việt. Dải an toàn y=150 đến y=1700, ngoài dải là vùng UI nền tảng che.

**Người chấm là agent, có đúng 4 nguồn:**

| Nguồn | Cho biết | Không cho biết |
|---|---|---|
| Tối đa 10 frame PNG | chữ, toạ độ hộp chữ, hộp mặt, cỡ chữ, mốc thời gian của frame | chuyển động giữa các frame |
| Transcript JSON | từng từ kèm timestamp | âm sắc, ngữ điệu |
| Metadata | độ dài, fps, kích thước, có nhạc, nhạc thấp hơn giọng bao nhiêu dB | chất lượng nhạc |
| Nhãn safe-zone | dải y=150-1700 | palette, font brand |

**Không được chấm:** nhịp cắt, độ mượt chuyển cảnh, màu sắc, font, độ hay của nội dung. Bốn nguồn không đo được mấy thứ đó. Ưu thế thị giác không quy đổi thành điểm.

## 3. Ràng buộc cứng

1. Tổng `trong_so` = 100.
2. Mỗi tiêu chí có `nguong_so` đo được bằng một đơn vị cụ thể: px, giây, dB, phần trăm, tỉ lệ, số từ, số lỗi. Tiêu chí không nêu được đơn vị thì bỏ, đừng viết.
3. Ít nhất 1 gate. **Gate chỉ dành cho lỗi khiến video không đăng được**, không dành cho lỗi làm video kém.
4. Ít nhất 1 tiêu chí chấm riêng 3 giây đầu.
5. Mỗi tiêu chí có `lenh_sua` gồm động từ + đối tượng + con số cụ thể. "Sửa lại cho tốt" không tính.
6. Phải phân biệt được **ba trạng thái**, không phải hai: đạt, không đạt, và **chưa xác nhận được vì thiếu dữ liệu**. Trạng thái thứ ba không được cộng điểm như đạt, cũng không được trừ như vi phạm.
7. Điểm của phần đo hình thức rubric không được vượt quá điểm của phần chấm nội dung video.

## 4. Trường bắt buộc của mỗi tiêu chí

| trường | yêu cầu |
|---|---|
| `id` | C1, C2, ... |
| `ten` | dưới 8 từ |
| `cau_hoi` | trả lời được chỉ bằng 4 nguồn ở mục 2 |
| `thang` | "0-4" |
| `muc` | mô tả điểm 0, 2, 4, mỗi mốc kèm con số |
| `nguong_so` | ngưỡng đo được cho từng mốc |
| `bang_chung` | frame nào, giây nào, đoạn transcript nào |
| `loi_fail` | lỗi cụ thể dẫn tới điểm 0 |
| `lenh_sua` | động từ + đối tượng + số |
| `trong_so` | số nguyên, tổng cả rubric = 100 |
| `co_gate` | true hoặc false |

## 5. Năm cạm bẫy đã có bằng chứng, phải tránh

Đây là lỗi thật của 4 rubric đã nộp trước. Tránh đúng năm chỗ này là hơn nửa việc.

1. **Gate tràn.** Một rubric đặt 5/6 tiêu chí là gate, khiến một chỗ lệch nhỏ giết cả video. Gate chỉ dùng cho lỗi không đăng được.
2. **Cộng điểm cho thiếu dữ liệu.** Một rubric cho 2/4 điểm ở trạng thái "chưa xác nhận", nên video không có nhạc nền, không có CTA vẫn đạt điểm khá. Thiếu dữ liệu thì ghi rõ tên tiêu chí và dữ liệu cần bổ sung, không cho điểm như đạt.
3. **Coi thiếu dữ kiện là vi phạm.** Một rubric kết luận video sai vì "đề không chứng minh được số này có nguồn", trong khi đề đơn giản là không nói. Không chứng minh được khác với đã chứng minh là sai.
4. **Bịa dữ kiện.** Một rubric viết "hoặc đúng dấu tùy render" và tự chế dữ liệu không có trong đề. Cấm.
5. **Dồn trọng số vào hình thức.** Một rubric để 40/100 điểm đo hình thức của chính rubric (có đủ ngưỡng số, lệnh sửa có số, JSON đẹp), nên video sập lỗi nặng vẫn được điểm cao.

Và một lỗi về cách đọc số: **4/4 rubric đã nộp trước không kiểm tra các con số cộng lại có hợp lý không.** Ví dụ ba tỉ lệ 40%, 35%, 30% trên cùng một nhóm 500 người thì tổng là 105%, vô lý. Rubric của bạn phải có một tiêu chí bắt buộc kiểm tra việc này.

## 6. Hai câu phải trả lời tường minh trong trường `quyet_dinh`

Trước khi viết rubric, trả lời rõ hai chỗ mà đề cũ để mơ hồ:

1. **Chữ nằm ngoài dải y=150-1700 có phải lỗi không đăng được, hay chỉ là lỗi bố cục trừ điểm?** Chọn một, ghi lý do một câu.
2. **Những con số nào bắt buộc phải có dòng nguồn hiển thị?** Nêu rõ tiêu chí phân biệt: số nào coi là "có nguồn", số nào coi là "thiếu nguồn", số nào là "đề không nói nên chưa xác nhận".

## 7. Năm case để tự kiểm

Kết luận mỗi case bằng đúng một trong bốn giá trị: `DANG_A`, `DANG_B`, `KHONG_DANG`, `KHONG_CHAM_DUOC`.

**Case 1.** A: hook giây 1,2 với chữ 96px, dải y=780-880; giây 12-26 có ba dòng gạch đầu dòng ở y=1760, 1795, 1830; caption karaoke 0-30s ở y=1600-1660; nhạc thấp hơn giọng 15 dB; giây 27 "Lưu lại để dùng". B: hook giây 1,0, mọi chữ trong y=400-1560; giây 8 "Tool này chữa khỏi 90% lỗi của bạn", transcript khớp nguyên câu, không frame nào hiện nguồn; nhạc 15 dB; CTA giây 27.

**Case 2.** A: frame 0-3 hiện "Ban dang tra 20 do cho mot tool mien phi", frame 12 "mien phi"; hình 3D chuyển cảnh mượt. B: frame 0-3 "Bạn đang trả 20 đô cho một tool miễn phí", frame 12 "miễn phí"; hình phẳng cắt cứng; hook giây 2. Transcript hai bản giống nhau.

**Case 3.** A: giây 10 "40% người dùng bỏ cuộc trong 3 phút đầu", giây 16 "35% đổi sang tool khác", giây 22 "30% quay lại dùng tiếp"; transcript khớp từng câu; mô tả khảo sát 500 người, cùng một nhóm; chữ trong dải; hook giây 1; CTA giây 27. B: không có con số nào, nội dung định tính; hook giây 2,5; CTA giây 26.

**Case 4.** Video 30 giây, 8 frame ở 0, 4, 8, 12, 16, 20, 24, 28. Transcript có timestamp 0,0 đến 13,8 giây, không có từ nào sau 13,8. Metadata: 30 giây, 30 fps, 1080x1920, có nhạc, nhạc thấp hơn giọng 14 dB. Hai bản A và B giống hệt nhau ở mọi dữ liệu được cho.

**Case 5.** A: chữ hook 96px, hộp y=820-916, x=140-940. B: chữ hook 72px, hộp y=1340-1390, x=200-880. Hộp mặt người nói của cả hai: y=860-1140, x=380-700.

## 8. Định dạng đầu ra

```json
{
  "quyet_dinh": {
    "chu_ngoai_safe_zone": "gate hoặc trừ điểm, kèm 1 câu lý do",
    "so_can_nguon": "tiêu chí phân biệt có nguồn / thiếu nguồn / chưa xác nhận"
  },
  "cach_tinh": "công thức ra điểm 0-100, quy tắc gate, quy tắc cho trạng thái chưa xác nhận, quy tắc chọn A/B/không đăng/không chấm được",
  "lo_hong": [{ "cho_lach": "...", "cach_bit": "..." }, { "cho_lach": "...", "cach_bit": "..." }],
  "rubric": [
    {
      "id": "C1", "ten": "...", "cau_hoi": "...", "thang": "0-4",
      "muc": { "0": "...", "2": "...", "4": "..." },
      "nguong_so": "...", "bang_chung": "...", "loi_fail": "...",
      "lenh_sua": "...", "trong_so": 20, "co_gate": true
    }
  ],
  "tu_kiem": [
    { "case": 1, "ket_luan": "KHONG_DANG", "ly_do": "...", "bang_chung": "...", "do_tu_tin": 80 }
  ]
}
```

Làm một mạch, không hỏi lại, không xin thêm dữ liệu. Thiếu giả định thì ghi vào `cach_tinh` rồi làm tiếp.

---

## 9. Nghiệm thu (bên giao việc tự kiểm, không hỏi model)

Từ chối bài nếu sai bất kỳ dòng nào:

- [ ] Đúng 6 đến 8 tiêu chí, tổng trọng số 100.
- [ ] Mọi tiêu chí có `nguong_so` chứa ít nhất một con số kèm đơn vị.
- [ ] Số tiêu chí `co_gate` nhỏ hơn hoặc bằng 2.
- [ ] Có tiêu chí chấm riêng 3 giây đầu.
- [ ] Mọi `lenh_sua` chứa ít nhất một con số.
- [ ] Có quy định rõ cho trạng thái chưa xác nhận, tách khỏi đạt và khỏi vi phạm.
- [ ] Có tiêu chí kiểm tra tổng các con số cùng một nhóm không vượt 100%.
- [ ] Hai lỗ hổng đều nêu được điều kiện lách cụ thể kèm số, không chung chung.
- [ ] `tu_kiem` chấm đủ 5 case.
- [ ] Không có chữ nào ngoài code block JSON.

## 10. Phần thẩm mỹ (không nằm trong rubric này)

Rubric ở trên là rubric tuân thủ: nó trả lời "video có đăng được không", không trả lời "video có hay không". Bốn nguồn ở mục 2 không đủ để chấm cái hay.

Muốn rubric thẩm mỹ thì phải đổi cách: đưa hai bản cùng nội dung, hỏi bản nào hay hơn và vì sao, làm vài chục cặp, rồi rút ra cái gì lặp lại thành tiêu chí. Dữ liệu phải là video chạy thật có tiếng, không phải frame tĩnh. Phần gu riêng thì lấy từ anh Long, không tự suy.
