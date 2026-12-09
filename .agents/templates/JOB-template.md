# JOB — <tên việc>

> Hồ sơ việc chung cho cả bốn bên (chỉ huy Claude Team · Pro · Gem · DSH). Viết theo BƯỚC, không theo agent:
> ai cầm việc cũng đọc file này là làm tiếp được, dùng lại đầu ra đã có, không bắt làm lại bước đã xong.
> Luật: `map/quy-trinh/ho-so-viec.md`. Đổi người cầm = sửa dòng «Đang cầm» + thêm 1 dòng nhật ký.

- **Mục tiêu:** <1–2 câu, kết quả cuối cùng>
- **Mốc cha:** `<ID ở map/kenh/lo-trinh.md>`
- **Skill dùng:** `<đường skill>` @ `<commit ngắn>` (đọc `SKILL.md`; đầu ra KHÔNG ghi vào thư mục skill)
- **Đang cầm:** <chỉ huy | Pro | Gem | DSH> — từ <giờ ngày/tháng>, lý do: <…>
- **Thư mục job:** `work/<ngày>-<việc>/` · đầu ra render: `remotion/{public,out,logs}/` trong job

## Dữ kiện chung (chỉ đọc, làm một lần, ai cũng dùng lại)
| file | ai làm (phiếu) | bộ kiểm | ghi chú |
|---|---|---|---|
| `<đường>` | <bên> (`<id phiếu>`) | `<lệnh qc>` ĐẠT x/y | |

## Bảng bước
Trạng thái: `chưa` · `đang` · `xong` · `trượt` · `chờ anh`. «Dùng lại được?» = bên khác cầm tiếp có dùng nguyên đầu ra này không.

| bước | trạng thái | ai làm | đầu ra (đường) | bộ kiểm | dùng lại được? |
|---|---|---|---|---|---|
| S0 dữ kiện chung | xong | DSH | `…` | `…` ĐẠT | có |
| P1 … | | | | | |

## Bước kế (một dòng, ai cầm cũng làm được)
<việc kế tiếp + file đầu vào + phiếu cần viết>

## Điểm dừng chờ anh
- [ ] <KB / D1 / D2 / D5 / D6 / câu hỏi cụ thể> — hỏi lúc <giờ>, chờ trả lời

## Nhật ký (mỗi dòng: giờ ngày/tháng · bên · việc · file)
- <hh:mm dd/mm> · <bên> · <việc> · `<file>`
