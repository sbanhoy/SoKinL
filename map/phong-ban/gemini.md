---
loai: phong-ban
cap_nhat: 2026-12-09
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
- Bậc R0–R1, dưới quyền [[chi-huy]], giống [[pro-ca-nhan]]: không cầm gậy, không giao việc DSH, không đọc gu, không đọc khoá.
- **Skill (09/12):** đầu mỗi phiếu đọc `skills/SKILLS.md`, cần skill nào mở `SKILL.md` theo cột «đường»; chỉ dùng, không sửa skill. Xem [[kho-skill]].
- Hộp nhận việc: `.agents/inbox/gem/PHIEU-GEM-*.md`. Ghi kết quả vào `work/<ngày>-gem/`, báo lại `.agents/inbox/claude/TU-GEM-*.md`.
- Phiếu đầu: GEM-01 báo cáo vault Obsidian `map/`, đích "cả hệ thống của anh đều dùng Obsidian" (xong 08/12, chỉ huy kiểm 4 phát hiện đúng).
- Gem chạy trong Gemini.app trên Mac. Gemini CLI `gemini -p` bị Google chặn (`UNSUPPORTED_CLIENT`, 08/12), nên không giao tự động qua CLI; nhịp giao/nhận ghi ở `.agents/inbox/gem/README.md`.
- Chỉ huy tự kiểm bằng chứng của Gem; không tin chữ "xong".
- AGENTS.md §0.1 đã ghi ngoại lệ này (commit `a6c9b0b`, anh duyệt 08/12).
- GEM-06 (08/12): chẩn đoán 12 ca DSH hỏng, chỉ đọc `.agents/runs/`, đề xuất sửa phiếu mẫu; chỉ huy kiểm và áp, sửa WORKER/bộ kiểm đi qua EVOLVE.

## Điều cấm
- KHÔNG dùng tài khoản sở hữu kênh YouTube.
- KHÔNG proxy, KHÔNG xoay vòng nhiều tài khoản để lách hạn mức.
- KHÔNG tự động hoá qua CLI hay API bằng tài khoản chưa rõ điều khoản. Chưa xác minh điều khoản thì coi là cấm.
- KHÔNG dựa vào `agy` (cầu đã chết 09/11; một tài khoản bị khoá vì vi phạm điều khoản).
- `gem-task`, `gemini-provider`: đã chết hoặc đã gỡ. Không dùng.
- Không đưa dữ liệu RM, khoá, token vào Gemini. Xem [[bi-mat]], [[vung-cam]].
- Cấm đưa gu cá nhân `ds-gu-anh-long` cho worker nào (kể cả Gemini).

## Không nhầm với model Gemini nào khác
- DSH chạy model `deepseek/deepseek-v4.1-flash` ([[dsh-tho]]). Command Code có cung cấp model Gemini hay không: chưa xác minh. Nếu có, đó cũng là đường khác, không phải TK-1.

## Liên quan
- Chủ: [[anh-long]]. Trend: tầng 2 làm tay, tầng 3 DeepSeek chấm điểm (xem kế hoạch §4).
