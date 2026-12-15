---
loai: phong-ban
cap_nhat: 2026-12-08
nguon: $WS/AGENTS.md §16; plans/claudeteam-th-suy-ngh-polished-fox.md (quyết định 8, 10)
chu_so_huu: claude-pc-pro
---
# Pro cá nhân (worker của chỉ huy, tới 15/12)

## Là gì
- Một Claude Pro cá nhân. Từ 01/12/2026 (lời anh): **Team là tổng chỉ huy, toàn quyền; Pro chỉ là worker**, làm việc được giao.
- Hạn chế ghi thư mục minimal hiệu lực tới hết 15/12/2026. Bàn giao M1-M6 vẫn giữ.

- Việc minimal nằm trong ba luồng anh đang training AI, ai giữ luồng nào xem [[dsh-talking-head]].

## Đặt tên cho khỏi nhầm
- Trước 01/12, §16 chỉ cho Pro cá nhân ghi (commit `28901c7`). Nay Team cũng được ghi.
- Trong các ghi chú khác của bản đồ này, "Claude PC" hoặc "claude-team-pc" nghĩa là Claude Team trên PC (chỉ huy, xem [[chi-huy]]), KHÔNG phải Pro cá nhân.

## Luật (AGENTS.md §16, lệnh anh 20/11)
- Từ 09/12: chỉ Claude Team sửa skill minimal; Pro (cũng như Gem, DSH) dùng skill, đầu ra ghi vào `work/<ngày>-<việc>/`.
- DSH và agent khác: CẤM ghi, chỉ đọc khi cần trả lời. Gặp việc đụng vào thì dừng, ghi `status=blocked`.
- Ca tự động (sre-daemon, shift-run, auto-rescue, dọn tmp, backup): không dọn, không gỡ lock, không xoá bundle trong thư mục này.
- Gỡ luật: chỉ anh lệnh, hoặc tự hết 15/12/2026.

## Claude Team
- Minimal thì Team được sửa từ 01/12.
- Khoá render dùng chung: kế hoạch có khoá `pro-minimal` tự thả khi pid chết và quá TTL. Chưa xác minh đã tạo.
- Một render mỗi lúc: `bash tools/core/render-lock.sh status`.

## Chạy ở đâu, nhận việc thế nào (từ 25/11)
- Chạy trong app Claude, tài khoản Pro; từ 10/12 anh Long: Pro chạy trên Mac luôn (không còn riêng PC). Anh đổi tài khoản Pro ↔ Team trong cùng app, nên hai bên không chạy cùng lúc, không nhắn được cho nhau (đã kiểm 25/11: chat minimal không có trong danh sách chat của tài khoản Team).
- Biết mình là Pro: `get_usage` → `plan: Pro`.
- **Hộp việc trên Mac (từ 08/12, anh Long lệnh đấu nối):** `.agents/inbox/pro/PHIEU-PRO-*.md`, báo lại `.agents/inbox/claude/TU-PRO-*.md`, kết quả ở `work/<ngày>-pro/`; nhịp như [[gemini]] (Gem). Phiếu đầu `PHIEU-PRO-01` (xác nhận đấu nối). **Đã nối thông phía Mac (08/12 22:47):** Pro nhận PHIEU-PRO-01, ghi `work/2026-12-08-pro/BAO-CAO-PRO-01.md` và `TU-PRO-2026-12-08-01.md`, `get_usage` ra `plan: Pro`. Phiên Pro chạy lệnh trên Mac nên không thấy ổ E: và không SSH được sang PC (timeout); thấy ổ E: thì dùng hộp PC, không thấy thì ghi "không kiểm được", không coi là lỗi đấu nối. Hộp PC chưa xác minh.
- Nhận việc bằng file (hộp cũ trên PC, vẫn dùng cho việc minimal): `E:\AI\Claude\hop-viec\pro-ca-nhan\` (luật: `hop-viec\README.md`). Đầu phiên và mỗi lần tiếp chat cũ chạy `.\tools\hop-viec.ps1 -Cho pro-ca-nhan`; hook đầu phiên in sẵn tóm tắt. Báo lại chỉ huy qua `hop-viec\chi-huy\`.

## Mốc
- Kế hoạch bàn giao 6 mốc M1–M6 (khung HANDOFF 01/12, nháp 08/12, chạy thử độc lập 13/12), HANDOFF 8 mục đặt ở `skills/minimal-talking-head/HANDOFF.md`: `hop-viec\pro-ca-nhan\P-20261125-02-ban-giao-minimal.md` (trên PC).
- 15/12: nhận bàn giao minimal. Rồi `long16` v1 (trước 24/12) dùng được.
- `long16` v0 (trước 05/12) viết riêng ở `$WS/tools/vfx/long16/`, chép logic cắt.

Vùng cấm đầy đủ: [[vung-cam]]. Chỉ huy: [[chi-huy]].
