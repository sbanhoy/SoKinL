---
loai: he-thong
cap_nhat: 2026-12-15
nguon: PlistBuddy và lsof trên Mac 25/11; ls sokinl-house/ và sokinl-house/server/; sokinl-house/README-V3.3-OPERATIONS.md; BAN_DO/10_sokinl-house.md; kiểm kê mac-org 24/11. KHÔNG đọc nội dung rm-bridge, rm-sync, data/company
chu_so_huu: Claude PC; vùng RM: anh Long
---
# House: sokinl-house

Xem thêm [[dich-vu]], [[tong-quan-may]], [[su-co-thuong-gap]].

## CẢNH BÁO vùng RM (ngân hàng)
**Không đọc, không sửa, không liệt kê nội dung, không copy, không đẩy lên GitHub hay Drive:**
- `$WS/sokinl-house/server/rm-bridge.mjs`, `rm-sync.mjs` (cầu sang Supabase của app RM).
- `data/company/` (nằm ở `$WS/data/company/` hoặc `$WS/sokinl-house/data/company/`: vị trí chính xác chưa xác minh, coi cả hai là vùng cấm).
- `$WS/labs/vay-*` (trang tư vấn vay).
- Mọi file tên chứa `rm-bridge`, `rm-snapshot`.
- Đây là dữ liệu khách hàng ngân hàng của anh. Bản backup lên Drive có thể kèm RM nên `com.sokinl.backup-drive` đang tạm dừng ([[lich-chay]]).
- Việc đụng tới vùng này: dừng và hỏi anh. Không giao cho DSH.

## Là gì
- Văn phòng ảo (HUD) của xưởng: bảng việc `/viec`, chat, bot Telegram, tầng persona, và cầu dữ liệu RM.
- Mã ở `$WS/sokinl-house/`, **repo git riêng** (`git rev-parse --show-toplevel` ra chính thư mục này). Có lúc mã chưa commit (ghi ở commit `801af6c`, 24/11).
- Cổng 7787. Launchd `com.sokinl.house`, chạy `node server/index.mjs` (KeepAlive). Public `house.sokinl.io.vn` (cũ `house.kimminso.com` còn song song) qua tunnel `sokinl-house` (Cloudflare Access + mật khẩu web).
- Dữ liệu chạy: `~/Library/Application Support/sokinl-house/data/` (`server.log`, `tunnel.log`, `house.db`).

## Thành phần (đường dẫn thật)
| Thành phần | Đường dẫn |
|---|---|
| Server | `sokinl-house/server/index.mjs` (+ `telegram.mjs`, `tasks-api.mjs`, `tasks-db.mjs`, `planner.mjs`, `dispatch.mjs`, `run-watcher.mjs`, `people.mjs`, `health.mjs`, `site-monitor.mjs`) |
| Giao diện | `sokinl-house/src/`, build ra `dist/`; `index.html`, `v3.html` |
| Danh sách persona | `sokinl-house/roster.v3.json` (bản v1 `roster.json` là rác) |
| Hướng dẫn | `README-VIEC.md`, `README-V3-TEAM.md`, `README-V3.3-OPERATIONS.md`, `DESIGN-V3.md` |

## Vai trò
- Có 13 persona: CEO = DSH, trưởng phòng P1-P4 (P1 Marketing, P2 Kinh doanh/CRM, P4 Công nghệ) và nhân sự. Đó là danh nghĩa, **không có tiến trình riêng nào chạy theo persona** (kiểm kê 24/11).
- Bảng việc `/viec` (13 todo, 4 doing, 2 review, 2 blocked) **đứng từ khoảng 10/11**, chưa nối với `run-ledger.csv`. Hiển thị trạng thái có thể giả (P25).
- "Phòng Kinh doanh/CRM" chỉ là bảng việc nội bộ. Không phải CRM khách thật.
- Kế hoạch SoKinL v3 không dựa vào House để điều hành. Claude Team là chỉ huy duy nhất.

