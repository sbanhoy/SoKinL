# SoKinL Studio — bộ thương hiệu v1.2

Nguồn sự thật: `brand.json` (1.2.1). Bản v1.1 của file này: `BRAND.v1.1.md`. Ảnh xem nhanh: `brand-sheet.png`.
Bảng gốc của anh Long: `ref/sokinl-brand-board-v2.webp`. 5 tông 2026: `ref/pinterest-2026-*.jpg`.
Dùng cho video 9:16 (engine footage + kit HyperFrames) và studio.kimminso.com.

## 1. Tệp

| Tệp | Dùng khi nào |
|---|---|
| `logo-full.png` (2048×798, RGBA) | Mở đầu/kết video trên nền sáng, trang web. |
| `logo-icon.png` (1024×1024, RGBA) | Avatar, PiP, watermark màu trên nền sáng hoặc gradient. |
| `logo-icon-white.png` (1024×1024, RGBA) | Watermark trên footage tối, end-card nền ink. |
| `logo-goc.webp` | Bản gốc, **không sửa**. Mọi bản khác sinh từ đây bằng `tools/build-logo.py`. |
| `brand.v1.0.json`, `brand-sheet.v1.0.png` | Bản lưu v1.0 trước khi lên v1.1. Không sửa, chỉ để đối chiếu/lùi. |

Luật logo: không kéo giãn, không đổi màu, không thêm chữ vào icon. Khoảng trống quanh logo ≥ 0.5× chiều cao chữ S (≈ 130 px trên bản full). Cỡ nhỏ nhất: full 480 px ngang, icon 48 px.

## 2. Màu

| Token | Mã | Tên SoKinL | Dùng cho |
|---|---|---|---|
| `blue` | `#0046FF` | SoKinL Blue | Màu chính: khối nền, chữ nhấn, viền, CTA |
| `sky` | `#00B4FF` | Innovative Blue | Quầng sáng, đầu gradient, đồ hoạ phụ |
| `violet` | `#7A2BFF` | Inspire Purple | Cuối gradient, điểm kết chuyển cảnh |
| `spark` | `#FFA800` | Action Orange | **Điểm nhấn duy nhất**: chữ đang nói, CTA, khoanh |
| `navy` | `#1F2B5B` | Deep Navy | Chữ trên nền sáng, nền tối |
| `slate` | `#64748B` | Slate Gray | Chữ phụ **chỉ khi ≥ 19 px** (4.55:1 trên paper) |
| `light` | `#E2E8F0` | Light Gray | Đường kẻ, nền ô, viền thẻ |
| `ink` | `#0B1638` | Ink Navy | Nền tối chuẩn, khung video (kéo tối từ navy) |
| `ink_deep` | `#060D2B` | Deep Ink | Nền footage tối nhất, chân gradient |
| `paper` | `#F8FAFC` | Background Paper | Nền sáng của trang và thẻ |

Gradient chính 135°: `#0046FF → #7A2BFF`. Bản rộng `#00B4FF → #0046FF → #7A2BFF` chỉ cho banner/hero, không dùng sau phụ đề.

Tương phản đã đo (WCAG): trắng trên blue 6.33:1 · spark trên ink 9.15:1 · trắng trên ink 17.71:1 · navy trên paper 12.91:1 · slate trên paper 4.55:1. **Spark trên blue chỉ 3.27:1**, không đặt cạnh nhau làm chữ nhỏ.

## 3. Tông màu 2026 (mỗi cảnh chọn đúng MỘT tông)

Base lấy đúng mã in trên ảnh Pinterest; `card`/`text`/`tag` do SoKinL chọn, đã đo tương phản.

