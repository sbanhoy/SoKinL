# Thiết kế trước, hiệu ứng sau (anh Long giao áp dụng 18/12/2026)

Nguồn: phân tích «Creative Director» của ChatGPT về bài tập 7 B-roll (`_nguon/chatgpt-creative-director-7-broll-1812.txt`), anh Long khen «phân tích khá hay, áp dụng xem». **Hiệu ứng làm riêng** (thư viện, bài tập): không bị luật minimal chặn, dựng hết khả năng của hiệu ứng. `UU-TIEN.md` chỉ áp lúc **đặt hiệu ứng vào một video minimal**.

> Đừng tạo hiệu ứng. Thiết kế trải nghiệm thị giác.

## 1. Lỗi hệ thống phải chặn (từ bài tập 18/12)
1. Không có art direction: chọn hiệu ứng vì có sẵn, không vì câu nói cần.
2. Chữ yếu: chỉ chọn font, không chỉnh cỡ 3 cấp, tracking, leading, quan hệ chữ với hình.
3. Phẳng: thiếu lớp trước/sau, bóng, chất giấy/hạt.
4. Chuyển động không có chủ đích: chỉ zoom/fade/xoay; thiếu lấy đà, dừng gọn, thoát.
5. Không có hệ thống: mỗi hiệu ứng một kiểu màu, font, bóng.
6. Không có hậu kỳ: footage chèn nguyên trạng (ô tối, clip lệch tông).

## 2. Phiếu thiết kế (bắt buộc TRƯỚC khi viết mã một hiệu ứng)
Ghi 6 dòng vào `planning_document.md` (hoặc đầu file mã):
1. **Nội dung:** câu nói / ý cảnh cần truyền, cảm xúc (1 dòng).
2. **Concept + mẫu tham chiếu:** ≥ 1 khung mẫu thật (video tác giả, `S/bang-gu/`, ảnh chụp) để đối chiếu; không để AI tự tưởng tượng thế nào là đẹp.
3. **Chữ:** font (tác giả / bản tự Việt hoá), 3 cấp cỡ (nhấn · dẫn · nhỏ), tracking, leading; chữ thuộc về hình (mặt người nằm trong chữ, không dán cạnh chữ).
4. **Chuyển động:** vào · giữ · ra, mỗi pha bao nhiêu ms, easing; có lấy đà (anticipation) và dư âm (follow-through) nhẹ; xuất hiện theo nhịp (từng chữ/từng ô), không bật tất cả cùng lúc.
5. **Chiều sâu + hậu kỳ:** lớp trước/sau, bóng mềm 1 hướng sáng, hạt/giấy chuyển động theo thời gian; cân sáng/tông các clip chèn cho cùng một bộ.
6. **QA:** phép thử đo được + người chấm khác người dựng.

## 3. Hệ thống chung cho B-roll đồ hoạ của một video
- 1 nền + 1 mực + ≤ 1 màu nhấn; 1 cặp font (serif tác giả Việt hoá + 1 sans); 1 hướng sáng, 1 kiểu bóng; 1 bộ easing cho cả video.
- Bộ hiện tại (tập 18/12): nền `#F0E6CF`, giấy `#F4ECD9`, mực `#211B14`, tối `#15110D`; Instrument Serif VN + Inter (`work/2026-12-18-bylucus-kit/remotion/src/tap50/common.tsx`). Theme video thật vẫn chốt ở D1 (skill con 2).

## 4. Chấm 100 điểm (người chấm ≠ người dựng)
| Tiêu chí | Điểm |
|---|---:|
| Concept, art direction (có lý do theo lời nói) | 20 |
| Bố cục, thứ bậc thị giác (1 điểm nhìn chính) | 15 |
| Chữ (cỡ 3 cấp, dấu Việt, tracking, leading) | 15 |
| Chuyển động (timing, easing, lấy đà, dừng, thoát) | 20 |
| Chiều sâu, ánh sáng, chất liệu | 10 |
| Màu + nhất quán với hệ thống mục 3 | 10 |
| Độ sạch kỹ thuật | 10 |

Mốc: < 60 bỏ · 60–69 làm lại · 70–79 dùng được · 80–89 chuẩn sản xuất · ≥ 90 mẫu.
**Loại thẳng dù tổng cao:** dấu tiếng Việt lệch/rơi · chữ sai, chữ giả lặp lộ · footage méo/kéo giãn · khung cắt trúng chỗ xấu trên mặt (lỗ mũi, nửa mắt) · mảng đen hở khi xoay/nghiêng · hai hiệu ứng trùng ý trong cùng video.

## 5. Lấy, không lấy
- **Lấy hết** khi làm hiệu ứng riêng: quy trình 6 bước, hệ thống chung, thang 100 + loại thẳng, mẫu tham chiếu, người chấm độc lập, và các kỹ thuật ChatGPT gợi ý (mockup 3D có phối cảnh, camera orbit, light leak, film burn, blur-to-sharp, whip pan, match cut, parallax) nếu hợp ý hiệu ứng.
- **Chỉ khi đặt vào video minimal** mới lọc theo `UU-TIEN.md` (vd bỏ rung/nảy mạnh), ghi phần bỏ vào `planning_document.md`.
- Job hiệu ứng làm riêng khai `loai: hieu-ung` trong `<job>/MUC-DICH.md` → cổng D1 của video không chặn render (`tools/hooks/opus-co-khi-gate.sh`, anh Long 18/12).
- **Sửa nhận định sai của nguồn:** ChatGPT và Gem soi 1 khung/giây nên nói thiếu chuyển động ở chỗ có (báo rơi, thẻ trượt). Soi chuyển động phải ≥ 4 khung/giây quanh chỗ chuyển cảnh.
