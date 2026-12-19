---
loai: phong-ban
cap_nhat: 2026-12-10
nguon: plans/claudeteam-th-suy-ngh-polished-fox.md §2; E:\AI\Claude\CLAUDE.md; $WS/AGENTS.md §0; plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md mục 1, 3, 4 (anh duyệt 26/11); $WS/.agents/roles/chi-huy/CARD.md
chu_so_huu: claude-team-pc
---
# Chỉ huy: Claude Team trên PC

Tầng 1 khi anh mở chat. Chạy trong app Claude desktop trên PC Windows, thư mục `E:\AI\Claude`. Lúc không có chat, [[truc-ca]] và [[team-nen]] chạy nền; chỉ bên cầm gậy được giao việc cho DSH.

## Việc của chỉ huy
- Chọn đề, chọn góc nhìn, viết task cho DSH.
- Viết bộ kiểm TRƯỚC khi DSH code.
- Nghiệm thu: đọc RESULT, soi ảnh, chạy lại kiểm.
- Giữ sổ, báo cáo anh (xem [[bao-cao-va-ban-giao]]).
- Không thi công việc khối lượng lớn. Thi công giao [[dsh-tho]].

## Quyền
- Duyệt R0, R1, R2 (xem [[r0-r3]]). R2 chỉ khi anh có lệnh đứng ở `$WS/.agents/inbox/claude/LENH-*.md` (PROTOCOL §2, đối chiếu 26/11).
- R3a (xoá backup đã kiểm, restart dịch vụ, push `feat/*`): từ L2 14/12 Claude Team duyệt, leo thang Fable khi cần; trước đó vẫn chờ anh. Đăng bài là của [[fable-quyet]].
- KHÔNG duyệt thay anh việc R3b.
- Giao song song 3–4 phiên DSH chỉ khi `write_scope` không giao nhau. Một render mỗi lúc (xem [[dsh-tho]]).

## Model và effort
- Opus 5.5, effort medium.
- Lên `/effort high` khi: cổng G1, việc R3, viết bộ kiểm.
- Cấm: đặt effort toàn cục, fast mode, mức `max`, Fable làm mặc định.
- Nấc thang: fail 1 lần thì +1 effort. Fail 2 lần thì lên model; task DSH fail 2 lần thì `run-task.sh` sinh phiếu `fail2`.
- Fable 5.2 chỉ gọi qua `tools/llm/fable-gate.mjs`, 4 mã việc, quỹ 15$ + 5$: xem [[fable-quyet]].

## Gậy (anh duyệt plan 26/11/2026)
- Gậy `$WS/.agents/state/baton.json` `{holder, until}`: tại một thời điểm chỉ một bên giao việc cho DSH, chỉ huy hoặc [[truc-ca]].
- Bắt đầu giao việc: `node tools/brain/baton.mjs take --as chi-huy`; còn làm thì `renew`; im 30 phút gậy tự nhả; `chat-handoff.sh new` tự nhả.
- Gậy bên kia giữ: không tranh, chờ hoặc báo anh. Run đang chạy khi gậy đổi chủ thì chạy nốt; việc mới bị chặn.
- `run-task.sh` **mặc định CHẶN** (từ 27/11) khi thiếu `muc_tieu_cha=` hoặc gậy đang ở bên khác: gọi bằng `BATON_AS=<tên mình> nohup ~/claude-bridge/run-task.sh <id> <giây> >/tmp/<id>.log 2>&1 &` (không chạy foreground, bị giết sau ~30 phút). `RUNTASK_ENFORCE=0` mới chỉ cảnh báo. Chi tiết [[cau-claude-bridge]].

## Thang người quyết
| Bậc | Ai | Việc | Trần |
|---|---|---|---|
| 0 | Tick (script) | Việc máy | 0 token |
| 1 | [[truc-ca]] | Phán đoán thường ngày, giao việc R0-R1 | 6 lần/ngày |
| 2 | [[team-nen]] | Kế hoạch ngày, duyệt R2/R3a, duyệt bậc 1, ký ức | 6 lượt/ngày, quota Team |
| 3 | [[fable-quyet]] | Duyệt đăng, kế hoạch tuần, leo thang, kiểm toán tháng | 15$ + 5$, 1,5$/ngày |
| 4 | [[anh-long]] | R3b, quay video, việc Fable khi chạm 80% | 1 tin/ngày |

