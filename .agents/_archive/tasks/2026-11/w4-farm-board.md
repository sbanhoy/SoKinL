# Task: farmStoryboard — bỏ nhãn chung chung, thẻ mang dữ kiện người bán, cảnh giá ở cuối

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Sửa khâu viết trước" — hợp đồng dữ liệu video bán hàng, 24/11/2026)
approved_at=2026-11-24T07:00+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=.agents/runs/w4-farm-board/**
qc=node tools/studio-ci/checks/check-sell-facts.mjs --only=board,regress
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. `simple-draft.mjs` dài 2100 dòng: chỉ đọc hàm `farmStoryboard` (`grep -n "export function farmStoryboard" sokinl-ai/app/tools/simple-draft.mjs`, đọc ~110 dòng từ đó). Nghĩ ngắn. Chỉ sửa hàm này (+ 1 hàm phụ không export ngay trên nó nếu cần).

## Bối cảnh
Ca thật 15/11 (mật ong): thẻ ra "Chất lượng / Đặc tính", "Cách dùng / Gọn và dễ", "Chi tiết"; cảnh giá ở vị trí 5, cảnh 6 lặp lại giá; nhãn trên "MẬT ONG RỪNG TÂY" (cắt cứng 4 từ); dữ liệu trống thì hiện "Chuẩn hàng nguyên chất", "Nông sản chọn lọc", "Nguyên liệu tươi sạch", "Bảo quản dễ dàng" — đều là khẳng định không có nguồn. Duyệt nội dung chặn đúng.

## Việc phải làm (viết lại thân `farmStoryboard`, giữ nguyên các hằng/hàm phụ đang dùng: `typeAt`, `ostAt`, `pickMedia`, `tipsCard`, `priceNumber`, `compactPrice`, `priceFits`, `priceStamp`, `hasClip`)
1. Thêm tham số thứ 11 `factsByScene = null` (mảng theo chỉ số cảnh, mỗi phần tử là mảng chuỗi). Gọi kiểu cũ 10 tham số vẫn chạy.
2. `name = String(shortTitle || "").trim()`; `fallback = name || "Sản phẩm"`. Mọi chữ dự phòng dùng `fallback` (hoặc chữ cụ thể dưới đây) — BỎ "Chuẩn hàng nguyên chất", "Nông sản chọn lọc", "Nguyên liệu tươi sạch", "Bảo quản dễ dàng", "Hôm nay", "Thông tin thêm".
3. Nhãn trên (cảnh label): chữ hoa của `name`; nếu dài > 26 ký tự thì lấy nhiều từ đầu nhất sao cho ≤ 26 ký tự (cắt đúng ranh giới từ). Rỗng → "SẢN PHẨM".
4. Thứ tự cảnh (n = ids.length):
   - i = 0: hook như cũ (lines/banner = `ostAt(0, fallback)`).
   - i = 1: label như cũ (`title: ostAt(1, fallback)`, `top` theo mục 3, `bottom: ""`).
   - i = n−1 (cuối, khi n ≥ 3): có `price` → cảnh `offer` như khối offer cũ (giữ nguyên cách tính price/unit/per/stamp/cta). Không có `price` → `{ id, type: typeAt(i,"tips"), title: ostAt(i, "Nhắn tin đặt hàng"), card: tipsCard("", hint || ostAt(i, "Nhắn tin đặt hàng")) }`.
   - 2 ≤ i ≤ n−2: nếu i === 2 và có media → cảnh photo như cũ (tag = `ostAt(2, fallback)`). Ngược lại cảnh tips:
     `items = (factsByScene?.[i] || []).map(clip40)` với `clip40` = cắt chuỗi ≤ 40 ký tự đúng ranh giới từ (không thêm "…"); rỗng thì `items = [ostAt(i, fallback)]`.
     `{ id, type: typeAt(i, "tips"), title: ostAt(i, fallback), card: { label: "", items: items.map((text) => ({ text })) } }`.
   - KHÔNG còn vòng `while` thêm cảnh "Chi tiết"; KHÔNG còn tiêu đề/nhãn "Chất lượng", "Đặc tính", "Giá bán", "Ưu đãi", "Cách dùng", "Gọn và dễ", "Liên hệ", "Chi tiết".
5. Trả `{ scenes }` đúng n cảnh, đúng thứ tự `ids`.

## Cấm
Chỉ ghi trong `write_scope`, chỉ trong hàm `farmStoryboard`. Không sửa nơi gọi (task khác làm), không sửa bộ kiểm. Không restart, không render.

## Acceptance
- [ ] qc pass (nhóm board + 5 file test cũ). RESULT.md ≤ 3 dòng.
