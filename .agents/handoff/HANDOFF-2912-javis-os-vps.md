# HANDOFF 29/12/2026: Javis OS lên VPS (CHỜ ANH DUYỆT, chưa cài gì)

Repo: github.com/blogminhquy/javis-os, bản 0.814.0, commit đã quét `8235e2a58b3ab9b7e9845249d3f186bcf8cac37c`.
Quét tĩnh có trọng điểm (server ~719 tệp py, main.py 45.295 dòng), KHÔNG đọc hết từng dòng, chưa chạy thử.

## Kết quả
- Không thấy mã giấu, tệp nhị phân lạ. Chuỗi giống khoá chỉ nằm trong tests/ (chưa soi từng cái).
- GitHub và git.javisos.com cùng commit lúc quét. MIT.
- Cổng đăng nhập nhận ra khách qua Cloudflare Tunnel (server/bot_shield.py:119, server/main.py:2874).
- Rủi ro: AI chạy bypassPermissions; terminal web; compose gốc mở 0.0.0.0:7777, ai mở trước thành chủ;
  watchtower + guard cầm docker.sock; cập nhật không kiểm chữ ký; gói Store miễn phí chưa ký;
  pypdf 6.21.4 dính GHSA-vxwm-8m4v-3m2w (HIGH, vá ở 7.2.0); ping hằng ngày api.javisos.com;
  README ghi đã có người bị khoá tài khoản Claude khi chạy nền trên VPS bằng gói.
- VPS: user ubuntu sudo không mật khẩu, 2 nhân tải ~6, ổ trống 23 GB (89%), chưa có Docker, cổng 7777 trống.

## Plan
1. Đợi render xong; cài Docker; kiểm Studio, tunnel vẫn chạy.
2. Dựng image từ đúng commit trên, WITH_BROWSER_DEPS=0; compose riêng: 127.0.0.1:7777, không watchtower/guard,
   không mount thư mục ubuntu, giới hạn 1 nhân / 2 GB, chặn 169.254.169.254.
3. Đặt sẵn mật khẩu chủ, JAVIS_REQUIRE_LOGIN=1, JAVIS_TERMINAL=0, JAVIS_ENABLE_USER_PLUGINS=false,
   JAVIS_AUTO_INSTALL_CLIS=0, JAVIS_INSTALL_PING_URL="", tắt các *_AUTO_UPDATE.
4. Vào qua SSH tunnel, bấm thử trình duyệt thật, bật 2FA. Thử một brain rỗng.
5. Tuần sau mới xét tên miền (Cloudflare Access) và nối dữ liệu.
Gỡ: docker compose down, xoá volume.

## Chờ anh
Duyệt plan; chọn não (đề xuất khoá API DeepSeek riêng, đặt hạn mức; không dùng gói Claude).

