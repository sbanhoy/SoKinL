> **XONG 2026-11-07 10:52** — chat chính (DSH) tự làm xong mục 3–5. Kết quả + bằng chứng + 2 việc còn lại: `HO-20261107-1017-kit-layer-kit-style-6-100-result.md` cùng thư mục.

# HANDOFF HO-20261107-1017-kit-layer-kit-style-6-100 — Phủ nốt 6 kit còn lại để 41/41 kit đổi màu theo FrameJam Style

> **Dành cho agent nhận việc (Gemini app / Argon / chat khác).** Đọc hết file rồi làm. Trả bài bằng `HO-20261107-1017-kit-layer-kit-style-6-100-result.md` cùng thư mục.

## 1. Mục tiêu (1 dòng)

`node tools/kit-style-coverage.mjs` in ra **41/41 kit** đạt "đổi màu khi áp FrameJam Style", không sửa một byte nào trong `~/.claude/skills/**`.

## 2. Trạng thái & checkpoint

- Làn: `kit-layer` (đọc) + `studio` + `tools` (ghi). Đã commit tới `f87bb3a`.
- DSH đã xong **35/41** kit: 34 kit đọc trực tiếp `--paper/--ink/--accent/--surface`, 1 kit qua alias động của bridge (`--fg: var(--ink)`).
- Còn 6 kit, số liệu đo hôm 2026-11-07:

| Kit | Nguồn màu hiện tại | Ghi chú |
|---|---|---|
| `product-promo` | 1 tệp CSS trong `~/.claude/skills/agentvid-motion-product-promo-9x16` | hex cứng, không có biến |
| `footage-bum` | 2 tệp CSS trong `~/.claude/skills/sokinl-kit-footage-bum` | hex cứng |
| `saas-demo` | `theme.json` có hệ style riêng (`ink-press`…) + HTML inline 12 hex | không có CSS |
| `property` | template chỉ có `project.json` + assets | không có CSS |
| `review` | template `project.json`, `map.json`, `sokinl-kit.json` | không có CSS |
| `unboxing` | `sokinl-ai/kits/unboxing/render.mjs` (trong workspace), không có CSS/hex | renderer riêng |

- **Cấm chạm:** `~/.claude/skills/**`, `agentvid-kits-2026-10/**` (làn kit-layer đóng băng), `.agents/**`.
- **Được ghi:** `sokinl-ai/**`, `tools/**`, thư mục project mới sinh trong workspace.

## 3. Việc phải làm (5 bước)

1. **Chốt nguồn màu của bản copy project**, không phải của template: tạo 1 project mỗi kit (hoặc copy template vào `/tmp/<kit>`), liệt kê tệp nào chứa màu (CSS / `theme.json` / `render.mjs` / HTML inline).
2. **Viết `sokinl-ai/app/tools/kit-style-inject.mjs`** — `injectKitStylePalette(projectDir, styleId)`:
   - có CSS → chạy lại logic `kit-css-vars.mjs` (`--write`) trên CSS của **project**, rồi phát alias đúng vai trò (`--fg: var(--ink)`, `--bg: var(--paper)`, `--panel: var(--surface)`).
   - có `theme.json` → thêm entry `framejam-<styleId>` với palette `{paper, ink, accent}` lấy từ `listFramejamCatalog()`, đặt `default` trỏ vào entry đó (giữ entry cũ).
   - có `render.mjs` → chỉ đọc, không sửa; nếu nó không đọc được nguồn nào ở trên thì ghi kit đó vào mục "cần sửa template" của result.
3. **Gọi hàm này ở cuối `applyFramejamStyleToProject()`** (`sokinl-ai/app/tools/framejam-bridge.mjs`), sau khi đã ghi `framejam-style.css`.
4. **Viết `tools/kit-style-coverage.mjs`**: import `KITS`, kiểm từng kit có ít nhất một trong (a) CSS dùng biến FrameJam, (b) `theme.json` có entry `framejam-*`, (c) alias bridge phát ra. In `n/41` + danh sách kit fail; exit 1 nếu < 41.
5. **Test + commit**: `node tools/kit-style-coverage.mjs` → 41/41; `node --check` 2 tệp mới/sửa; commit `feat(studio-v12.3): phu 41/41 kit doi mau theo FrameJam Style`.

## 4. Quyết định đã chốt (không hỏi lại)

- Không sửa template đóng băng; mọi thay đổi nằm ở **bản copy project** hoặc code trong `sokinl-ai/`.
- Palette chỉ lấy 3 màu gốc `paper/ink/accent`; nền card suy ra `--surface` (92% paper + 8% ink) như v12.2.
- Không render song song toàn máy; cần render để kiểm thì giữ `.claims/render` và render tối đa 3 giây/kit.
- Kit nào không có nguồn màu đọc được (ví dụ renderer vẽ màu bằng code) thì **không ép**, ghi rõ vào result kèm đường dẫn dòng cứng.

## 5. Acceptance (đo được)

- [ ] `node tools/kit-style-coverage.mjs` → in `41/41`, exit 0.
- [ ] Với 3 kit đại diện (`product-promo`, `saas-demo`, `unboxing`): áp Style tối → nền trong file màu của project đổi (CSS resolve ra `var(--paper)` = `#14110E`, hoặc `theme.json` có entry `framejam-*`), chứng minh bằng `diff`/`jq` dán vào result.
- [ ] `node --check` 2 tệp JS/MJS sửa đổi → pass.
- [ ] `git diff --stat` không có tệp nào ngoài `sokinl-ai/**`, `tools/**`.
- [ ] Không có lệnh nào ghi vào `~/.claude/skills/**` (dán `history | grep skills` hoặc nói rõ đã kiểm).

## 6. Môi trường đã sẵn sàng

- Studio live: `http://127.0.0.1:4317` (không restart nếu chưa báo anh Long).
- Tool có sẵn: `sokinl-ai/app/tools/kit-css-vars.mjs` (đã idempotent, có alias 10 kit + luật `--surface`), `framejam-bridge.mjs` (`applyFramejamStyleToProject`, `listFramejamCatalog`).
- Catalog: 141 playbook / 157 style.

## 7. Ràng buộc

- Video 9:16 · 1080×1920 · 30fps · tiếng Việt đúng dấu. Không đổi danh mục 41 kit, không đổi API công khai.
- Không cài dependency toàn cục; thiếu gì ghi vào result mục "Cần DSH cài".

## 8. Câu hỏi mở

- Không có. Lưỡng lự thì giữ cái đang chạy được và ghi lựa chọn vào result.
