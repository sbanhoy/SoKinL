---
loai: quy-trinh
cap_nhat: 2026-12-08
nguon: $WS/AGENTS.md §11 (bản đầy đủ trước 28/11, lưu ở .agents/backup/agents-chuan-7-khu-20261128/AGENTS.md.bak); $WS/tools/ctx-meter.sh
chu_so_huu: chi-huy
---
# Đèn báo context của chat

Anh Long trả token, nên một khung chat không được phình. Luật gốc ở `AGENTS.md` §11; đây là
phần vận hành chi tiết, không chép lại vào file always-on.

## Đo

`bash tools/ctx-meter.sh --brief` → một dòng `CTX <used>k/<window>k <pct>% <LEVEL>`.

Chạy **cuối mỗi turn, trước khi trả lời**. Cuối mọi câu trả lời có footer: một dòng `---`
rồi đúng một dòng số đo, ví dụ `đang 88.6k / 1024k (8.4%), NOTICE, chưa cần đổi chat.`

## Bốn mức và câu footer

| Mức | Câu phải viết | Việc phải làm |
|---|---|---|
| `OK` | "còn thoải mái." | Không nhắc gì thêm |
| `NOTICE` | "chưa cần đổi chat." | Không nhắc gì thêm |
| `WARN` | "nên đổi chat mới sau task này." | Ghi handoff theo [[bao-cao-va-ban-giao]] rồi bảo anh mở chat mới |
| `CRIT` | "đổi chat mới ngay." | Thêm một cảnh báo ngắn ở **đầu** câu trả lời; footer vẫn giữ; ghi handoff |

**Trước khi đổi chat (anh Long đặt 17/12/2026):** chạy `/learn` lưu bài học của chat (memory + `~/.claude/skills/learned/`), rồi mới ghi handoff, `create_session`, lưu trữ chat cũ. Thứ tự: learn → handoff → chat mới → archive.

Số lấy từ `--brief` của chính turn đó. Không bịa số, kể cả khi câu trả lời ngắn.

## Ngoại lệ

- **Chat mới:** kiểm turn đầu; `OK` thì làm việc bình thường, không nhắc.
- **Headless:** bỏ qua ctx-meter và footer; chỉ chat có người mới in.
- Ngữ cảnh do DSH quản: không tự nén/xoá, không sửa cấu hình DSH, không tạo schedule rác.

Ngưỡng NOTICE/WARN/CRIT và biến `CTX_*` là dữ kiện riêng máy, ở `AGENTS.local.md` §6.

Liên quan: [[bao-cao-va-ban-giao]], [[chuan-harness]].
