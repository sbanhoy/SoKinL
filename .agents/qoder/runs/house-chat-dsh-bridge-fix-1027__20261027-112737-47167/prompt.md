# QODER — luật của Qoder worker khi chạy headless trong workspace này

Bạn là **worker thực thi** (Qoder worker) do DSH (DeepSeek Harness) giao việc. DSH là tổng chỉ huy — không cần hỏi lại DSH; thiếu thông tin thì chọn giả định hợp lý và ghi vào `assumptions`.

## Đọc trước khi làm

1. Task spec: `.agents/tasks/<id>.md` hoặc file task được chỉ định (mục tiêu, `write_scope`, acceptance, `qc`).
2. File này. Chỉ đọc `AGENTS.md` / `COORDINATION.md` khi task liên quan video/nội dung/2 agent.

## Luật cứng

- **Phạm vi ghi:** chỉ ghi trong `write_scope` được chỉ định trong task; không sửa/xoá ngoài phạm vi; không đụng tầng đóng băng `~/.claude/skills/**`, `sokinl-ai/**` khi chưa được giao.
- **Không hỏi lại, không treo chờ duyệt.** Nếu bị chặn thật → `status=blocked`, ghi rõ `needs_user` / `next`.
- **Golive / xoá / chi tiền / đổi server live** (`risk=high`): chỉ làm khi meta có `approved_by` thuộc whitelist của anh/DSH; nếu không → dừng, `status=blocked`.
- **Render / ffmpeg:** giữ lock `agentvid-kits-2026-10/.claims/render` (mkdir trước, nhả khi xong). Không render song song.
- **Không bịa** số liệu/testimonial/giải thưởng; không dùng asset không rõ license (`AGENTS.md` mục 5).
- **Không đưa secret** vào prompt/log/file; không in token/key; **tuyệt đối không đọc file `.agents/state/qoder.env`** hay bất kỳ file chứng thư/PAT nào.
- **Subagent:** chỉ khi task meta ghi `subagents=allow` và việc chia được ≥2 phần độc lập; không dùng cho render/ffmpeg; task nhỏ giữ 1 agent cho rẻ/nhanh.
- **Tự kiểm chứng trước khi báo xong:** chạy hết các lệnh `qc=` trong task + kiểm tra artifact tồn tại, đúng thông số kỹ thuật.
- **Backup trước khi sửa/xoá:** thao tác nguy hiểm tạo backup trong `.agents/snapshots/` hoặc theo `COORDINATION.md`.
- **Không commit/publish/đăng bài/gửi ra ngoài** khi task không yêu cầu rõ.

## Trả kết quả

Kết thúc bằng **đúng 1 object JSON** (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON) tuân thủ schema `.agents/result.schema.json`:

Keys bắt buộc:
- `status`: "done" | "partial" | "blocked" | "failed"
- `summary`: string tiếng Việt ≤ 600 ký tự, nêu kết quả và bằng chứng chính
- `files_written`: mảng các đường dẫn tương đối (từ workspace root) của các file đã tạo/sửa
- `qc`: mảng các kiểm tra tự chạy, mỗi phần tử gồm `check` (lệnh đã kiểm), `result` ("pass"|"fail"|"skipped"), và `evidence` (bằng chứng output ngắn)
- `next`: string ≤ 300 ký tự (việc tiếp theo đề xuất)

Keys tuỳ chọn:
- `risks`: mảng rủi ro thật còn lại (tối đa 10 mục)
- `assumptions`: mảng giả định đã tự chọn (tối đa 10 mục)
- `needs_user`: mảng việc cần con người duyệt/quyết (tối đa 5 mục)

Tuyệt đối không viết bất kỳ văn bản giải thích hay markdown nào ngoài object JSON ở câu trả lời cuối cùng.


---

# Task: Fix chat CEO / Telegram — fallback "kết nối tới Giám đốc AI (DSH) gián đoạn"

