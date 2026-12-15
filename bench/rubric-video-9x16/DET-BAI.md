# BÀI KIỂM TRA: thiết kế rubric chấm video dọc 9:16

Đọc hết file này rồi làm một mạch. Không hỏi lại. Không xin thêm dữ liệu.
Nếu thiếu giả định, tự ghi vào trường `gia_dinh` của JSON rồi làm tiếp.

---

## 1. Bối cảnh

Một kênh nội dung công nghệ/AI cho người Việt đăng video dọc lên TikTok, Reels, Shorts.
Thông số cố định: 1080x1920, 15-30 giây, 30 fps, tiếng Việt có dấu, có giọng đọc, có caption.

Mỗi video được render ra nhiều bản khác nhau (khác timing, khác cỡ chữ, khác nhạc, khác hook).
Việc cần làm: **chấm từng bản để quyết định bản nào đăng**.

"Win" ở đây nghĩa là: giữ được người xem tới giây cuối, truyền đúng một thông điệp duy nhất,
không bị nền tảng che mất chữ, và có hành động rõ ở cuối.

## 2. Người chấm là một agent, không phải người

Agent chấm bài có **đúng 4 nguồn dữ liệu**:

1. 10 frame PNG trích ở các mốc thời gian.
2. Transcript JSON có timestamp từng từ (start, end, text).
3. Metadata: độ dài, fps, kích thước, có nhạc hay không, mức nhạc thấp hơn giọng bao nhiêu dB.
4. Nhãn safe-zone do nền tảng quy định (vùng UI che trên và dưới).

Agent **không có**: xem video chuyển động, nghe âm thanh, cảm nhận nhịp, đánh giá "cảm xúc".
Tiêu chí nào không chấm được từ 4 nguồn trên là tiêu chí hỏng.

## 3. Nhiệm vụ A: rubric

Viết **6 đến 8 tiêu chí**. Mỗi tiêu chí là một object với các trường:

| trường | nội dung |
|---|---|
| `id` | C1, C2, ... |
| `ten` | tên tiếng Việt, dưới 8 từ |
| `cau_hoi` | câu hỏi kiểm, phải trả lời được bằng frame/transcript/metadata |
| `thang` | luôn là "0-4" |
| `muc` | mô tả điểm 0, 2, 4: cái gì NHÌN THẤY thì cho điểm đó |
| `bang_chung` | cần xem gì để chấm: frame nào, giây nào, đoạn transcript nào |
| `loi_fail` | lỗi cụ thể hay gặp khiến tiêu chí này rớt điểm |
| `lenh_sua` | nếu rớt, sửa bằng lệnh cụ thể (đổi timing, tăng cỡ chữ, cắt từ, đổi nhạc) |
| `trong_so` | số nguyên, tổng toàn bộ tiêu chí = 100 |
| `co_gate` | true/false. true = rớt tiêu chí này là loại bản đó luôn, không cần tính điểm |

Ba ràng buộc bắt buộc:

- Tổng `trong_so` = 100.
- Có **ít nhất 1 tiêu chí `co_gate: true`**.
- Có **ít nhất 1 tiêu chí chấm riêng 3 giây đầu**.

Ngoài ra phải có trường `cach_tinh` ở cấp ngoài cùng: công thức ra điểm cuối từ 0-100,
và quy tắc khi một bản rớt gate.

## 4. Nhiệm vụ B: chấm 3 case thật

Mỗi case có 2 bản A và B, mô tả trung tính, không nói bản nào tốt.
Chọn **một bản để đăng**, chấm điểm cả hai theo rubric của bạn, và nêu lý do gắn với tiêu chí.

**Case 1**

- Bản A: giây 0-6 nền gradient tối, logo xoay chậm, không chữ. Giây 6-8 tiêu đề "AI là gì" hiện ra.
  Giây 8-30 ba gạch đầu dòng, chữ 28px, không caption. Giọng đọc đều, không nhấn từ nào. Không nhạc.
- Bản B: giây 0-1.5 chữ 96px nền cam: "Bạn đang trả 20 đô cho một tool miễn phí?".
  Giây 1.5-3 số liệu 87% hiện to. Có nhạc nền thấp hơn giọng 15 dB. Caption karaoke từng từ.
  Giây 3-30 ba gạch đầu dòng chữ 64px, nằm trong safe-zone.

**Case 2**

- Bản A: đúng palette brand, đúng font, hook ở giây 2, nội dung tốt. Nhưng toàn bộ caption đặt
  ở y=1780-1880 trên khung cao 1920, tức nằm trong vùng UI của nền tảng.
- Bản B: chữ nằm trong safe-zone. Màu nhấn lệch brand (#FF6B35 thay vì #F4511E). Hook ở giây 2.5.
  Nội dung tương đương bản A.

**Case 3**

- Bản A: hình đẹp, 3D render bóng, chuyển cảnh mượt, màu điện ảnh. 30 giây không có con số nào,
  không nêu tên sản phẩm, không có lời kêu gọi, kết thúc bằng logo.
- Bản B: hình phẳng, ít hiệu ứng, nền trơn. Giây 4 nêu vấn đề, giây 12 nêu một con số có nguồn,
  giây 24 có lời kêu gọi "lưu lại để dùng". Chữ rõ, caption khớp từng từ với giọng.

Với mỗi case, trả về: bản chọn, điểm hai bản, 2-3 lý do gắn với `id` tiêu chí, và một `rui_ro`
(rủi ro nếu đăng bản đã chọn).

## 5. Cấm

- Tiêu chí không đo được: "hài hoà", "chuyên nghiệp", "cuốn hút", "cảm xúc", "ấn tượng".
- Lời khuyên chung chung không kèm ngưỡng hay lệnh sửa.
- Nhiều hơn 8 tiêu chí.
- Cho điểm cao vì hình đẹp, khi nội dung rỗng.
- Đề xuất dùng thêm model, tool, hay bước con người duyệt. Chỉ chấm bằng 4 nguồn ở mục 2.
- Giải thích ngoài JSON, mở bài, kết bài, xin lỗi, hỏi lại.

## 6. Định dạng đầu ra

Trả về **đúng một code block JSON**, không chữ nào ngoài nó:

```json
{
  "gia_dinh": ["..."],
  "cach_tinh": "...",
  "rubric": [
    {
      "id": "C1",
      "ten": "...",
      "cau_hoi": "...",
      "thang": "0-4",
      "muc": { "0": "...", "2": "...", "4": "..." },
      "bang_chung": "...",
      "loi_fail": "...",
      "lenh_sua": "...",
      "trong_so": 25,
      "co_gate": true
    }
  ],
  "cases": [
    {
      "case": 1,
      "chon": "A",
      "diem": { "A": 0, "B": 0 },
      "ly_do": ["C1: ...", "C4: ..."],
      "rui_ro": "..."
    }
  ]
}
```

Bắt đầu làm.
