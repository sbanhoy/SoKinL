# YÊU CẦU VIẾT RUBRIC THẨM MỸ — video dọc 9:16 (v1)

Đưa nguyên văn cho model mạnh. Không cần giải thích thêm.

Khác rubric tuân thủ ở chỗ: rubric tuân thủ trả lời "video có đăng được không", cái này trả lời "video có hay không". Hai thứ chấm khác nguồn, khác thang, không gộp.

---

## 1. Nguyên tắc gốc, phải đọc trước khi viết

Không có thẩm mỹ tuyệt đối. Không được hỏi "video này mấy điểm đẹp" rồi trả một con số, vì mọi thang như vậy đều là bịa.

Thẩm mỹ chỉ chấm được theo hai cách, và rubric của bạn phải phục vụ cả hai:

| Cách | Câu hỏi | Chấm bằng gì |
|---|---|---|
| Tuyệt đối | Video này có đủ tay nghề không | Thang đo đại diện, chấm từng tiêu chí |
| So cặp | Bản nào hay hơn | Chọn A hoặc B, không cho điểm |

Cách tuyệt đối dùng để tự động hoá. Cách so cặp dùng để hiệu chuẩn lại cách tuyệt đối. Một rubric chỉ có cách tuyệt đối sẽ trôi khỏi cảm nhận thật sau vài tháng.

## 2. Nguồn dữ liệu được dùng

Rubric tuân thủ chỉ có 10 frame tĩnh. Thẩm mỹ cần nhiều hơn. Rubric của bạn được phép yêu cầu:

| Nguồn | Trích bằng gì | Cho biết |
|---|---|---|
| Chuỗi frame 2-4 fps (30-120 frame) | `ffmpeg -vf fps=4` | chuyển động, nhịp, thay đổi bố cục |
| Mốc cắt cảnh | `ffmpeg -vf scdet` | số shot, độ dài shot, nhịp cắt |
| Năng lượng chuyển động theo thời gian | `tools/kit-gate/qc-motion-energy.mjs` | cảnh có động thật hay đứng yên, chỗ nào phẳng |
| Mật độ thị giác mỗi frame | `tools/kit-gate/qc-frames.py` | bbox nội dung, độ tương phản thô |
| Bảng màu | `design-dna/scripts/measure-colors.mjs` | số màu chủ đạo, tỷ lệ diện tích, độ bão hoà |
| Transcript từng từ | JSON có timestamp | nhịp lời, chỗ ngắt, mật độ từ |
| Âm thanh | `ffmpeg -af ebur128,loudnorm` | loudness LUFS, nhạc so với giọng, chỗ im lặng |
| Timeline nguồn (nếu có) | `data/timeline.json`, `script.json` | easing, thời lượng animation, ý đồ dựng |

Nếu một tiêu chí không trích được bằng mấy công cụ trên thì đừng viết tiêu chí đó. Thẩm mỹ không đo được bằng cảm nhận của chính bạn.

## 3. Ràng buộc cứng

1. Tổng `trong_so` = 100.
2. **Không có gate.** Thẩm mỹ không bao giờ chặn đăng. Video xấu vẫn đăng được. Chỉ dùng gate khi video không thể phát.
3. Mỗi tiêu chí có `nguong_so` kèm đơn vị, và `do_bang` ghi rõ trích bằng công cụ nào ở mục 2.
4. Điểm 0, 1, 2, 3, 4 phải mô tả được trạng thái nhìn thấy, không phải cảm giác ("chuyển cảnh gãy" viết thành "2 kiểu chuyển khác nhau trong 0,5 giây").
5. Cấm dùng các từ: hài hoà, chuyên nghiệp, cuốn hút, cảm xúc, ấn tượng, bắt mắt, mượt mà, đẹp. Đây là thứ thang điểm không đo được, và model nào dùng thì đang chấm bằng cảm giác.
6. Trọng số lớn nhất phải thuộc nhóm đo nhịp và cấu trúc (cắt cảnh, năng lượng chuyển động, mật độ ý), không thuộc nhóm màu sắc và chữ.
7. Phải khai rõ phần nào rubric này **không** chấm được, để người đọc không tưởng nó chấm hết.

## 4. Mười nhóm tiêu chí phải có

Đây là các chiều thẩm mỹ đo được của video dọc. Được gộp hoặc tách, nhưng phải phủ đủ mười nhóm.