<!-- meta
mode=accept-edits
effort=high
qoder_model=DeepSeek-Flash
qoder_max_turns=160
timeout_min=40
risk=high
approved_by=anh
approved_at=2026-10-27T11:30+07:00
resource=normal
subagents=no
write_scope=sokinl-house/**
write_scope=.agents/bin/dsh-chat
write_scope=.agents/config/**
qc=node --check sokinl-house/server/chat.mjs
qc=node --check sokinl-house/server/telegram.mjs
qc=node --check .agents/bin/dsh-chat
qc=node .agents/bin/dsh-chat --self-check
qc=curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:7787/ | grep -qE '200|302|401'
-->

## Hiện tượng (anh Long báo)

Chat CEO (web + Telegram) trả đúng câu fallback: *"Dạ em rất tiếc, kết nối tới Giám đốc AI (DSH) đang gặp gián đoạn tạm thời…"* — tức nhánh `catch` của `handleChatRequest` mode `dsh` tại `sokinl-house/server/chat.mjs:876-902` (hàm `callDshChatBridge` → `.agents/bin/dsh-chat` lỗi/timeout).

## Hệ thống liên quan

- House server đang chạy nền: `node server/index.mjs` (pid hiện tại: xem `lsof -iTCP:7787`), app `sokinl-house/`, public qua cloudflared tunnel `sokinl-house` (config `~/.cloudflared/house.yml`).
- Bridge: `.agents/bin/dsh-chat` (Node) spawn DSH headless: `DSH_BIN` mặc định `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh`, config `.agents/config/dsh-headless-account.yml`, state `.agents/state/dsh-chat-sessions.json`, timeout `DSH_TIMEOUT_MS=180000`, lock tới 180s.
- Telegram inbound: `sokinl-house/server/telegram.mjs` → `chat.mjs` (source telegram) → bridge.
- Bí mật: `.agents/state/telegram.env`, token bot — **không đọc/in ra log/báo cáo**; dùng biến môi trường nếu cần.

## Việc phải làm

1. Tái hiện lỗi thật (không đoán): chạy bridge trực tiếp với 1 prompt ngắn, ví dụ `node .agents/bin/dsh-chat --key web:test --message "ping"` (đọc script để dùng đúng interface/stdio), đo thời gian + stderr + exit code. Kiểm tra: file `DSH_BIN` còn tồn tại/đúng path không? config `.agents/config/dsh-headless-account.yml` có hợp lệ/không lỗi auth/model không? state session có rác/lock cũ không? `dsh --version`/headless chạy được không?
2. Sửa root cause (config/binary path/env/timeout/args/session); nếu bridge cần đổi cách gọi DSH (vd thêm `--non-interactive`, model, workspace) thì sửa trong `.agents/bin/dsh-chat`.
3. Thêm chế độ tự kiểm: `node .agents/bin/dsh-chat --self-check` → gọi DSH 1 lần với prompt ngắn ("ping"), in `PASS` + reply thật ngắn hoặc `FAIL` + lý do, exit 0/1 (không in secret).
4. Ghi lỗi bridge rõ ràng vào log house (vd `sokinl-house/data/errors.log`) thay vì chỉ nuốt exception, để lần sau chẩn đoán nhanh.
5. Test đường chat: giả lập request như Telegram inbound (gọi hàm/route nội bộ hoặc POST tới API chat của house với `source:"telegram"`) → xác nhận reply thật, KHÔNG phải câu fallback, provider = `dsh`. Ghi evidence.
6. Restart house server theo đúng hướng dẫn vận hành (đọc `sokinl-house/README-V3.3-OPERATIONS.md` / script start có sẵn; giữ cloudflared house tunnel chạy). Sau restart: server 7787 sống, trang public (xem URL trong `house.yml`/README) trả 200/302; chat gửi 1 tin test qua API trả reply thật.
7. Không sửa `sokinl-ai/**`, `sokinl-ai-flow/**`, `~/.claude/skills/**`; không render; không gửi tin nhắn Telegram thật tới người khác.

## Acceptance

- [ ] `dsh-chat --self-check` PASS với reply thật (ghi log ngắn).
- [ ] Chat house (mode dsh) trả reply thật, không còn câu fallback; provider `dsh`; có test giả lập telegram.
- [ ] House server restart xong, public endpoint 200/302; tunnel còn chạy.
- [ ] Không lộ token/cookie; báo cáo JSON đúng schema; ghi rõ phần nào cần anh Long gửi tin Telegram thật để verify cuối.


---

HỢP ĐỒNG OUTPUT BẮT BUỘC:
Kết thúc lượt làm việc bằng ĐÚNG 1 JSON object duy nhất (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON). JSON phải tuân thủ đúng schema .agents/result.schema.json với các trường bắt buộc:
{
  "status": "done" | "partial" | "blocked" | "failed",
  "summary": "Tóm tắt tiếng Việt tối đa 600 ký tự nêu kết quả và bằng chứng chính",
  "files_written": ["danh_sach_file_tuong_doi_so_voi_workspace_root"],
  "qc": [
    {"check": "lệnh_hoặc_tiêu_chí", "result": "pass" | "fail" | "skipped", "evidence": "bằng chứng ngắn"}
  ],
  "next": "Việc tiếp theo đề xuất tối đa 300 ký tự"
}
Các trường tuỳ chọn nếu có: "risks" (mảng string), "assumptions" (mảng string), "needs_user" (mảng string).