| Tông | base | card | text | tag | text/base | Hợp nội dung |
|---|---|---|---|---|---|---|
| Jade · Ngọc bích | `#AEB8A0` | `#C9D1BC` | `#1F2A18` | `#DDE3D2` | 7.25:1 | Tài chính cá nhân, tiết kiệm, nội dung bình tĩnh |
| Cool Blue · Xanh băng | `#D7EFFF` | `#EFF9FF` | `#0B2F45` | `#FFFFFF` | 11.73:1 | Công nghệ, AI, công cụ sạch sẽ |
| Persimmon · Hồng cam | `#FF5C34` | `#FF8464` | `#2B0B00` | `#FFE3DA` | 5.94:1 | Khuyến mãi, CTA mạnh, thẻ giá |
| Wasabi · Xanh mù tạt | `#E9F056` | `#F3F8A0` | `#20260A` | `#FBFDD8` | 12.70:1 | Mẹo nhanh, năng lượng, video 15 giây |
| Plum Noir · Mận tối | `#351E28` | `#4C2C3A` | `#F7E9EC` | `#F3E4E8` | 13.03:1 | Cao cấp, kể chuyện, chân dung |

Luật cứng: một tông cho cả cảnh, đổi tông ở ranh giới cảnh bằng pixel wipe, không cross-fade hai nền màu. Chữ dùng đúng `text`/`tag_text` của tông; không đặt trắng trên base sáng (trắng trên cool_blue chỉ 1.19:1). Không trộn 2 tông trong cùng khung.

## 4. Font (v1.2, anh chốt 14/11/2026 cặp 01 + 04 từ font-scout)

- **Bricolage Grotesque 700** (`display`) — `fonts/bricolagegrotesque.ttf` — tiêu đề, thẻ giá, thẻ CTA, tag `editorial_card`.
- **Onest 500** (`body`) — `fonts/onest.ttf` — chữ thường, chú thích; phụ đề dùng 600–700.
- **Phudu 800** (`impact`) — `fonts/phudu.ttf` — chữ to in hoa, chữ sau đầu, tường chữ (thay Anton).
- **Libre Bodoni 600** (`finance_serif`) — `fonts/librebodoni.ttf` — chỉ cho video tài chính/ngân hàng cao cấp, không dùng mặc định.

Cả bốn là font biến thiên, OFL 1.1 (giấy phép `fonts/*-OFL.txt`); đặt độ đậm bằng trục `wght`. **Bỏ Be Vietnam Pro và Anton** vì anh chê trông như AI; file cũ còn trong `fonts/` chỉ để lùi bản. Không dùng font ngoài danh sách này cho tài sản SoKinL.

## 5. Motion (30 fps)

| Token | Giá trị |
|---|---|
| `ease_out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `ease_in` | `cubic-bezier(0.7, 0, 0.84, 0)` |
| Vào / thoát | 14 khung / 8 khung, so le 2 khung mỗi chữ |
| Punch-in tối đa | 1.03 |
| Chữ vào | blur 12→0 px + scale 1.08→1 + y 24→0 |
| Chuyển cảnh | pixel wipe: ô vuông xanh quét chéo 12–16 khung, **không chớp trắng** |

Phụ đề: BVP 800, hiện từng chữ, chữ đang nói tô `spark` + scale 1.06, viền tối ~0.18× cỡ chữ. Dải y 1290–1420 trên khung 1920.

Vùng an toàn 1080×1920: không đặt chữ ở y < 170 (thanh TikTok) và x > 930 khi y > 900 (cột nút). Watermark góc trên-trái cách mép 56 px.

## 6. Layout `editorial_card` (mới ở v1.1)

Bố cục kiểu thẻ tạp chí, học từ ảnh Pinterest 2026. Khung 1080×1920.

- **Nền**: một màu `base` phủ kín 100%, không gradient, không texture. Một tông cho cả cảnh.
- **Tiêu đề**: BVP 800, 96–168 px, căn trái x = 64, tối đa 2 dòng, line-height 0.94, letter-spacing −0.03em. Được nghiêng nhẹ −2° đến −4° cho từ nhấn.
- **Ảnh/video**: rộng 880–952 px, cao 540–700 px, bo góc 6% cạnh ngắn (65 px), phủ kín khung, không viền, không đổ bóng.
- **Nhãn viên thuốc**: 2–3 nhãn, cao 88 px, bo 44, chữ 34–38 px, nền `tag`, chữ `tag_text`, nổi mép ảnh 20–28 px, nội dung ≤ 22 ký tự.
- **Thẻ thông tin**: nền `card`, bo 28, padding 40, cách đáy 64–96 px, chữ `text`; trong thẻ có nhãn nhỏ, số liệu lớn và dòng mã nhỏ ở đáy (≥ 20 px).
- **Khoảng trống**: ≥ 35% diện tích khung.
- **Dùng cho**: thẻ giá, thẻ số liệu, thẻ mở đầu. Không dùng khi cảnh là người nói toàn khung.
- **Không làm**: nền gradient, trộn 2 tông, chữ trắng trên base sáng, quá 3 nhãn, đổ bóng/viền/sticker ngoài motif 4 ô vuông.

Mẫu trong sheet: "Claude Pro · 20 USD/tháng" trên tông `cool_blue` (mục 07).

## 7. Theme hãng (chỉ cho cảnh nói về sản phẩm đó)

| Theme | bg | fg | accent | Nguồn |
|---|---|---|---|---|
| `claude` | `#E3DACC` | `#141413` | `#D97757` | https://claude.com/ — đo 14/11/2026 |
| `deepseek` | `#FFFFFF` | `#0F0F0F` | `#4D6BFE` | https://www.deepseek.com/ (CSS chính thức) |

