# Font scout từ open-design — ghi chú

Nguồn khảo sát: `tmp/open-design` (clone `--depth 1` của https://github.com/nexu-io/open-design, Apache-2.0), 152 bộ
trong `design-systems/<slug>/tokens.css`. Chỉ đọc, không chạy code/npm của repo.

## 3 cặp em (DSH) đề xuất nhất

1. **Grotesk Cá Tính** — Bricolage Grotesque 700 + Onest 400.
   Chữ hoa gãy nét có chủ đích, đọc ra "đang xây" chứ không phải "startup đã bão hoà"; Onest giữ dấu tiếng Việt
   rất sạch ở cỡ 16-18px nên dùng được cho caption dài. Hợp video AI/dev, thumbnail 9:16.
2. **Đậm Việt** — Phudu 800 + Chivo 500.
   Phudu do Dương Trần vẽ, nén dọc, dấu đặt đúng chỗ ngay ở 800 nên tiêu đề tiếng Việt không bị chồng dấu,
   lại không na ná font quốc tế nào đang bị dùng nhiều. Chivo làm thân bài chắc, khô, không "mềm AI".
3. **Biên Tập Ấm** — Fraunces 600 + Public Sans 400.
   Serif biên tập có trục WONK, lên hình ở 44-48px rất có gu; Public Sans trung tính, đọc số liệu tốt. Hợp
   explainer tài chính, video đọc chữ, bảng tin thị trường.

## Đã loại và vì sao

- **Vina Sans**: dấu tiếng Việt dồn sát, các chữ Ế/Ệ ở cỡ lớn bị chồng nét, glyph `&` hỏng (render ra ký tự lạ).
  Đã thay bằng Phudu. File để ở `fonts/_unused/`.
- **Space Mono**: `&` méo, chỉ có 1 độ đậm, đọc như font dev mặc định. Thay bằng Sono 700 (trục MONO riêng).
- **Sigmar One**: glyph `&` hỏng, cùng lỗi Vina Sans. **League Spartan / Darker Grotesque / Chivo Mono**: đẹp
  nhưng trùng vai với các cặp đã chọn. Tất cả nằm trong `fonts/_unused/`.
- 49/152 bộ open-design dùng **Inter** làm display, cộng Be Vietnam Pro/Anton/Roboto/Arial/system-ui: loại theo
  yêu cầu task, không đưa vào pairs.json.

## Thay thế font thương mại

Phần lớn font trong open-design là font thương mại của brand (Airbnb Cereal, Haas Groot, SF Pro, Söhne,
Signifier, Canela, Druk Wide, Circular…), không tải hợp pháp được. Cách làm: giữ **ý đồ typography** của bộ
nguồn (serif biên tập, condensed áp phích, grotesk có cá tính, didone tài chính…) rồi chọn font OFL có cá tính
tương đương và đủ dấu tiếng Việt. `source_packages` trong `pairs.json` là bộ đã lấy ý đồ, không phải nơi lấy file.

## Dữ kiện kỹ thuật

- 20 family tải từ repo chính thức `google/fonts` (nhánh `main`, thư mục `ofl/<slug>/`), kèm `OFL.txt` cùng thư mục.
  Tất cả file `.ttf` đều qua kiểm cmap với chuỗi `ẮẰẲẴẶẤẦẨẪẬẾỀỂỄỆỐỒỔỖỘỚỜỞỠỢỨỪỬỮỰĐăâêôơưđịọụỹ` — 0 ký tự thiếu.
- 16/20 family là variable font (một file dùng nhiều weight); Phudu, Chivo, Sono… đặt weight trong `pairs.json`.
- `specimen.png` 1800 px, dựng bằng `specimen.html` + Chrome headless thật (`tools/browse.mjs --full`), không
  qua thư viện ảnh. Mỗi ô có thêm dòng "Dấu" in đủ bộ dấu để soi bằng mắt.
- Tự soi specimen: sửa 3 lỗi thật — `&` của Fraunces bị swash rối (đổi sang ampersand của Public Sans trong ô đó),
  Vina Sans vỡ dấu (thay Phudu), Space Mono `&` méo + quá nhẹ (thay Sono).
- Không sửa `brand/sokinl/brand.json`; chờ anh Long + Claude chốt cặp rồi mới áp.
