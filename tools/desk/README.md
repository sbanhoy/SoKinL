# desk — Brave riêng cho agent (computer use)

Mục đích: agent có một cửa sổ trình duyệt **riêng**, cách ly khỏi Brave anh đang dùng.
Agent bấm chuột, gõ phím trong đó qua CDP. Anh xem được mọi thao tác trên màn hình.

## Anh làm gì

1. Double-click **`tools/desk/Mo-Brave-Agent.app`** (dùng cái này)
2. Đăng nhập các tài khoản cần dùng trong cửa sổ Brave vừa mở, các tab Google/Facebook/TikTok đã mở sẵn
3. Nhắn em: "login xong rồi"

Vì sao dùng `.app` chứ không phải `.command`: macOS chặn tiến trình sandbox mở tài liệu
trong Terminal — double-click `.command` sẽ báo *"Sandbox is not allowed to open documents in
Terminal"*. `.app` chạy script trực tiếp, không qua Terminal, nên không vướng lỗi đó.

Nếu cần chạy tay (Terminal của anh, không qua DSH):

```bash
bash "/Users/luongthanhvanlong/VScode/Content Creater/tools/desk/launch.sh"
node tools/desk/prepare-login.mjs    # mở sẵn 3 tab đăng nhập
```

Log của `.app`: `tmp/desk/launch-app.log`; log của Brave: `tmp/desk/brave.log`.

## Đăng nhập hiện có (kiểm 2026-11-11 12:29)

| Nền tảng | Tài khoản | Bằng chứng |
|---|---|---|
| Google | `longkin93@gmail.com` (có Google AI Pro) | cookie `SID`/`SAPISID`; myaccount.google.com đọc được email |
| YouTube Studio | kênh **Robert Kin** `UCpVaN-tmWvO5_PoINuVVAYg` | vào được trang tổng quan kênh |
| Facebook | **Long Lương**, uid `61585942143391` | cookie `c_user`+`xs`; feed hiện "What's on your mind, Long?", không checkpoint |
| TikTok | **@longkin93** | cookie `sessionid`; tiktokstudio/upload mở được |

Kiểm lại bất cứ lúc nào:

```bash
node tools/desk/ctl.mjs tabs      # các tab đang mở
node tools/desk/prepare-login.mjs # mở lại 3 tab login, chụp ảnh
```

Profile nằm ở `tmp/desk/profile`. Anh đăng nhập lại một lần là đủ, các lần sau mở lại vẫn còn.

## Cách ly thế nào

| | Brave của anh | Brave của agent |
|---|---|---|
| Profile | `~/Library/Application Support/BraveSoftware/...` | `tmp/desk/profile` |
| Cổng CDP | không mở | 9223 |
| Tiến trình | độc lập | độc lập |
| Đăng nhập | của anh | anh đăng nhập riêng, một lần |

Hai instance khác `--user-data-dir` nên không chia sẻ cookie, không chia sẻ tab, không tắt nhau.

## Lệnh agent dùng

```bash
node tools/desk/ctl.mjs tabs                 # liệt kê tab
node tools/desk/ctl.mjs goto <url>           # mở URL
node tools/desk/ctl.mjs shot                 # chụp màn hình -> tmp/desk/out/
node tools/desk/ctl.mjs click <x> <y>        # click toạ độ (viewport, gốc trên-trái)
node tools/desk/ctl.mjs type "<chữ>"         # gõ chữ
node tools/desk/ctl.mjs key <Enter>          # nhấn phím
node tools/desk/ctl.mjs text                 # lấy text trang -> tmp/desk/out/page-text.txt
```

## Cờ sandbox, quan trọng

- `launch.sh` (dùng cho `.command`): **không** có `--no-sandbox` → Brave giữ sandbox bảo mật đầy đủ. Dùng cái này khi đăng nhập tài khoản thật.
- `start.sh`: có `--no-sandbox --disable-gpu`, chỉ dùng khi agent tự mở trong sandbox DSH (bắt buộc, nếu không Brave crash vì "Failed to initialize sandbox"). **Không dùng để đăng nhập tài khoản thật.**

## Giới hạn đã biết

- Profile nằm trong `tmp/desk/profile` (~380MB sau khi login). Xoá `tmp/` là mất toàn bộ đăng nhập.
- CDP cổng 9223 chỉ nghe trên 127.0.0.1, không lộ ra mạng ngoài.
- Không có proxy/VPN. IP vẫn là IP nhà anh. Google vẫn có thể hỏi captcha.
- Site có anti-bot mạnh (Shopee, Facebook) vẫn có thể chặn nếu profile chưa có lịch sử. Đăng nhập bằng tay giúp giảm.