Tương phản fg/bg: Claude 13.31:1, DeepSeek 19.17:1. Accent chỉ dùng cho chữ ≥ 40 px hoặc đồ hoạ. Phụ đề, PiP, watermark trong cảnh theme **vẫn dùng màu SoKinL**.

## 8. Dựng lại

```bash
.venv-vfx/bin/python brand/sokinl/tools/build-logo.py      # logo-*.png từ logo-goc.webp
.venv-vfx/bin/python brand/sokinl/tools/build-sheet.py    # brand-sheet.html (nhúng font/logo base64)
node brand/sokinl/tools/shot.mjs brand/sokinl/tools/brand-sheet.html brand/sokinl/brand-sheet.png
```

QC: `.venv-vfx/bin/python .../claude-bridge/checks/check-brand.py brand/sokinl` (49 OK, 0 FAIL ngày 14/11/2026).

## 9. Nhật ký thay đổi

**v1.1.0 — 14/11/2026**
- Màu theo bảng thương hiệu v2: blue `#0046FF`, sky `#00B4FF`, violet `#7A2BFF`, spark `#FFA800`, navy `#1F2B5B`, slate `#64748B`, light `#E2E8F0`, paper `#F8FAFC`.
- Thêm `ink` `#0B1638` (kéo tối từ navy) và `ink_deep` `#060D2B` cho footage.
- Đặt tên màu theo SoKinL: SoKinL Blue, Innovative Blue, Inspire Purple, Action Orange, Deep Navy, Slate Gray, Light Gray, Ink Navy, Background Paper.
- Thêm 2 tagline: "Sáng tạo không giới hạn", "Better Ideas. A Brighter Tomorrow.".
- Thêm `palettes2026` (5 tông) kèm card/text/tag/mood và số đo tương phản.
- Thêm `layouts.editorial_card` (bố cục thẻ tạp chí) + mẫu 9:16 trong brand-sheet.
- Gradient chính đổi thành `#0046FF → #7A2BFF` (2 điểm dừng).
- Lưu bản cũ: `brand.v1.0.json`, `brand-sheet.v1.0.png`.

**v1.0.0 — 14/11/2026**: bản đầu (logo PNG, màu đo từ logo, font, motion, theme claude/deepseek, vùng an toàn).

## 10. Việc còn lại

- **Logo vector (SVG)**: cần file gốc từ thiết kế. Bản hiện tại là raster 2048 px, đủ cho 1080p nhưng không in ấn lớn.
- **Component `editorial_card` cho HyperFrames**: mới có đặc tả số + mẫu tĩnh, chưa đóng gói thành kit dùng lại.
- **Watermark động**: chưa đóng gói hiệu ứng logo xuất hiện/ẩn cho engine footage.
- **Kiểm trên footage thật**: chưa thử watermark trắng trên cảnh sáng (có thể cần bản thêm viền tối).
