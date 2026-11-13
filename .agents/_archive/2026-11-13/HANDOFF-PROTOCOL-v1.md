# HANDOFF PROTOCOL — DSH điều phối ↔ agent GUI (Gemini app / Argon)

**Từ:** 2026-10-30 · **Chủ:** `lead` (DSH) · **Lý do tồn tại:** agent GUI không cho CLI gọi vào → không dùng được worktree/Orca; phải bàn giao bằng **file + baton**.

## 0. Nguyên tắc gốc

1. **1 làn = 1 người ghi tại 1 thời điểm** (baton). Không ai ghi vào làn đang có handoff mở.
2. **DSH giữ quyền ghi `.agents/**`** (bus, handoff, ledger) — agent khác chỉ đọc.
3. **Git là đồng hồ của sự thật**: DSH commit + tag trước khi bàn giao; mọi thay đổi của agent GUI được verify bằng `git diff` sau khi nó trả bài.
4. **Agent GUI không cài môi trường.** Thiếu gì ghi vào result, DSH cài rồi mới handoff lại. Đây là lý do DSH tồn tại trong hệ.
5. **Handoff là bản snapshot ≤ 1 trang**, không phải chat log. Agent GUI đọc 1 file, làm, trả 1 file.

## 1. Vai trò (chia theo thế mạnh, không chia theo cảm tính)

| Việc | Ai | Vì sao |
|---|---|---|
| Khảo sát, viết spec/handoff, chia việc, duyệt | **DSH** | nhanh, giữ được luật, rẻ hơn làm lại 3–4 lần |
| Môi trường: cài tool/kit/skill, ffmpeg, TTS, port, service | **DSH** | có shell đầy đủ, không phải accept từng bước |
| Debug build/test, sửa file nhỏ, chạy verify | **DSH** | 1–2 lệnh là xong |
| UI/HTML/CSS "một phát đúng ý", bố cục, thẩm mỹ | **Gemini Argon (app)** | chất lượng 1-shot cao hơn DSH rõ rệt |
| Video "vibe" từ prompt nhẹ, ý tưởng hình ảnh | **Gemini Argon (app)** | gần bằng kit, nhanh |
| Render/ffmpeg/concat/QC hàng loạt | **script detached** | 0đ, không cần LLM |
| Phân loại, summary ngắn | **command-code free** (`reflection/beam:free`) | 0đ |
| Refactor lớn toàn repo (tương lai) | Codex/Claude cowork | khi có CLI; cùng bus này |

**Luật escalate:** việc thẩm mỹ/UI mà DSH sửa **quá 2 vòng** → dừng, handoff Argon. Không sửa vòng 3–4 (đắt + lệch ý).

## 2. Vòng đời 1 handoff

```
DSH: khảo sát → commit checkpoint → viết HO-<id>.md → đóng băng làn
Anh: copy 1 dòng lệnh (tools/handoff.sh take) → dán vào chat Gemini
Gemini: đọc HO-<id>.md → làm → ghi HO-<id>-result.md
DSH: tools/handoff.sh verify <id> → chạy qc → soi git diff ngoài scope
     PASS → commit → đóng handoff; FAIL → hoàn nguyên phần lệch, handoff lại (tối đa 1 lần)
```

## 3. Nội dung bắt buộc của handoff (xem `templates/HANDOFF-template.md`)

1. Mục tiêu 1 dòng (kết quả cuối).
2. Trạng thái + commit checkpoint + tên làn + scope được ghi + cấm chạm.
3. Việc phải làm (≤ 6 bước, không mô tả lan man).
4. Quyết định đã chốt — để agent không hỏi lại (tiết kiệm quota Argon).
5. Acceptance đo được: **lệnh verify cụ thể + kỳ vọng PASS**, đặc điểm artifact.
6. Môi trường đã sẵn sàng: phiên bản, lệnh preview, cái DSH đã cài trước.
7. Ràng buộc: brand/9:16/tiếng Việt, không cài tool, không restart studio live, port preview.
8. Câu hỏi mở (chỉ khi bắt buộc, tối đa 2).
9. Cách trả kết quả (≤ 15 dòng, đúng file `HO-<id>-result.md`).

