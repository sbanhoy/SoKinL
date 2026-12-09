# Đề xuất AGENTS.md v3, gom luật về một mối (P08)

Soạn: Claude (Mac), 25/11/2026. Thay đề xuất `AGENTS-md-v2.md` (chờ từ 13/11, đã lỗi thời: còn trỏ `.agents/queue`, `risk=high`, Gemini).
Dựa trên **bản AGENTS.md đang dùng** (231 dòng, có 48+/57− dòng sửa chưa commit từ 09/11, bản dọn bỏ đoạn Gemini/Qoder). **Duyệt v3 = duyệt luôn phần sửa 09/11 đó.**
Chỉ đổi những chỗ sai với thực tế 25/11 hoặc mâu thuẫn nhau; các mục 1-4, 6-8, 12, 14, 15 giữ nguyên.

## Câu anh cần quyết (3 câu)

1. **Duyệt v3?** (khuyến nghị: duyệt; nếu không, luật headless vẫn chạy theo WORKER.md + prompt của `run-task.sh`.)
2. **Ai là "quản lý"?** Lệnh 20/11 ghi Claude Team (Mac) là quản lý, Claude PC chỉ giữ `minimal-talking-head` tới 15/12. Thực tế 24-25/11 Claude PC điều phối và giao việc cho Claude Mac. Khuyến nghị: **"Quản lý = Claude (PC điều phối, Mac làm tại chỗ khi PC giao); tại một thời điểm chỉ một bản giao việc cho DSH."**
3. **§0.2.5 "dưới 50k token/bước, dưới 100 bước"**: task headless không làm được (thực đo 0,6-1,8 triệu token cache/run, rẻ vì cache). Khuyến nghị: luật này chỉ áp cho **chat có người**; headless đo bằng `token-usage.csv` mỗi run.

## Các chỗ sửa (hiện tại → đề xuất → lý do)

