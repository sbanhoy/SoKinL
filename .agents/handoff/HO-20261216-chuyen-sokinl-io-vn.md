# Handoff: chuyển code từ kimminso.com sang sokinl.io.vn (16/12/2026)

Anh Long lệnh 16/12: «cho chuyển code đi». kimminso.com hết hạn 22/03/2027 (Hostinger), chuyển dần sang sokinl.io.vn.

## Đã xong (chat trước, đã kiểm trình duyệt)
- Zone Cloudflare `sokinl.io.vn` ACTIVE (NS nash/reza.ns.cloudflare.com, đổi ở tino.vn). Mail vẫn ở Tino, MX/SPF/DKIM/DMARC đủ.
- Đang chạy: `studio.sokinl.io.vn` (4317), `framejam.sokinl.io.vn` (2400), `dsh.sokinl.io.vn` (3080) + `house.sokinl.io.vn` (7787) có Cloudflare Access (Owner). Always HTTPS, HSTS, TLS ≥ 1.2.
- `editor.*` anh báo HẾT DÙNG: đã gỡ DNS + ingress bản sokinl. Không tạo lại.
- Chưa chuyển: `claude-gw`, `vay`, `vay-demo`, `online`, `viec`, `chat`, `flow`, `rm` (Vercel). Hỏi anh trước khi chuyển cái nào ngoài 4 trang trên.
- Cloudflare: dùng connector `mcp__claude_ai_Cloudflare__execute` (đã cấp quyền). Zone id sokinl `c860cf2cc4667e145bb6f787009f6d09`. Ghi chú: `map/he-thong/dich-vu.md` mục «Chuyển sang sokinl.io.vn».

## Việc cần làm
1. Liệt kê chỗ dùng `kimminso.com`: `grep -rlE "kimminso\.com" --exclude-dir=node_modules --exclude-dir=.git .` (~235 file, nhiều file là backup/log/queue cũ → KHÔNG sửa file lịch sử: `backup/`, `.agents/runs/`, `queue/`, inbox đã đóng, handoff cũ).
2. Sửa nơi đang sống: `sokinl-ai/app/**` (server.mjs ~35 chỗ `studio.kimminso.com`, MCP httpEndpoint, framejam catalog, redirect), `sokinl-ai/web/**`, `docs/` (trang gh-pages, SEO, canonical), `tools/` (sec-cf-check.sh HOSTS…), `skills/`, `map/`, plist DSH web `--public-url https://dsh.kimminso.com/` (`~/Library/LaunchAgents/com.sokinl.dsh-web.plist`).
3. `sokinl-ai/**` một agent ghi (`map/luat/vung-cam.md` §3) + đang có thay đổi chưa commit của chat khác: `bash tools/scope-claim.sh claim sokinl-ai/app` trước, BỊ GIỮ thì dừng báo. Chỉ đổi chuỗi domain, không đụng code khác; commit đúng file của việc mình.
4. Còn chừa kimminso chạy song song tới khi anh bảo; sau cùng (hỏi anh) đặt 301 kimminso → sokinl bằng Redirect Rule trên zone kimminso.
5. Search Console: repo public đã xác minh (xem memory seo-repo-sokinl-public) → thêm property sokinl.io.vn nếu trang công khai đổi domain (TXT qua Cloudflare).
6. Nghiệm thu: restart Studio đúng cách (`map/he-thong/dich-vu.md`), mở `node tools/browse.mjs https://studio.sokinl.io.vn/ tmp/eyes/...` bấm thử; MCP endpoint `https://studio.sokinl.io.vn/mcp` trả lời. Chạy test của sokinl-ai nếu có.

## Trạng thái 16/12 (chat tiếp nối)
- Đã đổi chuỗi studio/framejam/dsh/house `.kimminso.com` → `.sokinl.io.vn` ở: sokinl-ai/app (server, mcp-server, framejam-bridge, qc-criteria b-mcp/g-web/h-ops; d-framejam chấp nhận cả 2), sokinl-ai/web (4 html), sokinl-ai/LIVE-URLS.txt, docs/index.html, tools (itops/health, youtube, dsh-restart-web + dsh-relink, studio-launchd, dsh-framejam/client, sec-cf-check thêm host sokinl), skills/sokinl-book-summary-9x16/brand.default.json, map (dich-vu, studio, house, su-co, cau-truc-ws, bao-cao). Bản sao trước sửa: `tmp/chuyen-domain-1612/`.
- Plist `~/Library/LaunchAgents/com.sokinl.dsh-web.plist`: public-url sokinl, trusted-host cả sokinl + kimminso. CHƯA nạp lại.
- Giữ nguyên: editor.kimminso (redirect + check h-ops), online/vay/viec/chat/flow/rm, tài liệu lịch sử, luật «không gắn kimminso vào kênh».
- CHỜ ANH (R3, auto mode chặn): `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio` (queue trống lúc kiểm) và `launchctl bootout gui/$(id -u)/com.sokinl.dsh-web; launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.sokinl.dsh-web.plist`.
- Test: npm test xanh; mcp-server.test TC-0137 đỏ CÓ SẴN (đỏ y hệt với bản cũ). Trình duyệt: studio + framejam .sokinl.io.vn mở được, 0 lỗi console, canonical/og đã sokinl (tmp/eyes/sokinl-*-1612.png).
- Chưa làm: 301 kimminso→sokinl (hỏi anh), Search Console (gh-pages vẫn github.io nên chưa cần). Chưa commit.
- 16/12: anh đã chạy 2 lệnh R3; đã kiểm: httpEndpoint + 70 link kit = studio.sokinl.io.vn, editor.kimminso → studio.sokinl (301), DSH web chạy với public-url sokinl.
