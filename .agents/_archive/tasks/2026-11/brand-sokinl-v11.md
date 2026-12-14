# Task: Bộ thương hiệu SoKinL v1.1 — theo bảng anh gửi + 5 tông màu 2026

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=low
approved_by=anh Long (chat 14/11/2026: "bảng thương hiệu SoKinL Studio mới, hãy dùng nó… các tông màu 2026 để video về sau bớt lỏ")
approved_at=2026-11-14T20:40+07:00
resource=light
subagents=no
write_scope=brand/sokinl/**
write_scope=.agents/runs/brand-sokinl-v11/**
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-brand.py brand/sokinl
-->

## Đầu vào (chỉ đọc)
- `brand/sokinl/ref/sokinl-brand-board-v2.webp` — **bảng thương hiệu chính thức mới của anh**. Mở xem bằng mắt (đường dẫn tuyệt đối).
- `brand/sokinl/ref/pinterest-2026-{jade,cool-blue,persimmon,wasabi,plum-noir}.jpg` — 5 tông màu 2026 (mã hex in trên ảnh).
- `brand/sokinl/ref/brand-book-mau.webp` — mẫu bố cục brand book tham khảo.
- Bản hiện tại: `brand.json` v1.0, `brand-sheet.png`, `BRAND.md`. **Sao lưu** thành `brand.v1.0.json`, `brand-sheet.v1.0.png` trước khi sửa.

## 1. Màu chính → theo bảng mới (giữ đúng mã)
`blue #0046FF` · `sky #00B4FF` · `violet #7A2BFF` · `spark #FFA800` (điểm nhấn duy nhất) · `navy #1F2B5B` · `slate #64748B` · `light #E2E8F0` · `paper #F8FAFC` · `ink` = nền tối (chọn từ navy/blue cho hợp gradient). Gradient chính `#0046FF → #7A2BFF`.
**Đặt tên màu theo SoKinL** ("SoKinL Blue", "Innovative Blue", "Inspire Purple", "Action Orange"…). **Không** dùng tên thương hiệu khác (bảng gốc ghi "Shinhan Blue" → đổi thành "SoKinL Blue").
Tagline phụ từ bảng: "Sáng tạo không giới hạn" và "Better Ideas. A Brighter Tomorrow." — thêm vào `brand.json`.
Các logo PNG hiện có giữ nguyên (cùng logo). Theme `claude`/`deepseek` giữ nguyên.

## 2. `palettes2026` — 5 bảng màu cảnh
Mỗi tông: `base` (đúng mã trên ảnh), `card` (thẻ cùng tông, đậm/nhạt hơn ~1 bậc như ảnh mẫu), `text` (chữ tối cùng tông hoặc trắng — tương phản ≥ 4.5:1 trên base), `tag` (viên thuốc nhãn), `mood` (1 dòng: hợp nội dung gì).
Mã: jade `#AEB8A0`, cool_blue `#D7EFFF`, persimmon `#FF5C34`, wasabi `#E9F056`, plum_noir `#351E28`.
Gợi ý mood: cool_blue = công nghệ/AI sạch sẽ; persimmon = khuyến mãi/CTA mạnh; wasabi = mẹo nhanh/năng lượng; jade = tài chính cá nhân/bình tĩnh; plum_noir = cao cấp/kể chuyện.

## 3. `layouts.editorial_card` — bố cục kiểu thẻ tạp chí (học từ ảnh Pinterest)
Mô tả bằng số cho khung 1080×1920: nền 1 màu (base) phủ kín; tiêu đề cực đậm (Be Vietnam Pro 800, chữ nghiêng nhẹ được), to, căn trái, lề ≥ 64 px; ảnh/khung video bo góc lớn (≈ 6% cạnh ngắn); 2–3 nhãn viên thuốc (`tag`) nổi cạnh ảnh có số liệu ngắn; thẻ thông tin bo góc cùng tông với dòng mã nhỏ ở đáy; nhiều khoảng trống; MỘT tông cho cả cảnh. Ghi rõ: dùng cho thẻ giá/thẻ số liệu/thẻ mở đầu.

## 4. `brand-sheet.png` v1.1 (≥ 1600 px) + `BRAND.md`
Dựng lại bảng xem: phần màu theo bảng mới (tên SoKinL), thêm mục **"Tông màu 2026"** (5 ô + mẫu thẻ editorial nhỏ cho từng tông, chữ tiếng Việt), thêm mẫu **editorial_card** 9:16 thu nhỏ (1 ví dụ: "Claude Pro · 20 USD/tháng" trên tông cool_blue). BRAND.md cập nhật v1.1 + nhật ký thay đổi.

## 5. Tự soi
Mở `brand-sheet.png` (đường dẫn tuyệt đối), so với `ref/sokinl-brand-board-v2.webp`: màu khớp chưa, chữ tiếng Việt đúng dấu, thẻ editorial có giống tinh thần ảnh Pinterest không (đậm, thoáng, 1 tông). Sửa tối đa 2 vòng. Ghi `.agents/runs/brand-sokinl-v11/RESULT.md`.

## Luật
Không xoá file ref, không sửa logo PNG, chỉ ghi trong `brand/sokinl/`. **Không động vào** `work/2026-11-14-f0-footage/**` (task f0-v4b có thể đang chạy).
