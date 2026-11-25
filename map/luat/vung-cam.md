---
loai: luat
cap_nhat: 2026-11-25
nguon: $WS/AGENTS.md §9, §14.3, §16; plans/claudeteam-th-suy-ngh-polished-fox.md §7.1
chu_so_huu: anh-long
---
# Vùng cấm

Gặp việc đụng vùng cấm: dừng, ghi `status=blocked`, báo.

## 1. Dữ liệu RM ngân hàng
- Đường dẫn: `rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay-*` (trong `$WS`; `data/company` có thể nằm ở `$WS/data/company` hoặc `$WS/sokinl-house/data/company`, chưa xác minh, coi cả hai là cấm).
- Không đọc, không đo nội dung, không sao chép, không đưa vào log hay prompt.
- Chỉ ghi "vùng cấm". Dọn ổ chỉ đo dung lượng (không liệt kê nội dung).
- Bản gửi lên Google Drive loại hoàn toàn RM (`rsync --exclude`).
- Việc dính RM xử như RM. Anh cần xem: `kits/shinhan-mylife-9x16`, `writings/kich-ban-2pn-vinhomes-grand-park`, `out/{property,vinhomes,sunview-go-dua}`.
- Phản ứng: [[ngan-hang-ymyl]], [[bi-mat]].

## 2. `skills/minimal-talking-head/`
- Thuộc Pro cá nhân tới 15/12/2026. Xem [[pro-ca-nhan]].
- Không dọn `skills/minimal-talking-head/skill_knowledge/frames`. Cẩn thận lệnh `find -name frames`.

## 3. Tầng đóng băng
- `~/.claude/skills/**`: 6 kit `agentvid-motion-*`, `sokinl-brand/`. Không cài lại, không sửa.
- `sokinl-ai/**` (studio): chỉ một agent ghi, khi chat khác giữ claim thì cấm.
- Bộ kiểm Claude viết (hiện ở `~/claude-bridge/checks/`, `tools/night/checks/`, `tools/studio-ci/checks/`, `tools/kit-gate/`): DSH không sửa. `verify-task.sh` từ chối khi bị sửa. Thư mục `~/claude-bridge/gates/` theo kế hoạch là dự kiến, chưa tạo (kiểm 25/11).

## 4. `AGENTS.md`
- Chỉ sửa khi anh duyệt. Mọi đề xuất vào `.agents/proposals/`.
- `AGENTS.local.md` (gitignored) là dữ kiện riêng máy.

## 5. Gu cá nhân `ds-gu-anh-long`
- Chỉ khi anh gõ đúng `/ds-gu-anh-long`. Không gửi, chép, suy ra cho worker.
- Không áp lên `sokinl-ai/web/**`, kit chung, template giao khách.

## 6. Khác
- Zalo `Database`: không đụng. Zalo media chỉ dọn bằng cài đặt trong app Zalo, anh bấm.
- Phiên Claude/DSH đang chạy, render đang chạy, backup (21:15–21:50): không dọn.
- Dịch vụ HTTP đang chạy (house, vay, studio): chỉ gọi, không sửa file.
- Mac chỉ ĐỌC khi khảo sát; ghi phải `scope-claim` ([[giao-viec-dsh]]).
