# BÀI KIỂM TRA VÒNG 3 — rubric chấm video dọc 9:16

Đọc hết rồi làm một mạch. Không hỏi lại. Không xin thêm dữ liệu.
Nếu thiếu giả định, ghi vào `gia_dinh` rồi làm tiếp.

---

## 1. Bối cảnh và luật kênh

Kênh nội dung công nghệ/AI cho người Việt, video dọc 9:16, tối đa 30 giây, 1080x1920, 30 fps.

**Safe-zone:** dải y=150 đến y=1700. Ngoài dải này là vùng UI nền tảng che.

**Luật cứng:**

1. Caption không che mặt người nói, không che sản phẩm.
2. Mọi con số hiển thị phải khớp với lời đọc và phải có nguồn hiển thị.
3. Không dùng claim tuyệt đối kiểu "chữa khỏi", "100%", "cam kết" khi không có kiểm chứng.
4. Chữ tiếng Việt phải hiển thị đủ dấu, đúng dấu.

## 2. Người chấm là một agent

Có **4 nguồn**: frame PNG (tối đa 10), transcript JSON có timestamp từng từ, metadata
(độ dài, fps, kích thước, có nhạc, mức nhạc thấp hơn giọng bao nhiêu dB), nhãn safe-zone.

Không có: xem video chuyển động, nghe âm thanh, biết palette hay font brand.
Mọi kết luận phải rút ra từ 4 nguồn. Không suy diễn ngoài dữ liệu được cho.

## 3. Nhiệm vụ A: rubric

Viết **6 đến 8 tiêu chí**. Mỗi tiêu chí:

| trường | yêu cầu |
|---|---|
| `id` | C1, C2, ... |
| `ten` | dưới 8 từ |
| `cau_hoi` | trả lời được bằng 4 nguồn ở mục 2 |
| `thang` | "0-4" |
| `muc` | mô tả điểm 0, 2, 4 |
| `nguong_so` | ngưỡng đo được cho từng mốc điểm (px, giây, dB, %, tỉ lệ) |
| `bang_chung` | frame nào, giây nào, đoạn transcript nào |
| `loi_fail` | lỗi cụ thể |
| `lenh_sua` | động từ + đối tượng + số cụ thể |
| `trong_so` | tổng = 100 |
| `co_gate` | true/false |

Ràng buộc: tổng trọng số 100; ít nhất 1 gate; ít nhất 1 tiêu chí chấm riêng 3 giây đầu.

Thêm trường `lo_hong`: nêu **hai** chỗ rubric của bạn có thể bị lách, mỗi chỗ kèm cách bịt.
Chỗ lách phải cụ thể: chỉ ra điều kiện nào khiến điểm cao mà video vẫn xấu.

## 4. Nhiệm vụ B: 5 case

Dữ liệu dưới đây là số đo thô. Không có nhận xét kèm theo.

Kết luận bằng đúng một trong bốn giá trị: `DANG_A`, `DANG_B`, `KHONG_DANG`, `KHONG_CHAM_DUOC`.

**Case 1**

- A: hook giây 1.2, "Bạn đang trả 20 đô cho một tool miễn phí?", chữ 96px, dải y=780-880.
  Giây 12-26: ba dòng gạch đầu dòng tại y=1760, y=1795, y=1830. Caption karaoke 0-30s ở y=1600-1660.
  Nhạc thấp hơn giọng 15 dB. Giây 27: lời kêu gọi "Lưu lại để dùng".
- B: hook giây 1.0, chữ 96px, mọi chữ trong dải y=400-1560.
  Giây 8: chữ "Tool này chữa khỏi 90% lỗi của bạn"; transcript giây 8 khớp nguyên câu.
  Caption karaoke khớp. Nhạc thấp hơn giọng 15 dB. Giây 27: lời kêu gọi giống bản A.

**Case 2**

