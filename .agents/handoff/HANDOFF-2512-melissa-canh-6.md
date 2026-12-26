# Handoff 25/12/2026 20:15 (bản 6): chuyển việc nặng sang DSH

Đọc bản này trước. Bản 4 chỉ mở khi cần danh sách nhóm đợt 2 hoặc ứng viên hiệu ứng ngoài chữ; bản 5 không cần.
W = `work/2026-12-24-chu-melissaorta`, K = `work/2026-12-18-bylucus-kit/remotion`, T = `assets/reusable/hieu-ung/premium/melissaorta`.

## Lời anh Long mới nhất (25/12, khoảng 20:06, nguyên văn)
«Ưng hết, không bỏ cái nào. Nhưng, token đốt nhanh quá. Liệu em có thể giao bớt cho dsh chút việc chứ»
- Hiểu «ưng hết» là trả lời ba cuộn mẫu gửi 19:26 (8 kiểu, 13 cảnh thêm, 8 chuyển cảnh). Anh **chưa xem** cuộn đợt 1 (cảnh 22-49).
- Từ đây: không chạy `wf-ma.js` hay workflow nhiều agent Opus cho việc này. Lịch 23:35 đã xoá. DSH viết nháp, Opus soi ảnh so và sửa ca khó.

## Phiếu DSH (không tốn hạn mức Claude)
| Phiếu | Việc | Xong thì |
|---|---|---|
| `mau-melissaorta-render-2512e` | `W/ma-89/mau-dot1/mau-dot1-21.v2.mp4` + `dai-v2/` | chạy lại qc, nhìn `canh-32.jpg`, `canh-39.jpg` (26 cảnh kia đã soi ở v1), gửi anh bằng `bash tools/tg.sh file` |
| `melissa-doc-bc-1` | đọc 5 video BC đầu | lấy vài mục `moi`, mở dải khung đối chiếu; đạt thì soạn phiếu cho 35 video còn lại |
| `melissa-ma-khoa-dong-a` | 4 kiểu chữ, tự chạy sau 2512e | soi 4 ảnh ở `W/ma-89/soi/khoa-dong-a/`; đạt thì nhân phiếu cho 44 kiểu còn lại, mỗi phiếu 4 kiểu |

Kết quả ở `.agents/runs/<id>/` (`finished`, `exit`, `RESULT.md`). Chờ bằng một lệnh nền tới khi có `finished`, không dò liên tục.
Lượt thử không đạt: tách phần DSH làm được (khối chữ dạng `ChuMo`) khỏi phần Opus phải làm (vật ngoài chữ, neon, phối cảnh), báo anh trước khi tốn nhiều token.

## Đã xong
- 41/89 kiểu có mã (2 kiểu một phần), 3 nhóm 0 lỗi, mã đã chép `T/ma/`. Cuộn ghép: `K/src/melissaorta/xem-dot1.tsx`; đợt sau chép thành `xem-dot2.tsx`, đánh số từ 50.
- **Chưa làm:** ghi «anh Long ưng 25/12» vào `T/README.md` (dòng Trạng thái đang ghi «chờ anh Long xem mẫu») cho các kiểu trong ba cuộn đó.

## Cần nhớ
- Khoá đã trả hết để DSH ghi được. Tệp `*.xem.tsx` gọi `registerRootThu`.
- Cắt, ghép, render video là việc DSH; ảnh tĩnh `anh-tinh.mjs` thì được chụp. Cổng cơ khí dò cả chữ trong lệnh Bash: ghi tài liệu có nhắc tên lệnh render thì dùng công cụ Write.
- Ít token: soi một ảnh ghép thay vì từng ảnh, không đọc lại nhật ký dài.
- Chưa commit, chưa push: anh chưa bảo.
