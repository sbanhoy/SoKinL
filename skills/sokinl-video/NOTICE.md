# NOTICE — nguồn gốc & license

## Skill của mình (`sokinl-video` + `sokinl-kit-*`)

Đây là **playbook nội bộ của SoKinL AI** (quy trình, gate, template, QC, đóng gói) — không phải tài sản của bên thứ ba. Được tách ra từ skill cũ `ds-agentvid-video` ngày 2026-10-23 để mỗi kit có playbook riêng, không còn 1 skill mô tả cả 5 kit (số kit lúc tách; kit #6 thêm chiều cùng ngày).

## Engine kit (6 kit bên dưới)

6 engine kit có nguồn gốc từ **AgentVid** (đã mua/tải bản quyền sử dụng, white-label brand SoKinL AI ngày 2026-10-23):

- `agentvid-motion-farm-market-9x16` v1.3.0
- `agentvid-motion-tech-brief-9x16` v1.0.1
- `agentvid-motion-comic-hype-9x16` v1.3.0
- `agentvid-motion-option-compare-basic-9x16` v1.1.0
- `explainer-ai-for-business-music` v1.1.0
- `agentvid-motion-product-promo-9x16` v1.1.0 (thêm 2026-10-23)

Theo license gốc (xem `explainer-ai-for-business-music/LICENSE.txt` và `*/licenses/`):

1. **Được** dùng để làm video cho bản thân, khách hàng, doanh nghiệp — kể cả video thương mại. Video đầu ra thuộc về người làm.
2. **Không được** bán lại, chia sẻ, upload lại hoặc phân phối lại **bộ kit** (file, template, illustration, script), toàn bộ hay một phần, dưới dạng sản phẩm hoặc miễn phí. Một bản mua = một người/một công ty.
3. Illustration (mascot/prop) là tác phẩm gốc của AgentVid: chỉ dùng bên trong video, không tách ra làm asset độc lập.
4. Font theo SIL OFL 1.1 (`licenses/fonts/` giữ nguyên, không xoá).
5. Nhạc nền mặc định nên thay bằng nhạc có license khi chạy quảng cáo trả phí.

## Quy tắc nội bộ

- **Video xuất ra** sạch dấu AgentVid, chỉ còn brand SoKinL AI (đúng phạm vi license cho phép).
- **Bộ kit đã rebrand** chỉ dùng nội bộ; không đóng gói bán/chia sẻ dưới tên SoKinL AI.
- Giữ nguyên `licenses/**` + `LICENSE.txt` của kit làm bằng chứng pháp lý (không hiện trên video).
- Khi nhận kit mới: `scripts/install-kit.sh <zip>` rồi áp brand bằng `sokinl-brand/apply-to-kits.sh` trong workspace `Content Creater`.

Chi tiết brand: `sokinl-brand/NOTICE.md` (workspace `~/Documents/VScode/Content Creater/`).