## Cập nhật 29/12 chiều: ANH ĐÃ DUYỆT PLAN
- Anh bảo «lên sàng tất cả AI anh đang có xem»: đã liệt kê, CHỜ anh chọn não. Chưa cắm khoá nào.
- Đề xuất đổi: dùng Command Code sẵn có (OpenAI-compatible, https://api.commandcode.ai/provider/v1), model
  deepseek/deepseek-v4.1-flash. Không cần mua khoá mới. Chưa thử với Javis; lượt gọi sẽ không vào sổ gateway.mjs.
- Đang chép mã + compose.yml + .env (mật khẩu ngẫu nhiên, 600) vào VPS ~/javis-os. Lệnh chép quá 300 s, chạy nền,
  CHƯA xác nhận xong: kiểm ~/javis-os/{compose.yml,.env,src/VERSION} trước khi làm tiếp.
- Đang chờ VPS hết render 4 phút liền mới cài Docker (docker.io, docker-compose-v2, docker-buildx từ apt).
  Khi cài: NEEDRESTART_MODE=l để apt không tự khởi động lại Studio; sau đó kiểm sokinl-studio, sokinl-tunnel, 4317.
- Rồi: build, chặn 169.254.169.254 ở chain DOCKER-USER (giữ qua reboot), up, kiểm trình duyệt qua SSH tunnel.

## 29/12, anh chốt não cho Javis
- (1) DeepSeek V4.1 Flash qua Command Code LÊN TRƯỚC: anh cho phép đưa khoá Command Code vào Javis trên VPS.
  Trong Javis: thẻ OpenAI Compatible, base https://api.commandcode.ai/provider/v1, model deepseek/deepseek-v4.1-flash.
- (2) Sau khi (1) ổn: Claude Team, Claude Pro, Gemini Pro (Gem), Flow/Veo. AGENTS.md §0.1 đã sửa, CHƯA commit.
  Khi làm (2) sửa luôn map/phong-ban/gemini.md (mục Điều cấm) và viết ghi chú map/he-thong/javis-os.md.
- Mã + compose.yml + .env đã lên ~/javis-os đủ (4.041 tệp, 0.814.0). Docker chưa cài, còn chờ VPS hết render.

## 29/12 ~15h: BƯỚC (1) XONG. Chi tiết: map/he-thong/javis-os.md
Chrome thật: đăng nhập + chat DeepSeek trả lời đúng (tmp/eyes/javis-4-chat.png). Còn: anh bật 2FA; bước (2) các AI khác.
NGHI HỎNG, chưa thử: tools/llm/gateway.mjs không gửi CommandCode-Session-Id, dòng sổ cuối 23/12 trước hạn; DSH thiếu
compat promptCacheKeyMode. Tài liệu: https://commandcode.ai/docs/provider#session-id
Chưa commit: AGENTS.md, map/he-thong/javis-os.md, map/00-bat-dau.md (file này có sửa dở của chat khác từ trước).

## 29/12 ~15h30: chuyển vá thành plugin + sửa mã phiên trên Mac
- Javis: mã gốc, plugin `commandcode-session` gắn chỉ đọc. Chrome thật chat đúng (tmp/eyes/javis-5-plugin.png).
- Mac: gateway.mjs, ask.sh, sre-daemon.mjs, proposer_llm.py, cmdcode, tu_duyet_m3.mjs gửi mã phiên; gateway gọi thật 200.
- DSH app 0.2.2-rc.5 không hỗ trợ promptCacheKeyMode -> cài DSH 0.3.0-rc.4 ở ~/dsh-cli (như VPS); run-task, night-run,
  dsh-chat, limit-resume trỏ sang đó. Lui: ~/claude-bridge/run-task.v4-pre-dsh03-2912.sh. App DSH (giao diện) vẫn lỗi tới khi anh cập nhật.
- Còn: sre-daemon trên Mac đang chạy mã cũ, cần khởi động lại (R3, chờ anh); anh bật 2FA Javis; nối AI nhóm (2).

## 29/12 ~15h45: anh muốn Javis có trang riêng trên tên miền (CHƯA mở)
- Cách làm: javis.sokinl.io.vn, tunnel RIÊNG tên `javis` (không restart sokinl-tunnel của khách), trỏ 127.0.0.1:7777 trên VPS.
- Thứ tự: Cloudflare Access (chỉ email anh, mã một lần) -> tunnel + service -> DNS -> JAVIS_SECURE_COOKIE=1 -> thử Chrome + điện thoại.
- Vướng: auto mode chặn mcp__claude_ai_Cloudflare__execute (kể cả chỉ đọc). Chờ anh cho phép hoặc tự tạo Access. Không đi vòng bằng cert.pem.
- Anh hỏi sao còn dùng Mac: đã đề xuất tắt studio, sre-daemon, night-run, tick trên Mac + xoá ~/dsh-cli + sửa luật «xưởng ở VPS»; CHỜ anh gật.

## 29/12 ~15h50: anh duyệt, ĐÃ tắt studio, sre-daemon, night-run, tick trên Mac; xoá ~/dsh-cli; sửa luật «xưởng ở VPS» (Mac + VPS)
Script trỏ ~/dsh-cli tự lùi về app DSH cũ. MCP sokinl-studio trên Mac có thể không dùng được vì Studio Mac đã tắt (chưa thử).
Còn: mở javis.sokinl.io.vn (chờ quyền Cloudflare), 2FA, AI nhóm (2).