**A. Đầu file (dòng 5, sau câu override AGENTS.local.md), thêm 1 câu:**
> **Chạy headless (DSH thi công theo task):** `.agents/WORKER.md` + `.agents/PROTOCOL.md` thắng các mục quy trình chat của file này (§3, §11, §13.1-13.3, §13.5). Các mục chất lượng (§2, §5, §14, §15) vẫn áp.
Lý do: §13 bắt brainstorming/chờ anh duyệt/Telegram, WORKER cấm hỏi/cấm chờ/cấm Telegram; chưa văn bản nào nói luật nào thắng (mâu thuẫn #2).

**B. §0 Vai trò, thay toàn bộ 5 gạch đầu:**
> - **Bốn tầng:** anh Long (mục tiêu, duyệt R3) → **Claude quản lý** (spec + bộ kiểm trước, duyệt R1-R2, nghiệm thu, báo cáo) → **DSH headless thi công** theo `.agents/tasks/<id>.md` → **script** (render, QC, ca launchd).
> - Việc nặng của quản lý giao DSH qua `~/claude-bridge/run-task.sh <id>`; kết quả ở `.agents/runs/<id>/RESULT.md` + `QC.json`.
> - Bậc rủi ro R0-R3 theo `.agents/PROTOCOL.md` §2 (`risk=normal/low` cũ = R1, `high` cũ = R3).
> - **Token discipline (chat):** đọc `RESULT.md` (≤ 40 dòng) + 1 lệnh verify; báo anh ≤ 12 dòng/task.
Lý do: bản hiện tại ghi "DSH = tổng chỉ huy, giao việc cho worker", sai từ 13/11 (PROTOCOL v2: DSH chỉ thi công).

**C. §0.1, sửa 2 gạch:**
- "Mặc định giao việc, không tự tay làm" → **"Quản lý mặc định giao việc cho DSH; DSH headless tự tay làm, không giao tiếp worker khác."**
- "Model: dùng model mạnh nhất đang sống…" → **"Model: một model duy nhất `deepseek/deepseek-v4.1-flash` qua Command Code. Mã gọi LLM đi qua `tools/llm/gateway.mjs` (có sổ chi phí); DSH dùng patch `.agents/config/dsh-headless-cc.yml`."**
Lý do: mâu thuẫn #9 (luật 13/11 dồn mọi việc vào 1 model); P23 đã bỏ FOSTA/beam:free.

**D. §0.2, sửa mục 5 và 6:**
- 5 → **"Chat có người: dưới 50k token/bước và dưới 100 bước; vượt thì chuyển việc cho DSH hoặc đổi chat. Headless: đo bằng `.agents/state/token-usage.csv` (wrapper tự ghi mỗi run)."**
- 6 → **"Cầu thi công duy nhất: `~/claude-bridge/run-task.sh` + `verify-task.sh`. Wrapper tự ghi RESULT dự phòng (`fallback-result.mjs`), sổ run (`ledger-sync.mjs`), token (`token-log.mjs`); `verify-task` từ chối khi bộ kiểm bị sửa (`gate-lock.mjs`). Gemini (`gem-task`), beam:free, Gemma, qoder: đã chết/đã gỡ."**
Lý do: mục 6 hiện còn ghi Gemini `gem-task` và beam:free free, cả hai chết (09/11, 403).

**E. §2 / §4 mục 2, "Remotion + FFmpeg là mặc định":**
→ **"6 kit SoKinL dựng bằng HyperFrames theo playbook của kit; video tự do ngoài kit: Remotion + FFmpeg."** Lý do: mâu thuẫn #14.

**F. §5 Ranh giới cứng, sửa 1 dòng, thêm 2 dòng:**
- "qoder / DeepSeek-Flash: đã xoá…" → **"qoder (và model DeepSeek-Flash chạy qua Qoder): đã xoá 2026-10-27. Không áp cho `deepseek-v4.1-flash` qua Command Code (model đang dùng)."** (mâu thuẫn #8)
- Thêm: **"Báo 'xong' cho task DSH khi RESULT.json đúng hợp đồng và mọi `qc=` chạy lại độc lập xanh (`verify-task.sh`)."**
- Thêm: **"File cấu hình có khoá (`.agents/config/*.yml` có Authorization, `.env`, token) không vào git; cần mẫu thì dùng `*.example.yml`."** (bài học P03)

**G. §9 Phối hợp, 2 dòng:**
- "Đọc `COORDINATION.md` trước khi ghi" → **"Trước khi ghi một thư mục: `bash tools/scope-claim.sh claim <thư-mục>` (§13.3)."** `COORDINATION.md` (thời Gemini) chuyển vào `_archive`.
- Khoá render `mkdir agentvid-kits-2026-10/.claims/render` → **"Xem/dọn khoá render: `bash tools/core/render-lock.sh status|reap`."**

**H. §10 Cầu giao việc, thay nội dung:**
> - Giao việc: tạo `.agents/tasks/<id>.md` từ `.agents/task-template.md` (meta `risk`, `approved_by`, `write_scope`, `qc=`), chạy `run-task.sh <id>` detached, rồi `verify-task.sh <id>`.
> - RESULT.json: `{"status":"done|failed|blocked","files":[...],"qc":[{"cmd","status"}],"lech_spec":[]}`; RESULT.md có mục **Lệch spec**.
> - Bộ kiểm nằm trong `tools/night/checks/`, `tools/studio-ci/checks/`, `tools/kit-gate/`; quản lý thêm/sửa bộ kiểm thì chụp lại khoá: `node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json`.
> - Worker chỉ ghi trong `write_scope`; tầng đóng băng (`~/.claude/skills/**`, `sokinl-ai/**` khi bị giữ) theo §9.
Lý do: hiện còn mô tả cầu theo `AGENTS.local.md §17` (Gemini) và schema RESULT cũ (`files_written`), mâu thuẫn #4.

**I. §11 Footer, 2 sửa:**
- Mẫu footer bỏ em-dash (luật giọng cấm em-dash, mâu thuẫn #11): `đang 88.6k / 1024k (8.4%), NOTICE, chưa cần đổi chat.`
- Thêm: **"Headless không chạy ctx-meter, không in footer."** (đã đưa vào prompt `run-task.sh` 25/11)

**J. §13, thêm 1 câu đầu mục:** **"§13.1-13.3 và §13.5 áp cho chat có người; DSH headless theo WORKER.md (không brainstorming, không chờ duyệt, không gửi Telegram)."**
§13.2 Handoff: thêm **"Lịch sử run do máy ghi ở `.agents/state/run-ledger.csv`; handoff chỉ cần cho chat."**

**K. Thêm §16 (đưa luật 0b từ AGENTS.local.md vào git):**
> **§16. Cấm đụng `skills/minimal-talking-head/` (lệnh anh Long 20/11, hiệu lực tới 15/12/2026).** Chỉ Claude PC được ghi/chạy/render trong thư mục này và các file nó tạo. DSH và các Claude khác: chỉ đọc khi cần trả lời; gặp việc đụng tới thì `status=blocked`, lý do "chờ Claude PC". Ca tự động không dọn/gỡ lock trong thư mục này.
Lý do: luật cứng đang chỉ nằm trong file gitignored (§13.6: luật quy trình phải vào git).

## Việc kèm theo sau khi anh duyệt (Claude làm, R1)

1. Commit bản AGENTS.md đang dùng ("chốt sửa 09/11"), rồi áp v3 từng khối, commit "AGENTS.md v3 (anh Long duyệt <ngày>)".
2. `git mv COORDINATION.md` và `.agents/proposals/AGENTS-md-v2.md` vào `.agents/_archive/2026-11-25/` kèm `INDEX.md` (tên cũ · vì sao chết · thay bằng gì).
3. Sửa theo: `.agents/PROTOCOL.md` (vai quản lý, cầu `run-task.sh`, R0-R3), `.agents/result.schema.json` → v2 khớp `result-check.mjs`, `MODEL-ROUTING.md:52` (bỏ "free = beam:free"), sổ não `hardRules[0]` "đăng PUBLIC" → "đăng unlisted sau khi anh duyệt đúng bản" (mâu thuẫn #12).
4. Rút `AGENTS.local.md` §0b, §17, §19 thành con trỏ tới §16/§0/§10, chỉ giữ dữ kiện riêng máy.

## Không làm trong P08

- Các mâu thuẫn về số liệu sản phẩm (#14 số kit, #15 "41/41 live", #20-22), thuộc tài liệu sản phẩm, không phải hiến pháp.
- Mật khẩu Studio (#23), quyết định bảo mật riêng, cần anh xem xét.