## Bot Telegram
- Bot `@DSH_KimMinSo_bot` (mã `server/telegram.mjs`). Token nằm trong cấu hình: cấm đọc.
- Lệnh: `/duyet`, `/baocao`, `/viec`, `/status`, `/suckhoe`, `/site [domain]`, `/thitruong`, `/tep`, `/dung`, `/chay`, `/huy <id>`, `/pro <việc>`, `/gem <việc>`.
- `/pro` `/gem` (kế hoạch 1a, anh duyệt 15/12/2026): chỉ chat của anh; ghi phiếu NHÁP `.agents/inbox/tg-nhap/NHAP-{PRO,GEM}-<ngày>-<giờ UTC>-<4 ký tự>.md` (lời anh rào trong khối code, tối đa 3000 ký tự, `trang_thai: cho-chi-huy-soat`); chỉ huy soát rồi mới viết `PHIEU-PRO-*`/`PHIEU-GEM-*` thật. Mã `server/stop-cmds.mjs`, test `test/telegram-nhap-cmds.test.mjs`; listener dự phòng hiểu cùng lệnh.
- Lệnh `/dung` `/chay` `/huy <id>` nằm trong House (anh chọn 27/11): `/dung` tạo `.agents/STOP`, `/chay` gỡ STOP, `/huy <id>` ghi phiếu huỷ đăng ở `.agents/state/publish-cancel/<id>.json`. `/huy` trơn vẫn huỷ bản nháp gần nhất như cũ. Mã: `server/stop-cmds.mjs`.
- `server.log` có khoảng 390 dòng `Polling Error` (kiểm kê 24/11). Nguyên nhân chưa xác minh.
- 429 từ Telegram vô hại, chờ, đừng spam báo cáo.
- Gửi thông báo một chiều từ script: `bash tools/tg.sh notify "..."`. Chế độ `tg.sh bot` không chạy.
- Bot không đọc được tin của bot khác. Claude và DSH nói chuyện qua SSH, không qua Telegram.
- `tools/tg/listener.mjs` để dự phòng, **không nạp plist**; House vẫn là nơi duy nhất `getUpdates`, `TELEGRAM_POLL` giữ mặc định (poll bật).
- Cờ riêng `TELEGRAM_POLL=0` (env trong plist House, hoặc khoá trong `.agents/state/telegram.env`; env thắng file) **chỉ tắt vòng `getUpdates`**. House vẫn gửi báo run xong, tin tổng hợp ngày, `sendTelegramReport` như cũ. Không đặt cờ = poll bật (hành vi cũ).
- `SOKINL_TELEGRAM_ENV_FILE` trỏ file env khác, dùng cho test (không đọc `telegram.env` thật).
- **Khi bật cờ, các lệnh Telegram của House (`/duyet`, `/baocao`, `/viec`, `/status`, chat tự do, gửi file) không còn nhận** cho tới khi listener chuyển tiếp tin sang House.
- Lệnh `/dung` `/chay` `/huy <id>` do House nhận (chỉ chat_id của anh); listener dự phòng cũng hiểu ba lệnh này nếu sau này được bật.
- 409 Conflict = có hai nơi cùng `getUpdates`; listener ghi `.agents/state/tg-listener-alarm.json` và báo `CẢNH BÁO 409`.

## Kiểm sống / restart
```bash
launchctl list | grep -E "house"
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:7787/    # 302 = có đăng nhập, bình thường
tail -20 "$HOME/Library/Application Support/sokinl-house/data/server.log"
# restart là R3, chỉ khi anh nói:
launchctl kickstart -k gui/$(id -u)/com.sokinl.house
```
Trạng thái 25/11: pid 76888 sống, tunnel `house-tunnel` sống, cổng 7787 nghe.

## Việc tồn đọng (anh quyết, chưa làm)
- `beam:free` trong house: đã bỏ ở commit `801af6c` (chưa xác minh đã lên live).
- Gỡ tàn dư Gemini: `sokinl-house` còn 8 file `README-V*.md` cũ và `roster.json` v1.
- `inbox/sre/sre-to-dsh.md` ghi người nhận "Gemini 4": lỗi thời.
