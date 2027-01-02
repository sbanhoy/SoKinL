---
loai: phong-ban
cap_nhat: 2026-12-29
nguon: plans/claudeteam-th-suy-ngh-polished-fox.md §2, §4; journal wf_b60d7401 (mac-org); CLAUDE.md
chu_so_huu: anh-long
---
# Gemini (ngoài bộ máy)

## Vai
- Tài khoản Gemini Pro TK-1, anh dùng TAY qua giao diện chính thức.
- Việc (theo kế hoạch §2): Deep Research, xem video đối thủ. Tần suất (mỗi tuần một lần) và việc nghe thử tiếng khi anh thả file: chưa xác minh, kế hoạch không nêu. Agent không nghe được âm thanh, anh nghe bản cuối.
- Kết quả anh dán hoặc thả file lại. Chỉ huy kiểm chéo nguồn rồi mới dùng.
- Hệ thống phải chạy được khi không có Gemini.

## Gem: worker của chỉ huy (anh Long duyệt 08/12/2026)
- Gemini gửi đơn xin làm worker (`.agents/inbox/claude/TU-GEMINI-DANG-KY-2026-12-08.md`); anh Long đặt tên **Gem** và giao việc.
- Bậc R0–R1, dưới quyền [[chi-huy]], giống [[pro-ca-nhan]]: không đọc gu, không đọc khoá.
- **Gem tự giao DSH render (anh Long 09/12/2026: "Gem nó tự call dsh tự render chứ sao phải đợi anh"):** phiếu DSH do Gem soạn trong phạm vi phiếu chỉ huy đã giao thì Gem tự chạy, không chờ anh duyệt: chép phiếu vào `.agents/tasks/`, `node tools/brain/baton.mjs take --as gem --ttl-min 30`, rồi `BATON_AS=gem ~/claude-bridge/run-task.sh <id>`, xong `baton.mjs release --as gem`. Gậy đang ở bên khác thì chờ, không giành. Render độc quyền: kiểm `tools/core/render-lock.sh status` + `df -h .` (≥ 4 GiB) trước. Chỉ huy vẫn tự kiểm `RESULT.md` + chạy lại `qc=`. Việc R2 trở lên vẫn qua chỉ huy.
- **Cầu Gem → DSH (10/12/2026):** sandbox Gem không chạy được Chrome/HTTP/`run-task.sh`, nên Gem viết phiếu `.agents/tasks/gem-*.md` + tệp `.agents/inbox/gem-run/<id>.req`; chỉ huy trực mỗi giờ 07–23h (scheduled task) kiểm phiếu rồi chạy `node tools/gem-relay/relay.mjs` (lịch trực **đã tắt 12/12** khi QC-1000 ĐẠT; bật lại khi giao Gem lô mới), kết quả `<id>.done` / `.rejected`. Job launchd tự chạy mỗi phút đã bị auto mode chặn (không ai xem phiếu trước khi chạy) nên chưa dùng. Hướng dẫn cho Gem: `.agents/inbox/gem/README.md`.
- **Skill (09/12):** đầu mỗi phiếu đọc `skills/SKILLS.md`, cần skill nào mở `SKILL.md` theo cột «đường»; chỉ dùng, không sửa skill. Xem [[kho-skill]].
- Hộp nhận việc: `.agents/inbox/gem/PHIEU-GEM-*.md`. Ghi kết quả vào `work/<ngày>-gem/`, báo lại `.agents/inbox/claude/TU-GEM-*.md`.
- Phiếu đầu: GEM-01 báo cáo vault Obsidian `map/`, đích "cả hệ thống của anh đều dùng Obsidian" (xong 08/12, chỉ huy kiểm 4 phát hiện đúng).
- Gem chạy trong Gemini.app trên Mac. Gemini CLI `gemini -p` bị Google chặn (`UNSUPPORTED_CLIENT`, 08/12), nên không giao tự động qua CLI; nhịp giao/nhận ghi ở `.agents/inbox/gem/README.md`.
- Chỉ huy tự kiểm bằng chứng của Gem; không tin chữ "xong".
- **09/12 (anh Long lệnh):** Gem quản lý DSH cho dự án bộ não (trực ca L1, dọn ổ, P4): cầm gậy `--as gem`, giao qua `run-task.sh`, tự `verify-task.sh`. Phiếu `.agents/inbox/gem/PHIEU-GEM-16-quan-ly-dsh-bo-nao.md`.
- AGENTS.md §0.1 đã ghi ngoại lệ này (commit `a6c9b0b`, anh duyệt 08/12).
- GEM-06 (08/12): chẩn đoán 12 ca DSH hỏng, chỉ đọc `.agents/runs/`, đề xuất sửa phiếu mẫu; chỉ huy kiểm và áp, sửa WORKER/bộ kiểm đi qua EVOLVE.
- Lô studio GEM-07 → GEM-12 (anh Long duyệt 08/12: giao Gem phát triển [[studio]], giao nhiều hơn): bản đồ + sổ nợ, phân loại 68 file chưa commit, chẩn đoán job lỗi (36/60 ngày 03–08/12), viết test, viết bản vá. Gem chỉ ghi trong `work/2026-12-08-gem/`; không ghi `sokinl-ai/` (một agent ghi, [[vung-cam]] §3). Chỉ huy áp vá, chạy CI, nghiệm thu trình duyệt; lên live là R2. Nghiệm thu 08/12 (`.agents/inbox/gem/NGHIEM-THU-GEM-07-10.md`): GEM-08 đạt; GEM-07, 09, 10 trả lại một phần vì dẫn sai số dòng (dòng có thật nhưng không chứa điều Gem viết) và đoán test xanh mà không chạy. Gem **chạy được lệnh shell** (tự khai ở GEM-07, chỉ huy đối chiếu khớp), nên từ đây phải tự soi `sed -n` mọi `file:dòng` và tự chạy test trong `tmp/gem-*/` trước khi báo xong. Thêm GEM-12: tìm cái gì chạy lặp 2 project hỏng (36/60 job lỗi đều thuộc 2 project, không phải studio hỏng rộng).
- **Thẩm định video (anh Long duyệt 12/12/2026):** Gem soi bản dựng theo [[gem-tham-dinh-video]]; test mù GEM-24 bắt 3/4 lỗi đã biết + 3 lỗi mới có thật. Anh thả video từ Telegram vào chat để Gem nghe được tiếng.

