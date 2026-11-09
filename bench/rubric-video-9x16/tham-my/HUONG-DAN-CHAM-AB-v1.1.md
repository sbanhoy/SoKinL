# HƯỚNG DẪN CHẤM A/B BẰNG RUBRIC THẨM MỸ v1.1

- Dành cho: phiên Gemini (chấm ca 6h và ca 17h) và DSH khi cần đối chiếu.
- File rubric: `RUBRIC-THAM-MY-v1.1.md` (JSON trong code block, 10 tiêu chí, tổng trọng số 100).
- Gốc: `RUBRIC-THAM-MY-v1.md` của phiên trước. Bản v1.1 do DSH sửa theo duyệt của anh Long ngày 09/11/2026.

## 1. Sáu thay đổi so với v1

| # | Chỗ sửa | Nội dung |
|---|---|---|
| 1 | A1 mức 4 + `nguong_so` | Có mức cho video cắt nhanh: shot trung bình 1,0-1,5 s; dưới 1,0 s vẫn đạt nếu ≥80% shot nằm trong 0,6-1,5 s. `nguong_so` hạ về đúng ngưỡng mức 4 (1,0-1,5 s, lệch chuẩn ≤0,3 s) |
| 2 | A5 `nguong_so` | Hạ về đúng ngưỡng mức 4: ≤2,5 từ/s, chữ chính ≥72 px (trước ghi ≤3,5 từ/s và ≥64 px nên video đạt ngưỡng mà chỉ được mức 2-3) |
| 3 | A10 mức 2 | Bỏ mốc không tồn tại "30-35 s", đổi thành "28-30 s hoặc 85-100% thời lượng" |
| 4 | A6 mức 4 | Ghi rõ 1650 là ngưỡng thẩm mỹ, 1700 là ngưỡng đăng được: chữ trong 1650-1700 vẫn đăng được nhưng mất điểm A6 |
| 5 | A2 | **Thêm điều kiện phạt rung lắc**: không cú lắc khung đổi chiều >3 lần/s; biên độ dịch khung trung bình ≤1,0% chiều rộng (~11 px trên 1080). Vi phạm thì A2 tối đa 2, dù đủ số đỉnh động. Đo bằng `ffmpeg -vf vidstabdetect` |
| 6 | `cach_tinh` | Thêm quy tắc khi điều kiện trong cùng một mức mâu thuẫn: lấy mức cao nhất mà toàn bộ điều kiện đúng; không mức nào đúng hoàn toàn thì lấy mức thấp nhất đã đạt trừ 1, sàn 0 |

## 2. Cách chấm

1. Chấm từng tiêu chí A1-A10 độc lập, mỗi tiêu chí chọn **một** mức 0-4.
2. Điểm = Σ (`trong_so` × `muc` / 4), thang 0-100. Không có gate: video 0 điểm vẫn đăng được, điểm chỉ để xếp hạng.
3. Xuất kết quả cho từng video, đúng dạng:

```json
{
  "video": "tên file",
  "diem": 0,
  "muc": { "A1": 0, "A2": 0, "A3": 0, "A4": 0, "A5": 0, "A6": 0, "A7": 0, "A8": 0, "A9": 0, "A10": 0 },
  "ly_do": { "A1": "đo được gì, tại sao mức này" },
  "cong_cu_da_chay": ["ffmpeg -vf scdet", "ebur128", "..."]
}
```

4. So cặp A/B: chênh dưới 2 điểm coi là hoà, khi hoà chọn bản có A1 (trọng số 16) cao hơn. Chênh từ 2 điểm trở lên thì bản điểm cao thắng.

## 3. Trước khi tin điểm

- Rubric **chưa hiệu chuẩn**: `hieu_chuan.ty_le_trung` vẫn `null`, chưa có 30 cặp người thật chọn A/B. Đừng dùng điểm để kết luận "video này hay".
- Bước bắt buộc: chấm lại 5 video cũ đã có điểm của phiên trước (v0 raw, v1 6h, v2 17h, 2 mẫu kit khác) rồi so. Lệch quá 10 điểm ở cùng một video nghĩa là rubric hoặc cách chấm còn sai, phải sửa trước khi dùng để chọn bản đăng.
- Điểm không thay được mắt người: rubric không chấm ý tưởng, gu người xem, tính độc đáo, chất lượng thu hình gốc, hay sự chân thực của lời nói (xem `khong_cham_duoc` trong file rubric).
