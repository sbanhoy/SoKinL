---
loai: phong-ban
cap_nhat: 2026-11-27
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
- `run-task.sh` v2 hiện chỉ cảnh báo khi lệch gậy; `RUNTASK_ENFORCE=1` mới chặn. Chi tiết [[cau-claude-bridge]].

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