## Điều cấm
- KHÔNG dùng tài khoản sở hữu kênh YouTube.
- KHÔNG proxy, KHÔNG xoay vòng nhiều tài khoản để lách hạn mức.
- KHÔNG tự động hoá qua CLI hay API bằng tài khoản chưa rõ điều khoản. Chưa xác minh điều khoản thì coi là cấm.
- KHÔNG dựa vào `agy` (cầu đã chết 09/11; một tài khoản bị khoá vì vi phạm điều khoản).
- 29/12: thử `agy` trong Javis, Google trả 403 «disabled in this account for violation of Terms of Service». Đã gỡ, đừng gọi lại; `gflow` dùng cùng tài khoản đó nên cũng không nối vào Javis.
- Đường được phép trong [[javis-os]]: khoá API Gemini chính thức (bậc miễn phí), anh Long duyệt 29/12. Không đưa thông tin khách vào.
- `gem-task`, `gemini-provider`: đã chết hoặc đã gỡ. Không dùng.
- Không đưa dữ liệu RM, khoá, token vào Gemini. Xem [[bi-mat]], [[vung-cam]].

## Không nhầm với model Gemini nào khác
- DSH chạy model `deepseek/deepseek-v4.1-flash` ([[dsh-tho]]). Command Code có cung cấp model Gemini hay không: chưa xác minh. Nếu có, đó cũng là đường khác, không phải TK-1.

## Liên quan
- Chủ: [[anh-long]]. Trend: tầng 2 làm tay, tầng 3 DeepSeek chấm điểm (xem kế hoạch §4).