## 4. Chống va chạm không cần worktree

- **Baton** ở mục 0.1 là chốt chặn chính; `handoff.sh take` từ chối nếu làn còn handoff mở.
- **Lane map**: xem `LANES.md` — mỗi thư mục có chủ, agent GUI chỉ ghi trong 1 làn.
- **Checkpoint**: mỗi handoff gắn commit; rollback = `git reset --hard <commit>` (DSH quyết).
- **Soi scope**: `handoff.sh verify` liệt kê file đã đổi ngoài scope → DSH hoàn nguyên phần lấn.
- **Tài nguyên chung**: render 1/lúc (`.claims/render`), studio live port 4317/4318 không restart, preview 4399+.
- **Worktree** chỉ dùng cho agent có CLI (nếu sau này có) — không áp cho app GUI.

## 5. Quota Argon (reset 5h) — dùng như tài nguyên khan hiếm

Chỉ handoff Argon cho 3 lớp việc: **(a)** UI/HTML/CSS cần đúng ý ngay; **(b)** video/ý tưởng hình ảnh từ prompt nhẹ; **(c)** refactor sáng tạo mà DSH đã fail 2 vòng.
**Không** đưa Argon: cài môi trường, sửa lỗi build, việc DSH làm 1 lệnh script, việc đã có kit mẫu.

Mỗi cửa sổ 5h: tối đa **2–3 handoff lớn**, chuẩn bị đủ (commit, env, acceptance, preview) để Argon 1-shot. Ghi kết quả vào `.agents/state/quota-ledger.csv` sau mỗi lần: `date,lane,task,agent,model,1shot,fail_reason,note`. Sau ~2 tuần số liệu này quyết định việc nào giao ai, không đoán.

Giữ **1 chat Gemini / 1 làn** (vd "chat sokinl-ui") để nó nhớ ngữ cảnh; handoff chỉ là **delta** — đừng dán log dài, đốt quota vô ích.

## 6. Agent mới (Codex, Claude cowork, …) trong tương lai

Bus trung lập agent. Thêm 1 agent = thêm 1 card `.agents/agents/<tên>.md` (model, quota, thế mạnh, quyền làn, cách gọi: CLI hay GUI) + 1 dòng trong `LANES.md`.
- Có CLI → có thể tự động hoá như `gem-task` (wrapper riêng), vẫn dùng chung bus/lane/ledger.
- Chỉ có app GUI → dùng đúng handoff này, anh copy 1 dòng như với Gemini.
- Orca chỉ đáng cài khi **mọi** agent đều có CLI; Argon hiện chỉ có trong app nên Orca không giải quyết được bài của anh.

## 7. Kênh Telegram (bắt buộc dùng khi bàn giao)

Bot: `DSH_KimMinSo_bot` (token ở `.agents/state/telegram.env` — ngoài repo, không commit).

- **Đẩy việc:** `bash tools/handoff.sh take <id>` → tự gửi Telegram "📤 Việc cho Gemini app" kèm đoạn dán sẵn + đường dẫn handoff. Anh chỉ copy-paste sang app.
- **Trả bài:** `bash tools/handoff.sh verify <id> -- '<lệnh>'` → tự gửi ✅/❌ + lý do.
- **Chiều ngược:** anh nhắn bot bất cứ gì → bot lưu `.agents/inbox/tg/*.md`, trả lời `/status` bằng tình hình; DSH đọc `bash tools/tg.sh inbox` khi mở chat.
- **Canh thay đổi:** daemon (`bash tools/tg.sh start`) mỗi 2 phút kiểm tra; khi có handoff mở mà workspace đổi → báo Telegram để DSH đối chiếu scope; khi app ghi `HO-*-result.md` → báo "Gemini trả bài".
- **Daemon:** `tg.sh start|stop|health`; log `.agents/state/tg-bot.log`. Máy restart → chạy `tg.sh start` lại (chưa tự bật vì macOS chặn launchd đọc `~/Documents`).

