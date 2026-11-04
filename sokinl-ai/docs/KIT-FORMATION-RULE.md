# Luật hình thành kit: CHỦ ĐỀ → RESEARCH → KIT → VIDEO

Áp dụng từ 2026-11-01 (lệnh anh Long: *"kit mới hình thành phải bám chủ đề kit mà mình muốn tạo, phải đi research"*).

Vấn đề gốc: kit `property` và `review` được thêm vào `sokinl-ai/app/kits.mjs` **sau** khi có video cụ thể,
không có slot trong `kit-roadmap.md`, không có research → kit bị "nặn" theo dự án đang làm, chồng chủ đề nhau.

## 4 cổng bắt buộc trước khi một kit được coi là "live"

| Cổng | Câu hỏi phải trả lời được | Bằng chứng (file) |
|---|---|---|
| **G0 — Slot** | Kit này là *kiểu video* nào, đứng ở slot mấy trong lộ trình 20 slot? | 1 dòng trong `.agents/state/kit-roadmap.md` |
| **G1 — Research** | Ngách này ai đang làm, khuôn nội dung ra sao, số liệu lấy từ đâu, claim gì bị cấm? | `sokinl-ai/docs/research/KIT-<id>-*.md`, ≥ 3 nguồn có URL |
| **G2 — Khác biệt** | Khác kit đã có ở điểm nào (không trùng)? Nếu trùng → tách luật dùng chung. | 1 mục "Luật tách" trong file research |
| **G3 — Bằng chứng** | Có video mẫu render + QC pass chưa? | `out/<...>/*.mp4` + `qc.json` |

Thiếu G0/G1 → **không thêm block vào `kits.mjs`**. Thiếu G2 → không được đặt tên/định vị trùng kit cũ.
Thiếu G3 → slot ghi `live (chưa mẫu)`, **không** đẩy lên trang chủ như "đã có".

## Research tối thiểu (1 trang, không phải luận văn)

1. 3 nguồn có URL + ngày truy cập, mỗi nguồn ghi rõ *lấy được gì* và *độ tin*.
2. Khuôn nội dung: hook / thân / kết, độ dài, tỷ lệ, text-on-screen.
3. Số liệu: lấy từ đâu, ai kiểm được, có ngày không.
4. Claim bị cấm + disclosure bắt buộc.
5. **Luật tách**: kit này khác kit gần nhất ở đâu; dự án không khớp thì làm gì (mặc định: dùng kit cũ, không đẻ kit mới).

## Kiểm tra tự động

```bash
node tools/kit-gate/theme-gate.mjs          # bảng trạng thái 4 cổng cho mọi kit
node tools/kit-gate/theme-gate.mjs --strict # exit 1 nếu có kit thiếu G0/G1
```

## Ai duyệt

- Kit mới = thay đổi *sản phẩm* (hiện trên trang chủ, người ngoài thấy) → DSH viết research + slot, **anh Long duyệt** trước khi `kits.mjs` đổi.
- Sửa nội dung trong kit đã duyệt (thêm cảnh, đổi số) → worker làm, DSH verify, không cần duyệt lại.
