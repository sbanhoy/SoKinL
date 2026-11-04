# SoKinL AI — bộ nhận diện dùng cho 5 kit AgentVid (đã white-label)

Thư mục này là **nguồn nhận diện duy nhất** để render video mang thương hiệu SoKinL AI.

## File

| File | Dùng cho |
|---|---|
| `assets/logo-dark-bg.png` (1200×307) | wordmark trên nền tối (tech-brief, option-compare, comic) |
| `assets/logo-light-bg.png` (1200×307) | wordmark trên nền sáng (grid-whiteboard, farm light) |
| `assets/logo-mark.png` (449×384) | mark vuông "S" gradient mint — logo cạnh wordmark / avatar |
| `assets/watermark.png` (192×192) | watermark explainer (góc phải dưới, opacity 0.5 do template) |
| `brand.default.json` | brand mặc định: tên `SoKinL AI`, signature, HUD `SOKINL AI`, URL `editor.kimminso.com` |
| `make-assets.sh` | tạo lại toàn bộ PNG (ImageMagick + Be Vietnam Pro 800, OFL) |
| `apply-to-kits.sh` | backup + áp brand vào 5 kit trong `~/.claude/skills` + kiểm tra |

## Quy tắc brand

- **Tên:** `SoKinL AI` (web dùng `SoKinL` + accent `studio`; video dùng `SoKinL AI`).
- **Màu:** mint `#52d6a4` · teal `#264a40` · ink `#e9f1ee` · nền `#080d10` · amber `#ffc21a`.
- Ưu tiên brand theo thứ tự: `project/brand.json` → kit `brand.default.json` → file này.
- Muốn dùng logo chính thức của SoKinL: thay 4 PNG trong `assets/` (giữ đúng tỉ lệ/kích thước), chạy `bash apply-to-kits.sh`.

## Thay đổi khi apply

1. Copy 4 PNG vào `template/assets/brand/` của 4 kit motion + `template/assets/watermark.png` của explainer.
2. Ghi lại `brand.default.json` của 4 kit motion: giữ nguyên `colors` gốc của kit (để không lệch look), chỉ đổi identity + logo.
3. Vá text tĩnh còn sót trong template + example data (wordmark fallback, label mẫu, script mẫu).
4. **Không** sửa: `licenses/`, `LICENSE.txt`, env `AGENTVID_HOME`, `~/.agentvid`, `skill_name` (kỹ thuật).

Chi tiết pháp lý: xem [`NOTICE.md`](NOTICE.md).
