# cc-chat — web chat riêng, nói trực tiếp với model qua Command Code

Khác với `sokinl-house` (chat team/roster): cái này là chat 1-1 với model thật, key nằm ở server.

```bash
cd cc-chat
./run.sh start     # http://192.168.1.27:3099 — bind 0.0.0.0, mở luôn cho máy khác trong LAN
./run.sh status
./run.sh stop
CC_HOST=127.0.0.1 ./run.sh start   # chỉ máy này (localhost)
```

- **LAN:** mặc định `CC_HOST=0.0.0.0` → mở từ điện thoại/máy khác cùng Wi-Fi: `http://<IP-Mac>:3099`. Lấy IP: `ipconfig getifaddr en1`. Đổi mạng thì IP đổi theo.
- **Không có mật khẩu:** ai vào cùng Wi-Fi cũng chat được và tiêu credit của key. Muốn chặn thì thêm token/allowlist IP.

- Key: `.agents/state/cmdcode.env` (`CMD_API_KEY`) hoặc env — không gửi xuống trình duyệt.
- Model: dropdown lấy từ `/api/models`, chỉ giữ model chạy được qua `/chat/completions` (83/94).
- Lịch sử: `localStorage` của trình duyệt; nút Dừng cắt stream; hiện dòng "đang nghĩ…" khi model trả `reasoning_content`.
- Chạy nền vĩnh viễn: dùng `com.ccchat.server.plist` (cần quyền ghi `~/Library/LaunchAgents`).
