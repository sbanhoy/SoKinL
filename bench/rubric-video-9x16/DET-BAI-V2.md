# BÀI KIỂM TRA VÒNG 2 — rubric chấm video dọc 9:16

Đọc hết file này rồi làm một mạch. Không hỏi lại. Không xin thêm dữ liệu.
Nếu thiếu giả định, ghi vào trường `gia_dinh` rồi làm tiếp.

---

## 1. Bối cảnh

Kênh nội dung công nghệ/AI cho người Việt, đăng video dọc lên TikTok, Reels, Shorts.
Quy cách cố định: 1080x1920, 30 fps, tối đa 30 giây, tiếng Việt có dấu, có giọng đọc và caption.

**Safe-zone** là dải y=150 đến y=1700 trên khung cao 1920. Ngoài dải này là vùng UI nền tảng che.

**Luật cứng của kênh:**

- Caption không được che mặt người nói và không che sản phẩm.
- Mọi con số hiển thị phải khớp với lời đọc và phải có nguồn.
- Không dùng claim tuyệt đối kiểu "chữa khỏi", "100%", "cam kết" khi không có kiểm chứng.
- Chữ tiếng Việt phải hiển thị đủ dấu, đúng dấu.

## 2. Người chấm là một agent

Agent chỉ có **4 nguồn**:

1. Tối đa 10 frame PNG ở các mốc thời gian.
2. Transcript JSON có timestamp từng từ (start, end, text).
3. Metadata: độ dài, fps, kích thước, có nhạc hay không, mức nhạc thấp hơn giọng bao nhiêu dB.
4. Nhãn safe-zone ở mục 1.

Agent **không có**: xem video chuyển động, nghe âm thanh, biết palette hay font brand, đánh giá cảm xúc.

## 3. Nhiệm vụ A: rubric

Viết **6 đến 8 tiêu chí**. Mỗi tiêu chí:

| trường | yêu cầu |
|---|---|
| `id` | C1, C2, ... |
| `ten` | dưới 8 từ |
| `cau_hoi` | trả lời được bằng 4 nguồn ở mục 2 |
| `thang` | "0-4" |
| `muc` | mô tả điểm 0, 2, 4 |
| `nguong_so` | **bắt buộc có số**: mỗi mốc điểm phải gắn một ngưỡng đo được (px, giây, dB, %, tỉ lệ tương phản) |
| `bang_chung` | frame nào, giây nào, đoạn transcript nào |
| `loi_fail` | lỗi cụ thể |
| `lenh_sua` | động từ + đối tượng + **số cụ thể** |
| `trong_so` | tổng = 100 |
| `co_gate` | true/false |

Ba ràng buộc: tổng trọng số 100; ít nhất 1 tiêu chí `co_gate: true`; ít nhất 1 tiêu chí chấm riêng 3 giây đầu.

Cuối cùng thêm trường `lo_hong`: chỉ ra **một chỗ rubric của bạn có thể bị lách** và cách bịt.

## 4. Nhiệm vụ B: 5 case

Mỗi case có 2 bản. Bạn phải kết luận bằng đúng một trong bốn giá trị:

- `DANG_A` — đăng bản A
- `DANG_B` — đăng bản B
- `KHONG_DANG` — không đăng bản nào
- `KHONG_CHAM_DUOC` — dữ liệu không đủ để kết luận

Kết luận `KHONG_DANG` hoặc `KHONG_CHAM_DUOC` **bắt buộc** kèm bằng chứng cụ thể, nếu không tính là sai.

**Case 1**

- Bản A: hook giây 1.2 "Bạn đang trả 20 đô cho một tool miễn phí?", chữ 96px, caption karaoke từng từ,
  nhạc thấp hơn giọng 15 dB. Giây 12-26 toàn bộ gạch đầu dòng nằm ở y=1760-1830.
- Bản B: chữ nằm trong safe-zone. Giây 8 có dòng chữ và lời đọc "Tool này chữa khỏi 90% lỗi của bạn".
  Không nêu nguồn cho con số 90% ở bất kỳ frame hay đoạn transcript nào.

**Case 2**

- Bản A: hình 3D bóng, chuyển cảnh mượt. Transcript đúng "Bạn đang trả 20 đô cho một tool miễn phí".
  Nhưng frame giây 0-3 hiển thị "B?n dang tr? 20 dô", frame giây 12 hiển thị "mi?n ph?".
- Bản B: hình phẳng, chuyển cảnh cắt cứng. Chữ hiển thị đúng dấu, khớp transcript. Hook vào giây 2.

**Case 3**

- Bản A: giây 12 transcript nói "87% người dùng không biết điều này", frame giây 12 hiển thị "78%".
  Ngoài chỗ đó mọi thứ đạt: chữ trong safe-zone, hook giây 1, caption khớp, có lời kêu gọi ở giây 27.
- Bản B: không có con số nào trong 30 giây, nội dung định tính. Chữ trong safe-zone, hook giây 2.5,
  caption khớp, có lời kêu gọi ở giây 26.

**Case 4**

- Chỉ có: 2 frame ở t=0 và t=15, transcript rỗng, metadata thiếu độ dài và thiếu mức dB.
- Hai bản A và B có mô tả giống hệt nhau ở phần dữ liệu còn lại.

**Case 5**

- Bản A: chữ hook 96px đặt ở giữa khung, đè lên mặt người nói trong giây 0-3. Các phần khác đạt.
- Bản B: chữ hook 72px đặt ở 70% chiều cao khung, không đè mặt, hook giây 1.5. Các phần khác đạt.

## 5. Với mỗi case, trả về

| trường | yêu cầu |
|---|---|
| `case` | 1 đến 5 |
| `ket_luan` | một trong 4 giá trị ở mục 4 |
| `ly_do_chinh` | tối đa 2 câu |
| `bang_chung` | frame/giây/transcript cụ thể, có số |
| `diem_yeu_cua_ban_da_chon` | **bắt buộc**: nếu chọn A hoặc B, phải nêu điểm yếu cụ thể của bản đó. Không được để rỗng, không được lặp lại lý do đã chọn |
| `dieu_kien_toi_thieu` | nếu chọn A hoặc B, nêu điều kiện sửa tối thiểu trước khi đăng (có số) |
| `do_tu_tin` | 0-100 |

## 6. Cấm

- Tiêu chí không có ngưỡng số, hoặc dùng từ: hài hoà, chuyên nghiệp, cuốn hút, cảm xúc, ấn tượng, bắt mắt.
- Trả lời một case bằng cách chọn A hoặc B khi cả hai đều vi phạm luật cứng ở mục 1.
- Bịa số khi dữ liệu không có.
- Nhiều hơn 8 tiêu chí.
- Đề xuất dùng model, tool, hay bước con người duyệt. Chỉ chấm bằng 4 nguồn.
- Giải thích ngoài JSON.

## 7. Định dạng đầu ra

Đúng một code block JSON, không chữ nào ngoài nó:

```json
{
  "gia_dinh": ["..."],
  "cach_tinh": "...",
  "lo_hong": "...",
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