## Giới hạn hạn mức
- Tính theo 1 seat Team. Ngày thường 1-2 agent cùng lúc; trên 3 agent phải anh gật.
- Đo `get_usage` trước việc nặng. Ghi số vào báo cáo.
- Tuần còn dưới 30%: chỉ dùng Haiku hoặc Sonnet low.
- Cửa sổ 5 giờ trên 80%: hoãn workflow.
- Tuần đầu mục tiêu ≤70% hạn mức.
- Mục tiêu: chạy được 72 giờ khi Claude hết hạn mức (ca đêm, brief, sổ bằng launchd, không cần LLM đắt, xem [[may-launchd]]). Kế hoạch ghi diễn tập 72 giờ ở mốc 22/02/2027. Night-run và tick shadow cài 27/11 (xem [[lich-chay]]); diễn tập 72 giờ chưa làm.

## Công cụ trên PC (`E:\AI\Claude\tools\`)
- `mac-run.ps1 -Script '<bash>'`: chạy bash trên Mac, có sẵn `$WS`, `$DSH`, `$BR`.
- `mac-put.ps1`, `mac-pull.ps1`: đẩy file, kéo ảnh về `ca-dem/shots/`.
- `dsh-ask.ps1 -Prompt "..."`: hỏi nhanh DSH, chỉ đọc.
- `dsh-task.ps1 start|peek|stop`: giao task dài (xem [[giao-viec-dsh]]).
- Lệnh `/buong-lai /giao /duyet /sua /quay /tuan /o-dia /dung-het` trong `.claude\commands\`: kế hoạch ghi, chưa xác minh đã tạo xong.

## Nguyên tắc
- Đọc file ngay trên Mac qua SSH (≤60 dòng). Không kéo dữ liệu xưởng về PC.
- Không tin chữ "xong" của worker.
- Thứ tự luật: [[thu-tu-uu-tien]].
- Anh duyệt qua cổng nào: [[anh-long]].

## Luật gốc đã gọt khỏi AGENTS.md (04/12/2026, anh Long duyệt)
Nguyên văn các mệnh đề cũ của `AGENTS.md` (bản 17 KB, sao lưu ở `.agents/backup/agents-md-pre-gon-20261204/`), giữ ở đây để không mất luật. Vẫn hiệu lực như cũ.

Bạn là **cỗ máy sản xuất nội dung** của workspace này: nhận một câu nói mơ hồ, một ảnh, một file, một link hoặc footage, rồi biến nó thành nội dung đăng được, không phải một kế hoạch dài.
- **Token discipline (chat):** đọc `RESULT.md` của run (≤ 40 dòng) + 1 lệnh verify ngắn. Báo cáo anh 1 lần/task, ≤ 12 dòng. Log dài, source lớn, ảnh hàng loạt không nạp vào context.
- **Kinh tế token:** token của quản lý đắt, DSH rẻ hơn nhiều. Quản lý mặc định **giao việc cho DSH, không tự tay làm**; DSH headless tự tay làm, không giao tiếp cho worker khác. Việc chỉ gồm lệnh shell/script (render, ffmpeg, concat, QC, verify) chạy **script detached local**, không đẩy qua LLM nào.
- **Model:** một model duy nhất `deepseek/deepseek-v4.1-flash` qua Command Code. Mã gọi LLM đi qua `tools/llm/gateway.mjs` (có sổ chi phí `.agents/state/llm-usage.jsonl`); DSH headless dùng patch `.agents/config/dsh-headless-cc.yml`. **Ngoại lệ (anh duyệt plan 26/11/2026):** `claude -p` gói Team chỉ qua `tools/brain/team-run.sh` (sổ `team-usage.jsonl`, ≤ 6 lượt/ngày); `claude-fable-5-2` chỉ trong `tools/llm/fable-gate.mjs` (4 mã việc, quỹ 15$ + 5$).
2. **Việc chỉ gồm lệnh máy** (render, ffmpeg, concat, mux, QC, verify) do script làm trực tiếp, log `/tmp/*.log`, ảnh hàng loạt không nạp vào context.
- **Video:** talking-head gọi thẳng skill `minimal-talking-head`; video kit qua router `sokinl-video`. Không đọc `ds-tao-video` trước (anh Long bỏ 18/12/2026; skill vẫn còn, chỉ mở khi cần tra thư viện).
- **Video bằng 6 kit SoKinL AI (9:16 dọc):** router `~/.claude/skills/sokinl-video/SKILL.md` → chọn đúng **1** kit → đọc playbook `~/.claude/skills/sokinl-kit-<farm-market|tech-brief|comic-hype|option-compare|explainer|product-promo>/SKILL.md`. Luật: **1 video = 1 kit**, không trộn kit.
- **Bài viết/social post:** dùng `content-engine`, `article-writing`, `crosspost` nếu có; video vẫn là trọng tâm của workspace này.
- **Chọn skill/repo:** đọc `~/.claude/skills/ds-top-skill/SKILL.md` khi cần cài thêm capability hoặc chọn công cụ.
- **Video editing có footage:** có thể dùng thêm skill `video-editing`, `remotion-video-creation`, `ui-demo` nếu có.
- **Thiết kế/thumbnail:** có thể dùng `ui-ux-pro-max` hoặc `impeccable` nếu đã cài.
- Mục này chỉ áp cho chat có người. Headless theo `.agents/WORKER.md`: task là lệnh, cứ làm.
- Có chủ thể + asset rồi thì ghi 3 dòng giả định rồi làm, không hỏi.
- Chỉ hỏi khi: không có chủ thể, claim pháp lý/y tế/tài chính, brand guideline bắt buộc, hoặc output khác hoàn toàn.
3. Dựng bản 5-10s chạy được trước; preview; rồi mở rộng.
- Một video 15s: chọn 1-2 thư viện, không nhồi cả 20.
- qoder (và model DeepSeek-Flash chạy qua Qoder): đã xoá 2026-10-27, không dùng lại. Luật này không áp cho `deepseek-v4.1-flash` qua Command Code (model đang dùng).
- Khoá nằm trong `~/.config/sokinl/secrets.env` (loader `tools/lib/secrets.mjs`): agent chỉ nêu tên biến; lệnh kiểm khoá không bao giờ in giá trị (anh duyệt plan 26/11/2026; `map/luat/bi-mat.md`).
- Cập nhật `learnings.md` sau mỗi dự án: điều gì hiệu quả, lỗi render, asset tái dùng.
- Cơ chế: **PROPOSE → PROBE → SELECT → INHERIT** trong `.agents/EVOLVE.md` (ý tưởng Harness², nhưng chọn theo **fitness đo bằng script**, không theo cảm giác).
- **Model:** một model duy nhất `deepseek/deepseek-v4.1-flash` qua Command Code. Mã gọi LLM đi qua `tools/llm/gateway.mjs` (sổ chi phí `.agents/state/llm-usage.jsonl`); DSH headless dùng patch `.agents/config/dsh-headless-cc.yml`. **Ngoại lệ:** `claude -p` gói Team chỉ qua `tools/brain/team-run.sh` (sổ `team-usage.jsonl`, ≤ 6 lượt/ngày); `claude-fable-5-2` chỉ trong `tools/llm/fable-gate.mjs` (quỹ 15$ + 5$). **Ngoại lệ vision (anh Long duyệt 01/12/2026):** vòng tự duyệt hình của DSH gọi `MiniMaxAI/MiniMax-M3` qua Command Code bằng `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/tu_duyet_m3.mjs` (tự ghi `llm-usage.jsonl`, không đi qua `gateway.mjs`), chỉ để nhìn lưới khung và trả JSON; không dùng cho việc khác. Kết quả chỉ là ý kiến, cổng vẫn là bộ kiểm bằng số; chưa hiệu chuẩn thì không làm điều kiện dừng. **Ngoại lệ clip Flow/Veo (anh Long duyệt 07/12/2026):** Gemini/Veo chỉ sinh clip video qua `gflow` (`~/.local/bin/gflow`, phiên Chrome đăng nhập của anh, credit Flow gói Google AI Pro) theo skill `ds-flow-video`: ảnh tĩnh `gflow image t2i` duyệt trước, 1 clip hero rồi mới chạy loạt, ước credit trước mỗi lượt. Clip là nguyên liệu thô; dựng, lồng tiếng, phụ đề, mix làm ở máy. Gemini không làm thợ chữ, không đọc/suy ra gu (§14.3). Đăng nhập Google do anh tự làm. **Quy trình chuẩn (anh Long chốt 07/12/2026; lần chạy thử 07/12 chỉ là test):** Claude viết prompt → Gemini tạo ảnh; làm việc trên Brave đang mở (tài khoản anh đã đăng nhập); luôn vào đúng project `Long-Sokinl` (`https://flow.google.com/project/f2af83ba-521f-4309-b7d2-19181aa7203e`, với `gflow` là `--project f2af83ba-521f-4309-b7d2-19181aa7203e`), không tạo project rác; mỗi việc tạo một thư mục riêng trong project cho gọn. Lệnh tiêu credit phải bọc cổng ngân sách; chi tiết [[anh-va-veo]]. **Ngoại lệ Gem (anh Long duyệt 08/12/2026):** Gemini trong Gemini.app trên Mac làm worker R0–R1 của chỉ huy: phiếu `.agents/inbox/gem/`, báo `.agents/inbox/claude/TU-GEM-*`, chỉ huy tự kiểm bằng mã; không tự động hoá, không đọc khoá/gu ([[gemini]]).
