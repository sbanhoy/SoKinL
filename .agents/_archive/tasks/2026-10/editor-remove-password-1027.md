# Task: Bỏ yêu cầu nhập mật khẩu trang editor (editor.kimminso.com)

<!-- meta
mode=accept-edits
effort=low
timeout_min=15
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T17:05+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-ai/app/access.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/go-live.sh
write_scope=.agents/reports/editor-remove-password-1027.md
qc=cd sokinl-ai && node --check app/access.mjs && node --check app/server.mjs
qc=curl -sI http://127.0.0.1:4317/ | head -1 | grep -q 200
qc=curl -s http://127.0.0.1:4317/api/kits | grep -q '\['
qc=curl -sI http://127.0.0.1:4317/login | head -1 | grep -q 200
-->

## Yêu cầu của anh Long (2026-10-27 16:53)
"anh muốn bỏ yêu cầu nhập mật khẩu trang editor em ạ"
Trang editor (sokinl-ai, port 4317, domain editor.kimminso.com) hiện tại bắt nhập mật khẩu qua /login. Cần bỏ hoàn toàn yêu cầu nhập mật khẩu để vào thẳng studio không cần đăng nhập hay token.

## Việc phải làm
1. Trong `sokinl-ai/app/server.mjs`:
   - Bỏ bắt buộc mật khẩu: mặc định editor chạy ở chế độ mở (không yêu cầu mật khẩu).
   - Chỉ yêu cầu token khi có biến môi trường `SOKINL_REQUIRE_AUTH=1`:
     ```javascript
     const REQUIRE_AUTH = process.env.SOKINL_REQUIRE_AUTH === "1";
     const ACCESS_TOKEN = REQUIRE_AUTH ? (process.env.SOKINL_ACCESS_TOKEN || "") : "";
     const accessGate = makeAccessGate({ token: ACCESS_TOKEN, brand: "SoKinL AI" });
     ```
2. Trong `sokinl-ai/app/access.mjs`:
   - Khi `!token`:
     - Giữ cho mọi request ngoài `/login` chạy thẳng (trả về false để server.mjs xử lý, không chặn, không 401).
     - Định nghĩa `openHtml(brand)` có `<meta http-equiv="refresh" content="0; url=/"/>` và nút `<a class="btn" href="/">Vào studio</a>`.
     - Riêng route `/login`:
       - `HEAD /login`: trả về HTTP 200 (res.end() không body) để các script kiểm tra health check không bị lỗi.
       - `GET /login`: trả về HTTP 200 kèm trang openHtml chuyển hướng tự động về `/`.
       - `POST /login`: trả về HTTP 302 chuyển hướng về `/`.
3. Trong `sokinl-ai/go-live.sh`:
   - Dòng 25: Chạy server sokinl-ai không truyền SOKINL_ACCESS_TOKEN:
     `PORT=4317 node sokinl-ai/app/server.mjs > /tmp/sokinl-main.log 2>&1 &`
   - Cập nhật thông báo hiển thị trong `go-live.sh` (và LIVE-URLS.txt):
     `Main Studio : $MAIN_URL (mở tự do, không cần mật khẩu)`
4. Restart service 4317 an toàn:
   - Restart tiến trình port 4317 (chỉ kill process `sokinl-ai/app/server.mjs`, không đụng tunnel hay process khác):
     `pkill -f "node sokinl-ai/app/server.mjs"`
     `PORT=4317 node sokinl-ai/app/server.mjs > /tmp/sokinl-main.log 2>&1 &`
   - Chờ 2s để server khởi động.
5. Verify bằng chứng:
   - `curl -sI http://127.0.0.1:4317/` -> HTTP 200 (không 302).
   - `curl -s http://127.0.0.1:4317/api/kits` -> trả về JSON kits (không 401).
   - `curl -sI http://127.0.0.1:4317/login` -> HTTP 200 (HEAD không loop).
   - `curl -sI https://editor.kimminso.com/` -> HTTP 200 (không 302 sang /login).
6. Viết `.agents/reports/editor-remove-password-1027.md`:
   - Tóm tắt thay đổi, diff tóm lược, output 4 lệnh verify trên.

## Acceptance
- [ ] `node --check app/access.mjs` và `node --check app/server.mjs` pass.
- [ ] Truy cập `http://127.0.0.1:4317/` và `https://editor.kimminso.com/` trả về HTTP 200 trực tiếp, không bắt đăng nhập / không 302.
- [ ] `/api/kits` trả về dữ liệu bình thường mà không cần cookie/token.
- [ ] `/login` trả về 200 (HEAD) giữ nguyên tương thích script giám sát.
- [ ] Chỉ sửa file trong `write_scope`.