## 8. Điện thoại / không gắn được thư mục (bắt buộc biết)

App Gemini chỉ đọc/ghi file khi **task được gắn thư mục `Content Creater`** (nút + lúc tạo task). Task tạo từ điện thoại không gắn được → không đọc được file, nên phải chuyển chế độ.

- **PASS 2026-10-30 10:56 (`PHONE-FILE-OK`):** app mở từ điện thoại nhưng **dùng lại task cũ đã gắn thư mục** vẫn đọc/ghi file được → task cũ giữ nguyên chế độ **file**, không cần inline. Chỉ **task mới tạo từ phone** mới thiếu thư mục. Kết quả: `.agents/handoff/PING-phone-result.md`.
- **ROOT CAUSE 2026-10-30 11:30 (đã mổ app):** KHÔNG phải TCC macOS. Là **sandbox riêng của app Gemini theo từng chat**: log app ghi `FileUploadService: Failed to get file size: domain=...SandboxService_API_Sandbox.SandboxError` + `[FindByNameTool] find command failed with status 1`, và **không có 1 dòng TCC nào** trong lúc lỗi. Thư mục gắn được lưu **theo chat id** (`defaults read com.google.GeminiMacOS user1_chat_connected_folders`): chỉ `c_4ffa69f70027b839` (task cũ) có bookmark `FC377A58…` = `Content Creater` → đó là lý do task cũ đọc được, mọi chat mới đều EPERM toàn bộ (kể cả đường ngoài Documents như `~/dsh-bus`).
- **Vì vậy:** muốn chế độ file thì chat đó phải được gắn thư mục bằng nút `+` **trên Mac** (1 lần/chat, lưu vĩnh viễn theo chat). Hack local (bật/tắt `user1_enableConnectedFoldersPerChat`, ghi tay map chat→bookmark) **không ăn** — app ghi đè lại từ server mỗi lần mở. FDA/Full Disk Access không liên quan (app không sandbox, đã thử restart app vẫn lỗi).
- **CHỐT 2026-10-30 11:45 — DỪNG nhánh app/MCP (lệnh anh Long):** anh tự tạo 1 chat ID mới và dùng nó làm làn file. Đã dọn: gỡ row MCP `dsh-file-bridge-1030` + flag default, xoá `~/.dsh-mcp`, `~/dsh-bus`, `PING-phone-root.md`. Không mở lại nhánh này trừ khi anh yêu cầu. Nhớ: chat mới **phải bấm `+` gắn `Content Creater` trên Mac 1 lần** thì mới đọc/ghi file được.
- **Đường làm việc:** dùng **1 chat “làn file” cố định** = `c_4ffa69f70027b839` (đã gắn `Content Creater`) cho mọi handoff từ điện thoại; chat mới chỉ dùng inline. Backup defaults: `.agents/state/gemini-defaults-backup-1030.plist`.

- `handoff.sh take <id>` tự chọn: handoff ≤ 3200 ký tự → **inline** (gửi nguyên khối qua Telegram để anh dán vào chat); dài hơn → **file** (cần ở Mac, gắn thư mục).
- Ép tay: `take <id> inline` hoặc `take <id> file`.
- **Inline:** app trả kết quả trong chat → anh forward lại Telegram (hoặc bảo em) → em ghi file kết quả + verify. Việc lớn / nhiều file: đợi lúc ở Mac.
- Quyền Documents đã cấp 2026-10-30 (test `PING-OK`). Nếu bị chặn lại: `tccutil reset SystemPolicyDocumentsFolder com.google.GeminiMacOS` rồi Cho phép lại.
- Từ điện thoại, mọi yêu cầu cứ nhắn bot Telegram; em ghi lại và chọn chế độ phù hợp khi mở chat.
