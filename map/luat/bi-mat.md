---
loai: luat
cap_nhat: 2026-12-08
nguon: $WS/.agents/PROTOCOL.md §9; $WS/AGENTS.md §5; E:\AI\Claude\CLAUDE.md (Bài học bí mật, luật 10-11); plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md P0.1 + mục 3 (anh duyệt 26/11); đầu file tools/lib/secrets.mjs, secrets.sh
chu_so_huu: claude-team-pc
---
# Bí mật và khoá

## Khoá một cửa (anh duyệt plan 26/11/2026)
- File thật: `~/.config/sokinl/secrets.env`, quyền 600, ngoài git. Chứa khoá, cấm đọc.
- Chỉ đọc qua loader: `tools/lib/secrets.mjs` (Node) hoặc `source tools/lib/secrets.sh` rồi `sokinl_load_secrets` (bash). Loader không bao giờ in giá trị.
- Ai được đọc: chỉ tiến trình chạy dưới user, ngoài sandbox DSH (tick, `fable-gate.mjs`, listener dự phòng, backup). DSH thợ không bao giờ cần khoá.
- Tên biến (mẫu `.agents/secrets.env.example`, chỉ có tên): `ANTHROPIC_API_KEY`, `CMD_API_KEY`, `FOSTA_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `GEMINI_API_KEY`, `DEEPSEEK_API_KEY`, `CLOUD_LLM_API_KEY`, `ADMIN_API_KEY`, `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`, `GDRIVE_CLIENT_ID`, `GDRIVE_CLIENT_SECRET`, `GDRIVE_REFRESH_TOKEN`.
- Lệnh kiểm, không in giá trị: `node tools/lib/secrets.mjs --check-names [--require ANTHROPIC_API_KEY]` (in tên và độ dài) · `stat -f %Lp ~/.config/sokinl/secrets.env` (phải ra `600`).
- File khoá cũ: loader còn đọc dự phòng tới 24/12/2026 rồi bỏ. Bản `.agents/config/*.bak-*` có khoá đã chuyển ra `~/.config/sokinl/_archive/` (ngoài git, cấm đọc).
- Nhập hoặc xoay khoá: anh tự chạy `~/.config/sokinl/nhap-khoa.sh` (lấy từ clipboard, không dán vào terminal). Xoay khoá là R3b.
- Bài học 26/11: lệnh kiểm của chỉ huy in khoá API ra nhật ký chat; anh đã xoay khoá 26/11 22:22. Từ đó chỉ kiểm bằng tên, độ dài, quyền file.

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
- Xoay khoá thật là R3b. Chỉ anh bấm.

## Khoá Command Code nằm ở hai nơi
- Một: cấu hình DSH (`.agents/config/dsh-headless-cc.yml` và 2 profile DSH).
- Hai: cổng LLM chung `.agents/state/cmdcode.env` (studio, duyệt nội dung, ca YouTube).
- Xoay khoá phải làm cả hai nơi. 24/11 chỉ xoay nơi một, nên cổng chung báo 401 từ 22:24 ngày 24/11 tới tối 25/11.
- Script đồng bộ, không in khoá: `~/claude-bridge/p03-sync-env.sh [--dry]`. Chưa nằm trong `tools/secrets/`; nên đưa vào đó và nối vào `tools/secrets/p03-rotate-cc-key.sh` (cần anh duyệt, xoay khoá là R3b).
- CLI `command-code` còn đăng nhập riêng (`command-code login`).

## GitHub
- Repo `sbanhoy/content-creater` Private, chỉ text.
- KHÔNG đẩy video, `.env`, token, file config có key.
- Trước MỖI lần push: kiểm danh sách file + quét chuỗi giống khoá. Push bằng remote `origin-ssh`.
- Push nhánh `feat/*` sau cổng quét khoá là R3a; push hoặc merge `main` là R3b, anh duyệt. Xem [[r0-r3]].
- Tag `pre-reorg-20261125` → `52569ee`, chưa đẩy.

## Quay màn hình / đăng
- Không lộ khoá, token, RM, Telegram, `/Users/<tên thật>`.
- Tài khoản OAuth upload tách khỏi tài khoản sở hữu kênh.
- Agent không tự nhập mật khẩu hay khoá vào đâu.

Liên quan: [[vung-cam]], [[r0-r3]].
