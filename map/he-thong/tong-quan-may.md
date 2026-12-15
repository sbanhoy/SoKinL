---
loai: he-thong
cap_nhat: 2026-12-08
nguon: CLAUDE.md (PC) mục Hạ tầng; kiểm trực tiếp trên Mac 25/11 (launchctl, lsof, df, tailscale ip); BAN_DO/20_van-hanh-su-co.md; plans/claudeteam-th-suy-ngh-polished-fox.md §2
chu_so_huu: claude-team-pc (quản lý hệ thống); duyệt R3: anh Long
---
# Tổng quan máy: Mac mini và PC

Quay lại [[00-bat-dau]]. Chi tiết: [[dich-vu]], [[lich-chay]], [[cau-claude-bridge]], [[su-co-thuong-gap]].

## Mac mini (xưởng 24/7)
- Phần cứng: Apple M4, RAM 16 GB, macOS 26.7.1. Đo RAM trống 25/11: khoảng 5,9 GB.
- User: `luongthanhvanlong`. Cổng SSH 22, đăng nhập bằng key.
- Tailscale: node `mac-mini-1`, IP `100.108.187.23` (xác nhận 25/11 bằng `tailscale ip -4`). Chỉ dùng IP Tailscale này để vào Mac. IP LAN và IP các node khác không ghi ở đây.
- Node cũ `mac-mini` đã chết. PC là node `admin-pc`.
- Không mở SSH hay cổng dịch vụ ra internet. Truy cập ngoài nhà chỉ qua Tailscale (luật 8). Ngoại lệ có chủ đích: các trang web qua tunnel Cloudflare, xem [[dich-vu]] (luật 9, anh đã xử lý bảo mật web).
- Claude Code: kế hoạch v3 coi Mac có phiên Claude Code (tầng 2, môi trường SSH "Macmini", xem [[tang-2-claude-mac]]). `CLAUDE.md` (PC) còn ghi "Mac không cài Claude Code", kế hoạch ghi cần sửa. Trạng thái cài đặt chính xác: chưa xác minh.
- Ổ: 228 GiB. Sau dọn 25/11 trống khoảng 36,8 GB. Số đo lại cùng ngày: `df /` báo 32 GiB trống; `/api/queue` báo `diskFreeMB` 32436. Dùng số đo mới nhất, đừng tin số cũ.
- Auto-login và tự khởi động sau mất điện: TẮT (chưa xác minh lại).

## Vào Mac từ PC
```powershell
cd E:\AI\Claude
.\tools\mac-run.ps1 -Script 'cd "$WS"; git status --short | head'
ssh luongthanhvanlong@100.108.187.23 "<lệnh ngắn>"
```
- `mac-run.ps1` nạp sẵn `$WS`, `$DSH`, `$CFG`, `$BR` và PATH Homebrew. Nhiều dòng thì dùng here-string `@' ... '@`.
- SSH không tương tác KHÔNG có PATH Homebrew. Tự thêm: `export PATH=/opt/homebrew/bin:$HOME/.local/bin:$PATH`.
- Lệnh nào đọc stdin (ffmpeg, ssh, read) phải thêm `< /dev/null`.
- Chi tiết lỗi PowerShell nuốt ngoặc kép: [[su-co-thuong-gap]].

## Thư mục gốc trên Mac
| Biến / đường dẫn | Là gì |
|---|---|
| `$WS` = `/Users/luongthanhvanlong/VScode/Content Creater` | Workspace chính, repo git `sbanhoy/content-creater` (Private). Nhánh hiện tại `main` (từ 15/12/2026) |
| `$WS/AGENTS.md`, `$WS/.agents/PROTOCOL.md`, `$WS/.agents/result.schema.json` | Luật v3 (AGENTS.md đã áp 25/11, commit `766f746`). Nguồn sự thật cho luật, giao việc, RESULT |
| `$WS/.agents/MODEL-ROUTING.md` | Chỉ nói về model của DSH. Bảng role đổi 06/11 (mọi role = deepseek-v4.1-flash); còn chữ cũ (beam:free, Flow 4318, `cc-task`), đối chiếu 26/11. Xem [[dsh-tho]] |
| `$WS/sokinl-ai/` | Studio (cổng 4317). Xem [[studio]] |
| `$WS/sokinl-house/` | House, repo git riêng. Xem [[house]] |
| `$WS/tools/` | Script vận hành: `itops/`, `night/`, `youtube/`, `studio-ci/`, `tg.sh`, `scope-claim.sh`, `studio-health.sh` |
| `$WS/.agents/` | Task, run, state, log, config. `config/`, `state/*.env`, `budget/budget.json` chứa khoá: cấm đọc |
| `~/claude-bridge/` | Cầu Claude PC sang DSH. Xem [[cau-claude-bridge]] |
| `~/BAN_DO/` | Bản đồ cũ trên Mac, kèm `graph/` nặng khoảng 200 MB |
| `~/.sokinl/` | `models/`, `py/`, `vieneu-env/` (TTS VieNeu local) |
| `~/.cloudflared/` | Config tunnel (`config.yml`, `house.yml`, `framejam.yml`) và credentials: cấm đọc |
| `~/Library/LaunchAgents/` | Plist `com.sokinl.*`. Xem [[dich-vu]] |
| `~/.local/bin/gflow` | CLI Google Flow (cài bằng uv) |

Trong home còn nhiều file lẻ `cf-*.py`, `cf_token.txt`: chứa khoá, cấm đọc. Chỉ ghi đường dẫn.

## Công cụ DSH trên Mac
- DSH `0.2.2-rc.1`, model `deepseek/deepseek-v4.1-flash` qua Command Code.
- CLI: `DSH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"` (không nằm trên PATH).
- Command Code: `/opt/homebrew/bin/command-code`.
- pm2, node, cloudflared, tailscaled, postgres đều ở `/opt/homebrew/`.

## PC (chỉ vào Mac qua SSH, từ 08/12/2026)
- **Anh Long 08/12/2026:** mọi agent (chỉ huy, DSH, Team nền, Pro, Gem) chạy trên Mac mini; PC chỉ dùng để SSH vào Mac. Obsidian đã cài trên Mac (08/12), vault = `$WS/map/`.
- Phần dưới là ghi chép cũ khi PC còn là căn cứ chỉ huy: Windows 11, thư mục `E:\AI\Claude` (vault Obsidian cũ), Claude Code qua app Claude desktop.
- PC không có git. Muốn commit hay push thì làm trên Mac.
- Công cụ `E:\AI\Claude\tools\`:
  - `mac-run.ps1`: chạy bash trên Mac.
  - `mac-put.ps1`: đẩy file lên Mac (tự đổi LF). `mac-pull.ps1`: kéo ảnh về `ca-dem/shots/`.
  - `dsh-ask.ps1`: hỏi nhanh DSH. `dsh-task.ps1 start|peek|stop`: giao task dài.
  - `footage.ps1`, `footage-intake.ps1`: của engine Footage F1 đã gỡ trên Mac 08/12/2026; bản PC còn thì dọn riêng.
  - `graph-pull.ps1`: kéo đồ thị code. `map-pull.ps1`: kéo bản đồ (chưa xác minh chi tiết).
- Log PC: `E:\AI\Claude\logs\dsh-ask.log`, `logs\dsh-task.log`.
- Lưu trữ từ Mac: `E:\luu-tru-mac\` (ví dụ `ComfyUI.tar`).

## Kiểm nhanh máy sống
```bash
tailscale ip -4; df -h /; launchctl list | grep -i sokinl
curl -s http://127.0.0.1:4317/api/health
```
