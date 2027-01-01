---
loai: he-thong
cap_nhat: 2026-12-29
nguon: kiểm trực tiếp Mac 25/11 (launchctl list, lsof -iTCP -sTCP:LISTEN, PlistBuddy, pm2 ls, cloudflared yml chỉ lấy hostname); BAN_DO/20_van-hanh-su-co.md
chu_so_huu: Claude PC (đọc); anh Long (duyệt restart, đổi plist, tunnel)
---
# Dịch vụ đang chạy trên Mac

Xem thêm [[tong-quan-may]], [[lich-chay]], [[studio]], [[house]], [[su-co-thuong-gap]].

**Luật restart:** restart dịch vụ, sửa plist, đổi tunnel đều là R3. Chỉ chạy khi anh nói rõ. Studio chỉ restart khi `/api/queue` không có job chạy.

> **29/12/2026 (anh Long duyệt):** xưởng ở VPS. Trên Mac đã tắt hẳn (`launchctl disable`, giữ plist): `studio`, `sre-daemon`, `night-run`, `tick`. Còn chạy: `claude-rc`, `rc-log-trim`, `backup-drive`, `apfs-snapshot`. Studio thật: `sokinl-studio.service` trên VPS. Bật lại: `launchctl enable gui/$(id -u)/<label>` rồi `bootstrap`; chỉ khi anh bảo. Bảng dưới là số đo cũ.

## Bảng dịch vụ (đo 25/11/2026)
| Dịch vụ | Cổng | Label launchd | File chạy | Sống? | Cách kiểm | Cách restart (R3) |
|---|---|---|---|---|---|---|
| Studio | 4317 | `com.sokinl.studio` | `node sokinl-ai/app/server.mjs` | Sống. Lần thoát trước `-15` (bị kill), vừa khởi động lại khoảng 45 phút trước lúc đo | `curl -s http://127.0.0.1:4317/api/health` | `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio` |
| Tunnel studio | 20242 (metrics) | `com.sokinl.tunnel-studio` | `cloudflared tunnel run sokinl-ai` | Sống | `launchctl list \| grep tunnel-studio` có PID | `kickstart -k` label tương ứng |
| House | 7787 | `com.sokinl.house` | `node server/index.mjs` (thư mục `sokinl-house/`) | Server sống | `curl -o /dev/null -w "%{http_code}" http://127.0.0.1:7787/` (302 là có đăng nhập) | `kickstart -k gui/$(id -u)/com.sokinl.house` |
| Tunnel house | 20241 (metrics) | `com.sokinl.house-tunnel` | `cloudflared --config ~/.cloudflared/house.yml run sokinl-house` | Sống | như trên | `kickstart -k` |
| DSH web | 3080 | `com.sokinl.dsh-web` | `dsh web --port 3080 --no-open --public-url https://dsh.sokinl.io.vn/ ...` | Sống (401 khi chưa đăng nhập là bình thường) | `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3080/` | `kickstart -k` |
| FrameJam UI | 2400 | không có launchd | `npx -y framejam --stdio` (pid 32678) | Sống nhưng không ai giữ. Chết là không tự dậy | `curl -o /dev/null -w "%{http_code}" http://127.0.0.1:2400/` | chạy lại `npx -y framejam` |
| Tunnel framejam | 20243 (metrics) | `com.sokinl.framejam-tunnel` | `cloudflared --config ~/.cloudflared/framejam.yml run framejam` | Sống | `launchctl list` | `kickstart -k` |
| Máy chủ Remote Control (PA1, từ 25/11) | không (chỉ kết nối ra ngoài) | `com.sokinl.claude-rc` | `~/claude-bridge/rc/claude-rc.sh` → `claude remote-control --name "SoKinL Mac" --permission-mode default --spawn same-dir` (cwd `$WS`) | Sống từ 25/11 22:12, `Connected` | `launchctl print gui/$(id -u)/com.sokinl.claude-rc \| grep state`; log `~/Library/Logs/sokinl/claude-rc.log` | `kickstart -k` label; tắt hẳn: `launchctl bootout gui/$(id -u)/com.sokinl.claude-rc` (R3). Có `$WS/.agents/STOP` thì không mở |
| SRE daemon | không | `com.sokinl.sre-daemon` | `node tools/itops/sre-daemon.mjs --daemon` | Sống, chu kỳ 60 giây | `.agents/state/sre-status.json`, log `.agents/logs/sre-daemon.log` | `kickstart -k` |
| Tunnel hệ thống | 20244? | system daemon `com.cloudflare.cloudflared` | `/opt/homebrew/bin/cloudflared` (pid 343) | Sống. Vai trò chưa xác minh | `ps -p 343` | không đụng |
| Tailscale | không | tiến trình `tailscaled` (pid 345) | `/opt/homebrew/opt/tailscale/bin/tailscaled` | Sống | `tailscale ip -4` | không đụng, mất là mất SSH |
| PostgreSQL | 5432 | brew `postgresql@16` | postgres | Sống. Có thể chỉ phục vụ paperclip cũ (chưa xác minh) | `lsof -iTCP:5432 -sTCP:LISTEN` | không đụng |
| sokinl-ai MCP | không (stdio) | do DSH/Claude spawn | `node sokinl-ai/app/mcp-server.mjs` | Có 2 tiến trình (pid 18115, 32657) | `ps -axo pid,etime,command \| grep mcp-server` | tự thoát khi phiên đóng |

