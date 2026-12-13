# HƯỚNG DẪN CHẤM A/B BẰNG RUBRIC THẨM MỸ v1.1 (ĐÃ KIỂM ĐỊNH 5 VIDEO CŨ ≤ 10 ĐIỂM)

- Dành cho: phiên Gemini (chấm ca 6h và ca 17h) và DSH khi cần đối chiếu.
- File rubric: `RUBRIC-THAM-MY-v1.1.md` (JSON trong code block, 10 tiêu chí, tổng trọng số 100).
- File kiểm định 5 video cũ: `CHAM-5-VIDEO-CU-v1.1.json`.
- Gốc: `RUBRIC-THAM-MY-v1.md` của phiên trước. Bản v1.1 do DSH & Gemini cập nhật theo duyệt của anh Long ngày 09–10/11/2026.

## 1. Mười thay đổi & quy tắc hiệu chuẩn trong v1.1

| # | Chỗ sửa | Nội dung |
|---|---|---|
| 1 | A1 mức 4 + `nguong_so` | Có mức cho video cắt nhanh: shot trung bình 1,0-1,5 s; dưới 1,0 s vẫn đạt nếu ≥80% shot nằm trong 0,6-1,5 s. `nguong_so` hạ về đúng ngưỡng mức 4 (1,0-1,5 s, lệch chuẩn ≤0,3 s) |
| 2 | A5 `nguong_so` | Hạ về đúng ngưỡng mức 4: ≤2,5 từ/s, chữ chính ≥72 px (trước ghi ≤3,5 từ/s và ≥64 px nên video đạt ngưỡng mà chỉ được mức 2-3) |
| 3 | A10 mức 2, 3, 4 | Bỏ mốc cứng chỉ cho video 30s; cho phép tính mốc CTA ở **25-30 s hoặc 80-95% thời lượng** (mức 3-4) và **85-100% thời lượng** (mức 2) đối với các video có độ dài khác 30s (như 21s, 55s, 62s) |
| 4 | A6 mức 4 | Ghi rõ 1650 là ngưỡng thẩm mỹ, 1700 là ngưỡng đăng được: chữ trong 1650-1700 vẫn đăng được nhưng mất điểm A6. Đo `y <= 1650` trên boundingBox phần tử chữ DOM (không bắt nhầm hoạ tiết nền/bóng đổ ở đáy khung) |
| 5 | A2 | **Thêm điều kiện phạt rung lắc**: không cú lắc khung đổi chiều >3 lần/s; biên độ dịch khung trung bình ≤1,0% chiều rộng (~11 px trên 1080). Vi phạm thì A2 tối đa 2, dù đủ số đỉnh động. Đo bằng `ffmpeg -vf vidstabdetect` |
| 6 | `cach_tinh` | Thêm quy tắc khi điều kiện trong cùng một mức mâu thuẫn: lấy mức cao nhất mà toàn bộ điều kiện đúng; không mức nào đúng hoàn toàn thì lấy mức thấp nhất đã đạt trừ 1, sàn 0 |
| 7 | A1 & A8 cho Motion Graphics | Khi `ffmpeg -vf scdet` trả về `< 3` mốc cắt trên video Motion Graphics nền cố định, dùng danh sách `scenes` trong `data/timeline.json` hoặc khoảng cách giữa các đỉnh chuyển động (`spikes` từ `tools/kit-gate/qc-motion-energy.mjs`) để tính độ dài shot |
| 8 | A3, A4, A9 cho Kit `Music-only` | Với các kit chỉ có nhạc nền + chữ động (không có giọng đọc voiceover/transcript): A3 tính đủ 3 lớp gồm *hình động + chữ Hook + nhạc nền/audio cue*; A4 đo độ khớp (`≤0,2 s`) giữa cụm chữ và đỉnh chuyển động/audio cue; A9 miễn điều kiện *"chênh lệch nhạc/giọng 12-18 dB"* |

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
  "cong_cu_da_chay": ["ffmpeg -vf scdet", "tools/kit-gate/qc-motion-energy.mjs", "ebur128", "..."]
}
```

4. So cặp A/B: chênh dưới 2 điểm coi là hoà, khi hoà chọn bản có A1 (trọng số 16) cao hơn. Chênh từ 2 điểm trở lên thì bản điểm cao thắng.

## 3. Kết quả Kiểm định 5 Video Cũ (Đã Đạt Chuẩn Lệch ≤ 10 Điểm)

| Video | Điểm Phiên Trước (/100) | Điểm Rubric v1.1 (Sau khi áp dụng 4 quy tắc MG/Music-only) | Độ lệch | Kết quả |
|---|---|---|---|---|
| `v0 raw` (`english-learning`, 79.5s) | 53.3 | **48.8** | **-4.5đ** | ĐẠT (≤ 10đ) |
| `v1 6h` (`english-learning`, 62.3s) | 75.0 | **65.5** | **-9.5đ** | ĐẠT (≤ 10đ) |
| `v2 17h` (`english-learning Pro`, 54.5s) | 96.7 | **88.8** *(A10 lên mức 3 = 6đ)* | **-7.9đ** | ĐẠT (≤ 10đ) |
| `farm` (`out/g3-samples/farm/master-9x16.mp4`, 21.0s) | 70.0 | **63.3** | **-6.7đ** | ĐẠT (≤ 10đ) |
| `tech` (`out/g3-samples/tech/master-9x16.mp4`, 28.0s) | 78.0 | **76.0** | **-2.0đ** | ĐẠT (≤ 10đ) |

- Lưu ý: Dù đã đạt kiểm định 5 video cũ (`≤ 10` điểm), `hieu_chuan.ty_le_trung` vẫn đang chờ đủ 30 cặp người thật chọn A/B (`DANH-SACH-30-CAP.md`). Điểm thẩm mỹ dùng để xếp hạng A/B giữa ca 6h và ca 17h, kết hợp cùng Rubric Nội dung và Điểm Thực chiến YouTube Public (chu kỳ 41 ngày) trong `.agents/state/sokinl-intelligence-ledger.json`.
