# SoKinL Studio — nguồn nhận diện duy nhất

Mọi logo/video/web của studio lấy từ thư mục này. Đổi logo = thay ảnh gốc + chạy 2 lệnh, không sửa tay kit nào.

## Quy trình đổi logo (3 lệnh)

```bash
# 1. thay ảnh gốc (PNG nền trắng, tỉ lệ ~3:2)
cp /path/logo-moi.png assets/source/logo-sokinl-studio.png

# 2. sinh lại toàn bộ biến thể (wordmark, inverse, mark, watermark, icon PWA, og)
bash make-logo-assets.sh

# 3. đẩy vào mọi kit (không render video) + cập nhật hash cache cho web
bash brand-sync.sh
node stamp-asset-hashes.mjs
```

Video **đã render không đổi**. Video tạo mới sau bước 3 mới lấy logo mới.

## File

| File | Kích thước | Dùng cho |
|---|---|---|
| `assets/source/logo-sokinl-studio.png` | 1536×1024, nền trắng | ảnh gốc, mọi thứ sinh từ đây |
| `assets/logo-wordmark.png` | 649×96, trong suốt | header web (3 trang), bản màu gốc |
| `assets/logo-wordmark-inverse.png` | 649×96 | bản chữ trắng cho nền tối |
| `assets/logo-light-bg.png` | 1200×307 | kit nền sáng (`logoOnLight`) |
| `assets/logo-dark-bg.png` | 1200×307 | kit nền tối (`logo`) |
| `assets/logo-mark.png` | 449×384 | mark cạnh wordmark, avatar, thẻ logo |
| `assets/watermark.png` | 192×192 | watermark (big-canvas) |
| `assets/og-image.png` | 1200×630 | ảnh chia sẻ link |
| `sokinl-ai/web/icon-192/512/maskable-512/apple-touch-180/favicon.png` | | icon PWA + favicon |

Giữ đúng tên + kích thước cũ của kit (`logo-light-bg`, `logo-dark-bg`, `logo-mark`, `watermark`) là cố ý: scene trong kit đặt sẵn width/height, đổi tỉ lệ là lệch layout video.

## Script

| Lệnh | Việc |
|---|---|
| `bash make-logo-assets.sh` | sinh lại mọi PNG từ ảnh gốc (README này + `make_logo_assets.py`) |
| `bash brand-sync.sh --check` | xem kit nào sẽ đổi, không ghi |
| `bash brand-sync.sh` | ghi thật: copy PNG + cập nhật danh tính trong `brand.default.json`, có backup từng file |
| `node stamp-asset-hashes.mjs` | cập nhật `?v=<hash>` trong 3 trang web + manifest |

`apply-to-kits.sh` (bản cũ, chỉ áp 5 kit) giữ lại để tra lịch sử, không dùng nữa.

## Danh tính brand

`name`/`signature` = `SoKinL Studio` · `tagline` = `Create · Automate · Inspire` · `hudLabel` = `SOKINL STUDIO` · `url` = `studio.kimminso.com`.

Brand-sync chỉ đổi danh tính của kit **đang mang tên SoKinL**. Kit có brand riêng thì giữ nguyên tên, chỉ thay file logo:

- `agentvid-food-recipe-9x16` (Bếp 30 Giây)
- `agentvid-kids-story-9x16` (Vườn Cổ Tích)
- `agentvid-motion-profile-intro-16x9` (Profile)

Kit chưa có chỗ đặt logo (không tự tạo, chỉ báo): house-review, map, app-teardown, kinetic-type, saas-demo, property, unboxing.

**Màu từng kit không bị đổi.** `colors` trong `brand.default.json` giữ nguyên, đúng luật white-label: logo đổi, look của kit không đổi.

## Backup / hoàn tác

Mỗi lần chạy `brand-sync.sh` sinh một thư mục `../agentvid-kits-2026-10/backup/brand-sync-<timestamp>/` chứa bản gốc của đúng những file bị sửa (kể cả PNG cũ). Muốn hoàn tác: copy ngược lại theo đường dẫn kit.

## Giới hạn đã biết

- Ảnh gốc là raster: header retina vẫn nét (asset 649×96 cho khung 26px), nhưng nếu có SVG gốc thì thay được và còn nét hơn ở mọi cỡ.
- Logo mark có lỗ tam giác trắng (play) nên đặt trên nền trắng sẽ thấy tam giác trắng, đó là thiết kế gốc.
- `favicon.ico` được phục vụ dạng `application/octet-stream` vì MIME map của server chưa có `.ico`; favicon chính là `favicon.png` (khai báo trong `<link rel="icon">`).