## Tên miền và tunnel
| Domain | Tunnel / config | Cổng nội bộ | Bảo vệ |
|---|---|---|---|
| `studio.sokinl.io.vn` (cũ `studio.kimminso.com`, `editor.kimminso.com`) | `sokinl-ai`, `~/.cloudflared/config.yml` | 4317 | Anh xác định public có chủ đích (luật 9). Tài liệu cũ ghi passcode `/login`: lệch, chưa xác minh |
| `house.sokinl.io.vn` (cũ `house.kimminso.com`) | `sokinl-house`, `~/.cloudflared/house.yml` | 7787 | Cloudflare Access + mật khẩu web |
| `dsh.sokinl.io.vn` (cũ `dsh.kimminso.com`) | cùng tunnel house | 3080 | Cloudflare Access (OTP) + DSH 401 |
| `framejam.sokinl.io.vn` (cũ `framejam.kimminso.com`) | `framejam`, `~/.cloudflared/framejam.yml` | 2400 | Không thấy lớp đăng nhập riêng |

**Chuyển sang `sokinl.io.vn` (16/12/2026, kimminso.com hết hạn 22/03/2027):** zone Cloudflare `sokinl.io.vn` cùng tài khoản; mail vẫn ở Tino (MX/SPF/DKIM `tino`/DMARC đã chép, autodiscover + webmail để DNS only). Zone **active** 16/12 17:46 (NS `nash`/`reza.ns.cloudflare.com`, đổi ở tino.vn/clientarea → Tên miền → Đổi nameserver). `studio`, `framejam`, `dsh`, `house` `.sokinl.io.vn` (editor bỏ 16/12, anh báo hết dùng) đã có DNS + ingress (cùng tunnel bản kimminso); `dsh`, `house` nằm trong 2 app Access cũ (policy Owner). Always HTTPS, HSTS, TLS ≥ 1.2 giống kimminso. Code đã chuyển chuỗi domain 16/12 (sokinl-ai/app, web, LIVE-URLS, docs/index.html, tools, plist DSH web có thêm trusted-host sokinl, giữ kimminso song song); anh đã restart Studio + nạp lại plist DSH web 16/12, URL động (MCP httpEndpoint, link kit, redirect editor) đã trỏ sokinl. Tài liệu lịch sử (docs/*-2026-11-*, specs, backup, runs) giữ nguyên. Script: `node tools/cf/sokinl-dns.mjs` (dry-run), bản chép DNS Tino `tools/cf/sokinl-tino-snapshot.json`.

Bảo mật web: anh đã xử lý, agent KHÔNG can thiệp (luật 9). File credentials tunnel trong `~/.cloudflared/`: cấm đọc.

## Đã tắt / chết / ma (đừng bật lại khi chưa hỏi)
| Mục | Trạng thái 25/11 |
|---|---|
| `com.sokinl.agy-worker` | `launchctl print-disabled` = disabled. Cầu Gemini đã chết từ 09/11 |
| `com.sokinl.icloud-keepalive` | disabled. Script `tools/icloud-keepalive.sh` không còn |
| `com.sokinl.studio-flow` | disabled (Flow 4318 đã chết) |
| `sh.dsh.gemini-provider` | Không có trong `launchctl list`, không nghe cổng 9788 |
| `com.sokinl.backup-drive` | Đã gỡ khỏi launchd 25/11, TẠM DỪNG. Xem [[lich-chay]] |
| pm2 `paperclip`, `cloudflared` | Báo `online` nhưng mem 0b, thư mục `~/paperclip/paperclip-new` không có. Mục ma, không dùng |
| `.plist.bak-*` trong LaunchAgents | Bản sao lưu. Không sửa, không nạp |

## Cổng khác thấy khi quét
- 5000, 7000: ControlCenter macOS (AirPlay). 14001: CamScanner. 9230, 54983: app DSH. 56508: tiến trình Claude. Không phải dịch vụ của xưởng.

## Lệnh kiểm chung
```bash
launchctl list | grep -i -E "sokinl|dsh|house|framejam|cloudflared"
lsof -iTCP -sTCP:LISTEN -n -P | head -40
pm2 ls
launchctl print-disabled gui/$(id -u) | grep -i sokinl
```
