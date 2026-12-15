---
loai: quy-trinh
cap_nhat: 2026-12-12
nguon: lệnh anh Long 12/12/2026 trong chat; .agents/inbox/gem/PHIEU-GEM-24-xem-video-gop-y.md; work/2026-12-12-gem/BAO-CAO-GEM-24.md; work/2026-12-12-gemini-tham-dinh/kiem/luoi.png
chu_so_huu: anh-long
---
# Gem thẩm định video (anh Long duyệt 12/12/2026)

Dùng [[gemini]] (Gem) làm mắt thẩm định bản dựng, **ngoài** bộ kiểm số. Gem chỉ là ý kiến; nhận lỗi nào là do chỉ huy tự cắt khung đối chiếu.

## Vì sao tin được (test mù GEM-24, 12/12)
- Video thử Kin2 v5, Gem không được đọc ghi chú. Gem bắt **3/4** lỗi anh soi 07/12 (phụ đề 1 chữ, số «50» chờ lời ở 2:42, lớp tối đè cằm), trượt «nửa trên trống quanh giây 56–61».
- Gem nêu thêm 3 lỗi mới, chỉ huy cắt khung xác nhận có thật: 1:09 placeholder «...», 1:24 thẻ che «Tháng 12», 2:12 «40.000.000 đ» bị cắt mép.
- Giới hạn: file nạp qua đường phiếu bị **mất tiếng**; Gem chỉ chấm hình.

## Quy trình
| # | Bước | Ai |
|---|---|---|
| 1 | Render bản cần thẩm định | **DSH** (phiếu chỉ huy, [[giao-viec-dsh]]); chỉ huy không tự render |
| 2 | Nghiệm thu số + gửi MP4 cho anh qua `tools/tg.sh` | Chỉ huy |
| 3 | Viết phiếu từ mẫu `.agents/inbox/gem/MAU-PHIEU-THAM-DINH-VIDEO.md` | Chỉ huy |
| 4 | Lấy video từ Telegram thả vào chat Gem (có tiếng) + bảo Gem làm phiếu | Anh |
| 5 | Cắt khung ở 3 mốc bằng chứng + mọi mốc lỗi Gem nêu, soi lưới | Chỉ huy (vài khung); > 30 khung thì giao DSH |
| 6 | Báo anh: lỗi đã xác nhận / lỗi bác / chưa kiểm | Chỉ huy |

## Luật phiếu
- Đóng vai biên tập viên khó tính, không khen xã giao; không nói với Gem đây là bài kiểm hay cổng duyệt.
- Cấm Gem đọc ghi chú, skill, báo cáo cũ về video đó; đáp án (nếu có) không để trong `$WS`.
- Bắt tả khung ở 3 mốc làm bằng chứng đã xem; không xem/nghe được thì phải ghi dòng đầu.
- Mỗi lỗi có mốc `phút:giây`; soi riêng phụ đề, đồ hoạ khớp lời, khung mặt; chấm 4 mục 1–10; chọn 3 việc sửa trước.

## Liên quan
[[gemini]] · [[trung-thuc-va-nghiem-thu]] · [[giao-viec-dsh]] · [[anh-long]]
