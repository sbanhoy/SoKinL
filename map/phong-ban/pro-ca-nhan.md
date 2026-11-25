---
loai: phong-ban
cap_nhat: 2026-11-25
nguon: $WS/AGENTS.md §16; plans/claudeteam-th-suy-ngh-polished-fox.md (quyết định 8, 10)
chu_so_huu: claude-pc-pro
---
# Pro cá nhân (minimal-talking-head tới 15/12)

## Là gì
- Một Claude Pro cá nhân, không phải Claude Team. Đang làm tiếp skill `minimal-talking-head` (kế hoạch, quyết định 8).
- Luật khoá vùng này hiệu lực tới hết 15/12/2026. Sau đó bàn giao cho Claude Team.

## Đặt tên cho khỏi nhầm
- `AGENTS.md` §16 ghi bên được ghi là "Claude PC". Kế hoạch v3 ghi là "Pro cá nhân". Đã kiểm 25/11: đúng là cùng một bên — lệnh gốc của anh (20/11) giao minimal cho Claude cá nhân, nên §16 "Claude PC" = **Pro cá nhân**. Claude Team chỉ huy KHÔNG được ghi vào minimal tới 15/12.
- Trong các ghi chú khác của bản đồ này, "Claude PC" hoặc "claude-team-pc" nghĩa là Claude Team trên PC (chỉ huy, xem [[chi-huy]]), KHÔNG phải Pro cá nhân.

## Luật (AGENTS.md §16, lệnh anh 20/11)
- Chỉ Pro cá nhân được ghi, chạy, render trong `skills/minimal-talking-head/` và file nó tạo: `remotion/out/**`, `bang-gu/**`, `logs/**`.
- DSH, Claude Team và agent khác: chỉ đọc khi cần trả lời. Gặp việc đụng vào thì dừng, ghi `status=blocked`, lý do "chờ bên giữ minimal (§16)".
- Ca tự động (sre-daemon, shift-run, auto-rescue, dọn tmp, backup): không dọn, không gỡ lock, không xoá bundle trong thư mục này.
- Gỡ luật: chỉ anh lệnh, hoặc tự hết 15/12/2026.

## Claude Team được làm gì (luật 0b)
- ĐƯỢC dùng engine F1 `tools/vfx/footage/` (nằm ngoài vùng cấm).
- KHÔNG sửa F1 hay minimal tới khi bàn giao 15/12.
- Khoá render dùng chung: kế hoạch có khoá `pro-minimal` tự thả khi pid chết và quá TTL. Chưa xác minh đã tạo.
- Một render mỗi lúc: `bash tools/core/render-lock.sh status`.

## Mốc
- 15/12: nhận bàn giao minimal. Rồi `long16` v1 (trước 24/12) dùng được.
- `long16` v0 (trước 05/12) viết riêng ở `$WS/tools/vfx/long16/`, chép logic cắt, không sửa F1.

Vùng cấm đầy đủ: [[vung-cam]]. Chỉ huy: [[chi-huy]].
