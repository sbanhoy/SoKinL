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

# Task: Nâng cấp SoKinL AI Flow (Google Flow/Veo) lên v4 — storyboard-first, credit-guard, auth-gate

<!-- meta
mode=accept-edits
effort=high
qoder_model=DeepSeek-Flash
timeout_min=70
risk=normal
approved_by=anh
approved_at=2026-10-27T10:20+07:00
resource=normal
subagents=no
write_scope=sokinl-ai-flow/**
qc=node --check sokinl-ai-flow/app/server.mjs
qc=node --check sokinl-ai-flow/app/planner.mjs
qc=node --check sokinl-ai-flow/app/gflow.mjs
qc=test -f sokinl-ai-flow/app/self-test.mjs
qc=node sokinl-ai-flow/app/self-test.mjs
qc=grep -qi "gflow auth login" sokinl-ai-flow/web/index.html sokinl-ai-flow/app/*.mjs
qc=PORT=4392 node sokinl-ai-flow/app/server.mjs >/tmp/sokinl-flow-4392.log 2>&1 & p=$!; sleep 2; c=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:4392/login); kill $p 2>/dev/null; [ "$c" = "200" ] && echo "flow boot OK"
-->

## Mục tiêu

Nâng **app Flow** (`sokinl-ai-flow/`, đang live ở `https://flow.kimminso.com`) từ v3 lên **v4**, tận dụng đúng khả năng Google Flow (Veo 3.1 / Gemini Omni Flash) và skill `google-flow-scripting`: **storyboard trước – generate sau**, mọi bước 0 credit chạy được khi chưa đăng nhập, generation bị chặn cho tới khi auth, có credit-guard và handoff rõ. **Không tự restart live** — DSH sẽ go-live sau khi QC pass.

## Bối cảnh (đã khảo sát)

- App hiện tại: `sokinl-ai-flow/app/{server,planner,gflow,projects,access}.mjs`, `web/`, port **4318**; có `gflow.mjs` gọi `gflow` CLI (v0.86.0 đã cài, profile Playwright/Chrome đã có cookies nhưng **thiếu flow session** → `gflow credits/status` trả 410; cần người đăng nhập một lần bằng `gflow auth login --browser chrome`).
- Tài liệu cần đọc: `sokinl-ai-flow/UPGRADE-FLOW-APP.md` (roadmap v3, giới hạn Flow: không có API 3rd-party, không deploy app lên flow.google.com), `~/.claude/skills/google-flow-scripting/SKILL.md` (storyboard-first, model/duration, prompt rules — **đọc trước khi viết prompt**), `~/.claude/skills/ds-flow-video/SKILL.md` (pipeline gflow, prerequisites).
- Quy tắc thật của Flow (từ skill): Veo 3.1 thường 4/6/8s; Gemini Omni Flash 4/6/8/10s; storyboard = ảnh still duyệt trước rồi mới video; prompt phải command image generation ngay câu đầu khi làm storyboard.

## Việc phải làm

1. Đọc code app hiện tại + 2 skill + `UPGRADE-FLOW-APP.md`; ghi chú gap so với v4.
2. **Storyboard-first pipeline (0 credit)**: brief → segment map (shot list có duration/model/aspect) → **prompt pack** (still-image prompts + clip prompts) → credit estimate. Deterministic: cùng brief + config → cùng segment map/prompt pack (không gọi AI ngoài).
3. **Credit guard**: mặc định `budget=0`; bảng ước tính credit theo model/duration/số shot; chặn batch/generate nếu estimate > budget; lỗi dừng rõ ràng; ghi mọi lệnh gflow + credit vào project.
4. **Auth gate**: đọc trạng thái `gflow auth status` (không in cookie/token); nếu chưa đăng nhập: UI + API trả `needs_login` kèm hướng dẫn chạy `gflow auth login --browser chrome`; prompt pack/storyboard vẫn dùng được 0 credit. Khi đã đăng nhập: bật hero clip → batch → QC → master.
5. **Model/duration matrix** đúng: Veo 3.1 (4/6/8s), Gemini Omni Flash (4/6/8/10s), aspect 9:16 mặc định + 16:9 tuỳ chọn; map sang tham số `gflow` hiện có (`gflow.mjs`: `cmdVideoClip` mode r2v/i2v, model `veo-fast`...). Không bịa tham số không có trong CLI — kiểm tra `gflow --help` / `gflow video --help` thật.
6. **Ref identity**: refs có role (product/character/style/environment); mỗi prompt shot nhắc đúng ref; UI cho gán role; lưu vào project.
7. **Agent brief**: dùng `gflow instructions apply` (đã có `cmdInstructionsApply`) để cài look/rules vào project Flow (0 credit); UI có nút riêng, xác nhận kết quả từ log gflow.
8. **Handoff/UX**: trang project hiển thị rõ 6 bước (Brief → Storyboard duyệt → Hero clip → Batch → QC → Master ffmpeg); nút copy prompt pack; deep-link về editor `http://127.0.0.1:4317` khi xong; trạng thái từng bước.
9. **Self-test**: tạo `sokinl-ai-flow/app/self-test.mjs` — chạy offline (không gọi gflow thật, không cần auth): (a) planner deterministic (2 lần same input → same JSON), (b) segment map đúng duration hợp lệ theo model, (c) credit estimate ≥ 0 & budget guard chặn đúng khi vượt, (d) auth-gate trả `needs_login` khi mock chưa login; in PASS/FAIL từng test, exit 0 khi pass (qc sẽ chạy).
10. **Docs**: cập nhật `sokinl-ai-flow/README.md` + `UPGRADE-FLOW-APP.md` (mục v4: đã làm gì, cách dùng, cách login Google Flow một lần, giới hạn credit).
11. Test local cổng **4392** (không đụng 4318 live): boot, `/login` 200, gọi các API mới bằng `curl` (không in token), sau đó kill pid.

## Acceptance (đo được)

- [ ] Tất cả `qc=` pass (gồm `self-test.mjs` pass).
- [ ] Độ 0 credit: tạo prompt pack/storyboard không cần auth, không gọi gflow.
- [ ] Auth gate: trả `needs_login` khi chưa login; có hướng dẫn `gflow auth login --browser chrome`.
- [ ] Credit guard: budget=0 chặn generate; estimate hiển thị đúng.
- [ ] Local boot 4392 OK; không restart service live; không sửa `sokinl-ai/**` (chỉ đọc), không sửa `~/.claude/skills/**`.
- [ ] Báo cáo JSON đúng schema + ghi rõ phần nào chưa verify được vì Flow chưa đăng nhập.

## Ràng buộc

- Chỉ ghi trong `sokinl-ai-flow/**` (+ `/tmp` log). **Không** chạy `gflow` lệnh tốn credit (không `video`/`image`/`batch` thật), không sửa profile Chrome, không đổi passcode.
- Bí mật: token/passcode/cookie không in ra log/báo cáo/prompt.
- Không bịa khả năng của Flow; cái gì cần đăng nhập mới test được thì ghi "chưa xác minh — cần anh Long đăng nhập Flow".
- Giữ app chạy được với dữ liệu project cũ (backward-compatible config.json).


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
