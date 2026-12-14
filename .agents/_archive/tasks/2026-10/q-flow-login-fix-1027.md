# Task: Fix nút "Đăng nhập Google Flow" trong app Flow (bấm bị lỗi)

<!-- meta
mode=accept-edits
effort=high
qoder_model=DeepSeek-Flash
qoder_max_turns=120
timeout_min=30
risk=normal
approved_by=anh
approved_at=2026-10-27T10:55+07:00
resource=normal
subagents=no
write_scope=sokinl-ai-flow/**
qc=node --check sokinl-ai-flow/app/server.mjs
qc=grep -q "osascript" sokinl-ai-flow/app/*.mjs
qc=grep -q "gflow auth login" sokinl-ai-flow/web/index.html
qc=PORT=4394 node sokinl-ai-flow/app/server.mjs >/tmp/sokinl-flow-4394.log 2>&1 & p=$!; sleep 2; sleep 1; c=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:4394/login); kill $p 2>/dev/null; [ "$c" = "200" ] && echo "boot OK"
-->

## Mục tiêu

Anh Long bấm nút đăng nhập Google Flow trong app (`https://flow.kimminso.com`, route `POST /api/projects/:id/run` với action `auth-login` → `actionAuthLogin`) nhưng **lỗi**. Phải làm cho luồng đăng nhập chạy thật trên macOS này và báo trạng thái rõ ràng.

## Nguyên nhân đã biết (khảo sát nhanh — vẫn phải tự xác minh lại)

- `gflow auth login` là lệnh **interactive, mở cửa sổ trình duyệt** (`gflow auth login --help`: "One-time interactive sign-in. Opens a browser window."). App đang gọi nó từ tiến trình Node server **không có TTY** → dễ treo/lỗi.
- Session Google Flow hiện tại đã hết hạn: `gflow status/credits` trả **410**; `/api/flow/status` trả `needsLogin:true, reason:"expired"`.
- gflow v0.86.0, Chrome profile ở `~/Library/Application Support/gflow-cli/profile_default` (có 49 cookies nhưng thiếu flow session). `gflow auth login --browser chrome` là lệnh chuẩn.

## Việc phải làm

1. Tái hiện lỗi: đọc `actionAuthLogin`, route `POST /api/projects/:id/run` (action auth-login), `gflow.mjs` (`cmdAuthLogin`, `runCli`); chạy thử local port **4394** rồi gọi API để thấy error response/job log thật. Ghi root cause + bằng chứng.
2. Sửa luồng đăng nhập theo hướng chạy được trên macOS headless:
   - Cách chính: mở **Terminal thật** bằng `osascript` chạy `gflow auth login --browser chrome` (người dùng đăng nhập Google trong Chrome mở ra), app poll `gflow auth status` (hoặc `gflow credits user`) mỗi 2–3s tới khi `needsLogin=false` hoặc timeout 5 phút → cập nhật trạng thái project/UI.
   - Cách dự phòng trong app: nút "Copy lệnh" + hiển thị lệnh `gflow auth login --browser chrome` to rõ để anh dán vào Terminal; nếu không mở được Terminal thì trả lỗi có hướng dẫn cụ thể (không trả stack trace thô).
   - Không bao giờ in token/cookie; `gflow auth status` chỉ đọc trạng thái.
   - Sau khi login xong (status ok), nút chuyển "Đã đăng nhập" và các action generate bật lại.
3. UI: nút đăng nhập + banner trạng thái rõ ràng (đang chờ Terminal, đã mở Chrome, thành công, thất bại + lý do + nút thử lại). Copy tiếng Việt tự nhiên, không emoji rườm rà.
4. Cập nhật `sokinl-ai-flow/README.md` mục "Đăng nhập Google Flow": 1 lần duy nhất, cách bấm nút, cách làm tay, lỗi thường gặp (profile bị lock → đóng Chrome, chạy lại).
5. Test local 4394: boot 200; gọi `POST /api/projects/<id>/run` action `auth-login` trả job/202 không crash (được phép mở Terminal thật trong lúc test — nếu đã đăng nhập sẵn thì test trạng thái "đã đăng nhập"); xác nhận `/api/flow/status` có `loginCommand` + `gate`. Kill pid sau test.
6. **Không restart service live** (DSH golive sau). Không chạy lệnh gflow tốn credit (không `video`/`image`).

## Acceptance

- [ ] Tất cả `qc=` pass.
- [ ] Root cause được ghi rõ (bằng chứng log/error thật) + fix đã áp; đường mở Terminal bằng osascript hoạt động (có thể test mở 1 cửa sổ Terminal).
- [ ] Fallback copy-command hiển thị đúng; trạng thái poll được sau login.
- [ ] Không sửa `sokinl-ai/**`, không đụng `~/.claude/skills/**`, không in secret.
- [ ] Báo cáo JSON đúng schema, ghi rõ phần nào cần anh Long thao tác thật (đăng nhập Google) để verify cuối.
