---
loai: phong-ban
cap_nhat: 2026-12-01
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
- Claude Team (toàn quyền) và Pro cá nhân (worker) được ghi, chạy, render trong `skills/minimal-talking-head/` và file nó tạo.
- DSH và agent khác: CẤM ghi, chỉ đọc khi cần trả lời. Gặp việc đụng vào thì dừng, ghi `status=blocked`.
- Ca tự động (sre-daemon, shift-run, auto-rescue, dọn tmp, backup): không dọn, không gỡ lock, không xoá bundle trong thư mục này.
- Gỡ luật: chỉ anh lệnh, hoặc tự hết 15/12/2026.

## Claude Team và engine F1
- ĐƯỢC dùng engine F1 `tools/vfx/footage/` (nằm ngoài vùng cấm).
- KHÔNG sửa F1 tới 15/12. Minimal thì Team được sửa từ 01/12.
- Khoá render dùng chung: kế hoạch có khoá `pro-minimal` tự thả khi pid chết và quá TTL. Chưa xác minh đã tạo.
- Một render mỗi lúc: `bash tools/core/render-lock.sh status`.

## Chạy ở đâu, nhận việc thế nào (từ 25/11)
- Chạy trong app Claude trên PC, tài khoản Pro. Anh đổi tài khoản Pro ↔ Team trong cùng app, nên hai bên không chạy cùng lúc, không nhắn được cho nhau (đã kiểm 25/11: chat minimal không có trong danh sách chat của tài khoản Team).
- Biết mình là Pro: `get_usage` → `plan: Pro`.
- Nhận việc bằng file: hộp `E:\AI\Claude\hop-viec\pro-ca-nhan\` (luật: `hop-viec\README.md`). Đầu phiên và mỗi lần tiếp chat cũ chạy `.\tools\hop-viec.ps1 -Cho pro-ca-nhan`; hook đầu phiên in sẵn tóm tắt. Báo lại chỉ huy qua `hop-viec\chi-huy\`.

## Mốc
- Kế hoạch bàn giao 6 mốc M1–M6 (khung HANDOFF 01/12, nháp 08/12, chạy thử độc lập 13/12), HANDOFF 8 mục đặt ở `skills/minimal-talking-head/HANDOFF.md`: `hop-viec\pro-ca-nhan\P-20261125-02-ban-giao-minimal.md` (trên PC).
- 15/12: nhận bàn giao minimal. Rồi `long16` v1 (trước 24/12) dùng được.
- `long16` v0 (trước 05/12) viết riêng ở `$WS/tools/vfx/long16/`, chép logic cắt, không sửa F1.

Vùng cấm đầy đủ: [[vung-cam]]. Chỉ huy: [[chi-huy]].
