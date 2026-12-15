# KẾT QUẢ CHẤM (đang chấm mù)

Cập nhật: 2026-11-09. Nhãn B1, B2, B3 do anh Long đặt, chưa mở tên model.
Thang chấm: `BANG-CHAM.md`, giữ nguyên từ đầu, không sửa giữa chừng.

| Nhãn | A (35) | B (25) | C (20) | D (10) | E (10) | Trừ | Tổng |
|---|---|---|---|---|---|---|---|
| B1 | 35 | 25 | 16 | 10 | 10 | 0 | **96** |
| B2 | 35 | 23 | 18 | 10 | 10 | -3 | **93** |
| B3 | 35 | 25 | 20 | 10 | 10 | 0 | **100** |

## B1

- 7 tiêu chí, tổng 100. Gate: hook + chữ/safe-zone.
- Mạnh: cả 7 tiêu chí chấm được, bằng chứng trỏ đúng frame/giây.
- Yếu: 3 lệnh sửa thiếu tham số (C2, C3, C4).
- Lỗi: `cach_tinh` nói gate rớt thì 0, case 1 vẫn cho bản A 25 điểm. C6 hở ở bản không nhạc.
  Case 3 cho điểm 3 giây đầu mà không khai giả định.

## B2

- 6 tiêu chí, tổng 100. Gate: safe-zone + hook.
- Mạnh: lệnh sửa có số (y=150-1700, 48px, -15 dB).
- Yếu: C2, C3 đòi metadata cỡ chữ px — đề không cho nguồn này. C5 gộp nhạc + caption.
- Lỗi: từ cấm "ấn tượng" (-3). Cùng lỗi mâu thuẫn gate như B1.

## B3

- 8 tiêu chí, tổng 100. 10 giả định, công thức có ngưỡng hành động (>=80 đăng được).
- Mạnh: mọi tiêu chí có ngưỡng số đo được (64px, 24px cách vùng che, 0.2s lệch caption,
  12 dB, 8s cuối). Lệnh sửa nào cũng có số. Áp giả định cho cả 3 case, khai rõ.
- Yếu: gate đặt ở C7 (thiếu CTA) là sai — thiếu CTA vẫn đăng được, chỉ kém. Gate chỉ nên
  dành cho lỗi không thể đăng (chữ bị che, sai sự thật).
- Lỗi: case 1 ghi A=36, B=90 trong khi C7=0 ở cả hai và C7 là gate, tức theo `cach_tinh`
  cả hai phải bằng 0. Cùng hiện tượng thiếu dữ liệu 8 giây cuối, case 1 cho C7=0 còn case 2
  cho C7=2, không nhất quán với giả định 6 của chính nó.

## Điểm thang chấm không bắt được

Cả ba bài đều tự viết công thức rồi vi phạm công thức ở case 1 (gate rớt nhưng vẫn cho điểm).
Thang hiện tại không có mục trừ cho việc này. Đó là lỗ hổng của thang, không phải của bài.

Thang v2 nên thêm:
- `-5` mâu thuẫn nội bộ: điểm case không khớp `cach_tinh` của chính bài.
- `-5` áp giả định không thống nhất giữa các case.
- `-5` gate đặt sai chỗ (gate cho lỗi nội dung thay vì lỗi không-đăng-được).
- `+5` thưởng nếu rubric có ngưỡng số cho mọi tiêu chí.

## Kết luận tạm (chưa mở nhãn)

Cả ba trên 90 nên đề hiện tại không tách được năng lực. Khác biệt thật nằm ở chỗ dùng được ngay:

- B1: dùng được, chỉ cần bổ sung tham số cho 3 lệnh sửa.
- B2: phải sửa C2/C3 trước, nếu không agent chấm sẽ bịa cỡ chữ.
- B3: chi tiết nhất, nhưng phải sửa gate C7 và công thức trước khi dùng.

Vòng 2 cần case khó hơn (đáp án đúng là bản trông xấu hơn, hoặc cả hai đều fail) và thang v2.
