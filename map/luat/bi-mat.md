---
loai: luat
cap_nhat: 2026-11-25
nguon: $WS/.agents/PROTOCOL.md §9; E:\AI\Claude\CLAUDE.md (Bài học bí mật, luật 10-11)
chu_so_huu: claude-team-pc
---
# Bí mật và khoá

## Quy tắc
- KHÔNG `cat`, `sed`, `head`, `Read` file có khoá. Kể cả kèm lệnh che. Đêm 13/11 lệnh che lọt và token bị in ra.
- Cần biết cấu trúc: chỉ `grep -c` hoặc in TÊN khoá.
- Không ghi giá trị bí mật vào task, prompt, RESULT, log, git, ghi chú. Chỉ ghi ĐƯỜNG DẪN và "chứa khoá, cấm đọc".
- Lộ khoá = sự cố S2: xoay khoá, ghi `.agents/reports/incidents.md`, thêm mẫu vào cổng `secrets`.

## Nơi chứa khoá (chỉ đường dẫn)
- `$WS/.agents/config/*.yml` (vd `dsh-headless-cc.yml`): chứa khoá, cấm đọc.
- `$WS/.agents/state/cmdcode.env`, `$WS/.agents/config.env`, mọi `.env`: chứa khoá.
- `$WS/.agents/budget/budget.json`: cấu hình ngân sách, chmod 600, cấm đọc.
- `~/.ssh/id_ed25519`: khoá SSH cấp tài khoản GitHub của anh.
- File oauth/token YouTube trong `$WS/.agents/` và `tools/youtube/`: chứa khoá, cấm đọc.
- `~/.dsh/profiles/*/cordis.patch.yml`: chứa khoá.
- Cần mẫu thì dùng `*.example.yml`.

## P03
- Việc P03: gỡ khoá Command Code khỏi git, thêm script xoay khoá (commit `55e77c8`, `p03-sync-env.sh`). Script này đã chạy 25/11, dùng một lần, đừng chạy lại.
- Quyết định của anh về P03 (giữ nguyên cách khoá, không nạp lại khoá vào git): chưa xác minh trong nguồn đã đọc. Cứ coi "không nạp khoá vào git" là luật chung.
- Xoay khoá thật là R3. Chỉ anh bấm.

## GitHub
- Repo `sbanhoy/content-creater` Private, chỉ text.
- KHÔNG đẩy video, `.env`, token, file config có key.
- Trước MỖI lần push: kiểm danh sách file + quét chuỗi giống khoá. Push bằng remote `origin-ssh`.
- Push là R3, anh duyệt.
- Tag `pre-reorg-20261125` → `52569ee`, chưa đẩy.

## Quay màn hình / đăng
- Không lộ khoá, token, RM, Telegram, `/Users/<tên thật>`.
- Tài khoản OAuth upload tách khỏi tài khoản sở hữu kênh.
- Agent không tự nhập mật khẩu hay khoá vào đâu.

Liên quan: [[vung-cam]], [[r0-r3]].
