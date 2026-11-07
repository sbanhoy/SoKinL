# Kế hoạch thi công: đóng nốt 3 lỗ hổng v12

> **Cho agent thi công:** dùng skill `executing-plans`, tick `- [x]` khi xong. Không mở rộng phạm vi.

**Mục tiêu:** đổi Style trong FrameJam là đổi màu thật trên 41/41 kit; tool CSS chạy lại không sinh thêm `var()`.

**Kiến trúc:** một công cụ duy nhất (`kit-css-vars.mjs`) lo cả 3 việc: sửa idempotent, map biến riêng của kit, thêm token `--surface`. Bridge sinh thêm 3 token nền. Không đụng project đã render.

**Spec:** `docs/superpowers/specs/2026-11-07-v12-fix-kit-css-vars-design.md`

## Ràng buộc chung

- Fallback luôn là màu gốc; chưa chọn Style thì video không đổi màu.
- Chạy lại lần 2 phải ra `0 file cần đổi`.
- Chỉ sửa giá trị khai báo: không đụng selector, `#id`, `url(#grad)`, comment.
- Không xoá/đổi màu bão hoà (amber/gold/lime).

## Cấu trúc tệp

| Tệp | Trách nhiệm |
|---|---|
| `sokinl-ai/app/tools/kit-css-vars.mjs` | trái tim: guard idempotent, bảng alias 10 kit, luật `--surface` |
| `sokinl-ai/app/tools/framejam-bridge.mjs` | sinh `--surface/--surface-2/--card` trong `framejam-style.css` |
| `kits/kit-*/**.css` | chỉ nhận thay đổi do tool ghi |
| `sokinl-ai/docs/KIT-CSS-VARS-REPORT.json` | bằng chứng nghiệm thu, gốc phải là `/kits` |

## Task 1: Guard idempotent

- [x] **1.1** Sửa `insideVarFallback`: hiện tại nó soi chuỗi **trước** dấu `(`, trong khi tên biến và dấu phẩy nằm **sau** `(` → không bao giờ khớp, nên hex trong fallback bị bọc lần 2. Đổi sang soi `s.slice(i + 1, offset)` khớp `/^\s*--[\w-]+\s*,/`.
- [x] **1.2** Nghiệm thu: `cp kits/chom-chom-long-khanh-45k-kg/theme.css /tmp/t.css`, chạy tool `--write --path /tmp/t.css` hai lần, `diff` lần 2 phải rỗng.

## Task 2: Bảng alias 10 kit

- [x] **2.1** Thêm `KIT_ALIASES` trong tool (mỗi kit 2-4 biến, theo bảng dưới) + hàm `applyKitAliases(css, aliases)` đổi `--x: #hex` → `--x: var(--<đích>, #hex)`, bỏ qua nếu giá trị đã là `var(`.
- [x] **2.2** Gọi `applyKitAliases` sau `transformCss` trong `main()`, dùng đường dẫn tệp để chọn bảng.
- [x] **2.3** Nghiệm thu: `--write --path ../kits` rồi `grep` đủ 10 kit có `var(--paper|--ink|--accent|--surface`.

Bảng alias (chốt từ dữ liệu dùng thật, không đoán):

```
kit-woodcut-film    wc-paper→paper  wc-ink→ink
kit-documentary     doc-bg→paper    doc-ink→ink  doc-cream→ink
kit-news-reel       nr-bg→paper     nr-fg→ink    nr-accent→accent
kit-math-formula    mf-bg→paper     mf-ink→ink   mf-accent→accent
kit-science-paper   mf-bg→paper     mf-ink→ink   mf-accent→accent
kit-paper-collage   pc-paper→paper  pc-ink→ink   pc-stamp→accent
kit-cinematic-explain ce-bg→paper   ce-fg→ink    ce-accent→accent
kit-animated-lecture lec-paper→paper lec-ink→ink lec-accent→accent  lec-board→surface
kit-stickman-meme   sm-paper→paper  sm-ink→ink   sm-accent→accent
kit-niche-explainer ne-bg→paper     ne-ink→ink   ne-accent→accent  ne-card→surface
```

## Task 3: Token `--surface`

- [x] **3.1** Trong `transformCss`, khi prop là `background`/`background-color`: đổi đúng `#fff`/`#ffffff`/`white` → `var(--surface, #fff)`, có guard fallback + idempotent.
- [x] **3.2** `framejam-bridge.mjs` sinh thêm `--surface`, `--surface-2`, `--card` (92% / 84% paper + phần còn lại ink) trong block `:root`.
- [x] **3.3** Nghiệm thu: dry-run in diff 3 tệp mẫu, xem không có `background: var(--surface…)` trên overlay toàn màn hình.

## Task 4: Sinh lại bằng chứng + giao

- [x] **4.1** Chạy `--report --path ../kits` lần 2, phải ra `0/N file cần đổi`.
- [x] **4.2** Kiểm `docs/KIT-CSS-VARS-REPORT.json`: `root` = `.../Content Creater/kits`, `totals.files` ≈ 297.
- [x] **4.3** `git diff --stat` chỉ có CSS kit + 2 tệp tool; `node --check` 2 tệp pass.
- [x] **4.4** Commit + `git push origin HEAD:main`.

## Ghi chú thi công (2026-11-07 10:2x)

- Ghi thật: 85 tệp · 182 nền trắng→surface · 31 alias kit. Chạy lại lần 2: **0/297 tệp** → idempotent.
- `docs/KIT-CSS-VARS-REPORT.json` giờ có `root = .../Content Creater/kits`, `files: 297`, 0 lỗi.
- Ngoại lệ có chủ ý: `#fff` trong `color-mix(..., white)` (điểm trộn gradient) **không** đổi sang surface.

## Tự soát

- Phủ spec: A→Task 1, B→Task 2, C→Task 3, D→Task 4.4. Đủ.
- Rủi ro lớn nhất: alias sai chiều (ink→paper) làm video ngược sáng. Giảm thiểu: bảng chốt theo `used-in` thật, sau khi ghi soi diff 5 tệp.