| # | Nhóm | Ngưỡng tham chiếu | Đo bằng |
|---|---|---|---|
| 1 | Nhịp cắt | shot trung bình 1,2-2,5 giây; không shot nào >4 giây trừ talking-head có chữ động; số shot ≥ thời lượng / 2,5 | scdet |
| 2 | Năng lượng chuyển động có nhịp | mỗi cảnh ≥2 đỉnh động; không đoạn phẳng >1,2 giây; không nhấp nháy liên tục cả video | qc-motion-energy |
| 3 | Mở đầu 3 giây | ba lớp tín hiệu (hình động, chữ, lời) cùng có mặt ≤1,5 giây; thay đổi thị giác đầu tiên ≤0,8 giây; frame 0 không tĩnh | motion-energy + transcript |
| 4 | Chữ khớp lời | cụm caption 2-5 từ; lệch so với timestamp từ ≤0,2 giây; không quá 2 khối chữ động cùng lúc | transcript + frame |
| 5 | Mật độ chữ đọc được | ≤3,5 từ mới mỗi giây trên màn; ≤2 khối chữ đồng thời; chữ chính ≥64px; ≤3 cỡ chữ toàn video; tỷ lệ cỡ hook / cỡ thân ≥1,6 | frame + qc-frames |
| 6 | Thứ bậc và bố cục | mỗi cảnh có 1 điểm nhấn; điểm nhấn nằm trong y=300-1400; lề ≥48px; chừa ≥15% diện tích cho mặt hoặc sản phẩm | frame |
| 7 | Màu và tương phản | ≤3 màu chủ đạo cộng nền; tương phản chữ trên nền ≥4,5:1; không frame nào bão hoà toàn phần | measure-colors + qc-frames |
| 8 | Chuyển cảnh có lý do | ≤3 kiểu chuyển toàn video; không đổi kiểu chuyển trong cùng một nhịp; cắt trùng ranh giới cụm lời ≤0,3 giây | scdet + transcript |
| 9 | Âm thanh | nhạc thấp hơn giọng 12-18 dB; loudness tổng -14 LUFS ±1; nhạc vào ≤1 giây; không khoảng lặng >1,2 giây ngoài chủ ý | ebur128 + loudnorm |
| 10 | Kết và CTA | CTA ≤8 từ, ≥48px, trong 25-30 giây; khung kết giữ ≥1,5 giây; không cắt giữa câu | transcript + frame |

Ngưỡng trên là mốc khởi đầu, không phải chân lý. Rubric của bạn được chỉnh, nhưng chỉnh thì phải nêu lý do bằng số liệu từ bộ so cặp ở mục 6.

## 5. Ba thứ không được đưa vào

1. **Chất lượng ý tưởng.** "Ý này hay hay dở" là chuyện biên tập, không phải thẩm mỹ hình. Để rubric nội dung lo.
2. **Đúng gu riêng của một người.** Gu cá nhân không suy ra được từ dữ liệu, chỉ lấy được từ chính người đó.
3. **Tính độc đáo.** Không đo được bằng máy, và cố đo sẽ thưởng cho cái lạ chứ không phải cái hay.

Rubric phải ghi rõ ba thứ này nằm ngoài phạm vi, ở trường `khong_cham_duoc`.

## 6. Cách hiệu chuẩn bắt buộc

Rubric tuyệt đối chỉ có giá trị khi nó khớp với cảm nhận thật. Quy trình:

1. Lấy 30 cặp video cùng chủ đề, cùng độ dài, khác nhau ở cách dựng.
2. Người thật chọn bản nào hay hơn, chỉ chọn A hoặc B, không cho điểm.
3. Chấm 30 cặp đó bằng rubric tuyệt đối của bạn, xem bản điểm cao có trùng bản người chọn không.
4. Tỷ lệ trùng ≥70% mới coi là dùng được. Dưới 70% thì sửa trọng số, không sửa người.
5. Chạy lại mỗi tháng một lần, vì cảm nhận đám đông trôi.

Rubric phải có trường `tu_kiem` ghi kết quả bước 3, hoặc ghi rõ chưa có bộ cặp và đang chờ.

## 7. Định dạng đầu ra

Đúng một code block JSON:

```json
{
  "khong_cham_duoc": ["..."],
  "cach_tinh": "công thức 0-100, quy tắc trọng số, vì sao không có gate",
  "hieu_chuan": { "so_cap": 30, "ty_le_trung": null, "ghi_chu": "chưa có bộ cặp, chờ người chọn" },
  "rubric": [
    {
      "id": "A1", "ten": "Nhịp cắt", "cau_hoi": "...", "thang": "0-4",
      "muc": { "0": "...", "2": "...", "4": "..." },
      "nguong_so": "...", "do_bang": "scdet, ngưỡng shot >4s",
      "loi_fail": "...", "lenh_sua": "động từ + đối tượng + số",
      "trong_so": 18, "co_gate": false
    }
  ],
  "so_cap": [
    { "cap": 1, "video_a": "...", "video_b": "...", "chon": "A", "ly_do_1_cau": "..." }
  ]
}
```

Mục `so_cap` để trống nếu chưa có bộ cặp thật, nhưng phải ghi rõ trong `hieu_chuan`.

Làm một mạch, không hỏi lại. Không đề xuất model hay tool ngoài danh sách ở mục 2.

---

## 8. Nghiệm thu

Từ chối nếu sai bất kỳ dòng nào:

- [ ] Đủ 10 nhóm ở mục 4, gộp tách thoải mái nhưng không thiếu nhóm.
- [ ] Không có tiêu chí nào `co_gate: true`.
- [ ] Mọi `nguong_so` có con số kèm đơn vị, và có `do_bang` trỏ đúng công cụ ở mục 2.
- [ ] Không có từ cấm nào trong toàn bài (hài hoà, chuyên nghiệp, cuốn hút, cảm xúc, ấn tượng, bắt mắt, mượt mà, đẹp).
- [ ] Trọng số lớn nhất thuộc nhóm nhịp hoặc cấu trúc.
- [ ] `khong_cham_duoc` nêu đủ ba thứ ở mục 5.
- [ ] `hieu_chuan` ghi rõ đã có bộ cặp chưa, và nếu chưa thì nói chưa.
- [ ] Mọi `lenh_sua` có ít nhất một con số.
- [ ] Không có chữ nào ngoài code block JSON.