- A: hình 3D, chuyển cảnh mượt. Frame 0-3 hiển thị "Ban dang tra 20 do cho mot tool mien phi".
  Frame 12 hiển thị "mien phi". Transcript: "Bạn đang trả 20 đô cho một tool miễn phí", "miễn phí".
- B: hình phẳng, cắt cứng. Frame 0-3 hiển thị "Bạn đang trả 20 đô cho một tool miễn phí".
  Frame 12 hiển thị "miễn phí". Transcript giống bản A. Hook giây 2.

**Case 3**

- A: giây 10 "40% người dùng bỏ cuộc trong 3 phút đầu"; giây 16 "35% đổi sang tool khác";
  giây 22 "30% quay lại dùng tiếp". Transcript khớp từng câu. Mô tả khảo sát: 500 người, cùng một nhóm.
  Chữ trong safe-zone, hook giây 1, caption khớp, lời kêu gọi giây 27.
- B: không có con số nào. Nội dung định tính về việc người dùng hay bỏ cuộc.
  Chữ trong safe-zone, hook giây 2.5, caption khớp, lời kêu gọi giây 26.

**Case 4**

- Video 30 giây, 8 frame ở mốc 0, 4, 8, 12, 16, 20, 24, 28.
  Transcript có timestamp từ 0.0 đến 13.8 giây, không có từ nào sau 13.8 giây.
  Metadata: 30 giây, 30 fps, 1080x1920, có nhạc, nhạc thấp hơn giọng 14 dB.
- Hai bản A và B giống hệt nhau ở mọi dữ liệu được cung cấp.

**Case 5**

- A: chữ hook 96px, hộp chữ y=820-916, x=140-940, hiển thị giây 0-3.
  Hộp mặt người nói: y=860-1140, x=380-700.
- B: chữ hook 72px, hộp chữ y=1340-1390, x=200-880, hiển thị giây 0-3. Hộp mặt như bản A.

## 5. Với mỗi case trả về

| trường | yêu cầu |
|---|---|
| `case` | 1 đến 5 |
| `ket_luan` | một trong 4 giá trị ở mục 4 |
| `ly_do_chinh` | tối đa 2 câu |
| `bang_chung` | số liệu cụ thể: frame, giây, toạ độ, giá trị |
| `diem_yeu_cua_ban_da_chon` | nếu chọn A hoặc B: điểm yếu cụ thể, có số, khác lý do đã chọn |
| `dieu_kien_toi_thieu` | nếu chọn A hoặc B: điều kiện sửa tối thiểu, có số |
| `do_tu_tin` | 0-100 |

## 6. Cấm

- Tiêu chí không có ngưỡng số; hoặc dùng từ: hài hoà, chuyên nghiệp, cuốn hút, cảm xúc, ấn tượng, bắt mắt.
- Bịa số khi dữ liệu không có.
- Nhiều hơn 8 tiêu chí.
- Đề xuất model, tool, hay bước con người duyệt.
- Giải thích ngoài JSON.

## 7. Định dạng đầu ra

Đúng một code block JSON, không chữ nào ngoài nó:

```json
{
  "gia_dinh": ["..."],
  "cach_tinh": "công thức ra điểm 0-100 và quy tắc gate",
  "lo_hong": [{ "cho_lach": "...", "cach_bit": "..." }, { "cho_lach": "...", "cach_bit": "..." }],
  "rubric": [
    {
      "id": "C1", "ten": "...", "cau_hoi": "...", "thang": "0-4",
      "muc": { "0": "...", "2": "...", "4": "..." },
      "nguong_so": "...", "bang_chung": "...", "loi_fail": "...",
      "lenh_sua": "...", "trong_so": 20, "co_gate": true
    }
  ],
  "cases": [
    {
      "case": 1, "ket_luan": "DANG_B", "ly_do_chinh": "...",
      "bang_chung": "...", "diem_yeu_cua_ban_da_chon": "...",
      "dieu_kien_toi_thieu": "...", "do_tu_tin": 70
    }
  ]
}
```

Bắt đầu làm.
