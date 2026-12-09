# BÁO CÁO PRO-01: xác nhận đấu nối Pro (08/12/2026)

## (a) Mình là ai
- `get_usage`: `plan: Pro`. Hạn mức 5 giờ: dùng 2% (reset sau ~4h53m). Tuần, mọi model: dùng 34% (reset 12/12).
- Chạy trong app Claude Code (tab Code), lệnh chạy trên Mac, model Sonnet 5.5.

## (b) Thấy `$WS` chưa
- Có. `$WS` = `/Users/luongthanhvanlong/VScode/Content Creater`, đọc/ghi được.
- `.agents/inbox/pro/` hiện chỉ có 2 file: `PHIEU-PRO-01-xac-nhan-dau-noi.md`, `README.md`.
- Đã đọc: `map/00-bat-dau.md`, `map/phong-ban/pro-ca-nhan.md`, `.agents/inbox/pro/README.md`.

## (c) Hộp cũ trên PC `E:\AI\Claude\hop-viec\pro-ca-nhan\`
- **Không kiểm được.** Từ Mac, `ssh Long@100.80.219.58` (admin-pc qua Tailscale) báo `connect to host 100.80.219.58 port 22: Operation timed out`. PC không mở SSH vào, hoặc không cho Mac gọi sang.
- Lệnh `.\tools\hop-viec.ps1 -Cho pro-ca-nhan` là PowerShell trên PC, phiên này không chạy được.
- Cần anh hoặc phiên Pro mở trên PC liệt kê tên file trong hộp đó.

## (d) Chỗ mơ hồ trong hướng dẫn
1. `map/00-bat-dau.md` mục 2, dòng Pro: hộp việc chỉ ghi `E:\...\pro-ca-nhan\`, chưa nhắc hộp mới `.agents/inbox/pro/`. Pro đọc bản đồ trước sẽ đi nhầm hộp.
2. `pro-ca-nhan.md` nói Pro "chạy trong app Claude trên PC", nhưng phiên này chạy lệnh trên Mac và không tới được ổ E:. Hai hộp (Mac/PC) mỗi phiên chỉ thấy một bên, chưa ghi khi nào dùng hộp nào ngoài "việc minimal cũ ở PC".
3. Phiếu đòi trả lời (c) nhưng Pro ở Mac không có đường sang PC. Nên ghi trong README: nếu không thấy ổ E: thì ghi "không kiểm được", không coi là lỗi đấu nối.
4. README bước 2 bảo đọc `map/00-bat-dau.md`; bảng mục 2 trong đó không có `.agents/inbox/pro/README.md` trong danh sách đọc của Pro.

## Kết luận
Đấu nối Mac thông: Pro đọc phiếu, ghi báo cáo, báo lại được. Hộp PC chưa xác minh từ phía Mac.
