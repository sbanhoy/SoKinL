# Báo cáo: Đăng ký kit #6 product-promo vào Studio SoKinL AI

**Thời gian:** 2026-10-23 14:22 (+07)  
**Người thực hiện:** Gemini Worker (headless)  
**Người duyệt:** luongthanhvanlong (Task risk=high approved)

---

## 1. Thông tin Backup

- **Backup archive:** `agentvid-kits-2026-10/backup/sokinl-ai-code-pre6kit-20261023-1405.tgz`
- **Dung lượng:** ~75 KB
- **Nội dung sao lưu:** `sokinl-ai/app/`, `sokinl-ai/web/`, `sokinl-ai/package.json` trước khi sửa bất kỳ dòng code nào.

---

## 2. Bề mặt tích hợp & Các file đã sửa

Kit #6 **`product-promo`** (`agentvid-motion-product-promo-9x16`) là kit dạng **music-only** (không voice, không captions SRT) nhưng cấu trúc project dùng `scripts/` + `data/product.json` như các motion kit. Các file đã sửa:

1. **`sokinl-ai/app/kits.mjs`**:
   - Thêm entry `"product-promo"`: id `product-promo`, name `Product promo`, subtitle `Video quảng cáo 15–25s cho 1–6 sản phẩm của một shop (không voice, chỉ nhạc)`, `skillName: "agentvid-motion-product-promo-9x16"`, `kind: "promo"`, `styleDefault: "night-block"`, 5 styles (`night-block`, `pastel-band`, `soft-luxe`, `pop-sticker`, `editorial-mono`), `voiceDefault: null`, `voices: []`, `inputs: ["URL sản phẩm / ảnh + giá của 1 shop"]`, `outputLength: "15–25 s"`.
   - Pipeline steps: `review-product` (`node scripts/review-product.mjs`), `build` (`node scripts/build-promo.mjs`), `qa` (`node scripts/qa-promo-video.mjs`), `gateA` (`python3 scripts/review-motion-script.py --project .`), `gateB` (`custom: "gateB"`), `render` (`node scripts/render-and-verify.mjs --social --require-review`), `deliver` (`custom: "deliver"`).
   - Cập nhật comment đầu file 5→6 kit.

2. **`sokinl-ai/app/router.mjs`**:
   - Thêm `PROMO_STRONG` / `PROMO_WEAK`, quy tắc tính điểm `promoScore`, `decideStyle` cho 5 looks.
   - Thêm `runtime` (15–25 s, default 20 s), `localised` label `🛍️ Product promo`, `reasons`, `missing`, `nextActions`, `ask`.
   - Thêm mô tả nhạc nền (nhạc điện tử 120 BPM bundled/tự soạn, music-only, 0 voice).
   - Cập nhật comment đầu file 5→6 kit.

3. **`sokinl-ai/app/projects.mjs`**:
   - `detectKit`: nhận diện kit qua `theme.skill_name` hoặc sự hiện diện của `data/product.json` / `data/product.example.json`.
   - `gateState`: input tracking cho promo (`data/product.json`, `data/timeline.json`, `data/profile.json`, `index.html`).
   - `projectSummary`: đọc title từ `product.json`, đặt `voice = "không voice"`, nhận diện trạng thái draft/timeline theo `timeline.duration`/`timeline.scenes`.
   - `projectDetail`: ánh xạ scene cards/slam/finale cho `product-promo`; đặt `captionCount = 0`.
   - `resolveProjectFile`: cho phép truy cập `data/product.json` và `data/product-review.html`.

4. **`sokinl-ai/app/server.mjs`**:
   - `ensureProjectBasics`: bỏ qua motion audio plumbing cho `product-promo` (kit đã có sẵn nhạc trong template/library).
   - `SAMPLE_DRAFT_KITS` + `applySampleDraft`: hỗ trợ tạo bản nháp mẫu từ `data/product.example.json`.
   - `runner.registerCustom("gateB")` & `aiReview`: cập nhật thuật toán lấy thời điểm frame snapshot tương thích cả `timeline.scenes` dạng dict lẫn list của `product-promo`.
   - `deliver`: bỏ qua bước sinh `captions.srt` cho kit music-only (`product-promo` và `explainer`).
   - Cập nhật mô tả target file hướng dẫn khi tạo project.

5. **`sokinl-ai/web/index.html`**:
   - Thêm radio button chọn kit `product-promo` trong Section 01.

6. **`sokinl-ai/web/app.js`**:
   - Thêm `product-promo` vào `KIT_BADGE` (`PROMO`) và `KIT_BADGE_LONG` (`PRODUCT PROMO`).
   - Bật nút "Tạo bản nháp mẫu" (`sampleBtn`) cho `product-promo`.
   - Ẩn tab `edit` cho `product-promo` (sửa `data/product.json` trực tiếp).
   - Cập nhật nhãn step `deliver` và panel ghi chú đầu vào (`inputs`).

7. **`sokinl-ai/web/simple.js`**:
   - Thêm 5 styles vào `KIT_STYLES["product-promo"]`.
   - Thêm gợi ý mẫu vào `KIT_PLACEHOLDER` và nhãn vào `KIT_LABEL`.
   - Bổ sung `isPromo` vào `lede` và `kitRules`.

8. **`sokinl-ai/web/style.css`**:
   - Thêm CSS class `.badge.product-promo` màu hồng thương hiệu.

---

## 3. Kết quả Kiểm thử Local (Port 4399)

- Khởi chạy test server: `PORT=4399 node sokinl-ai/app/server.mjs`
- API `/api/kits` trả về đúng 6 kit: `['farm', 'tech', 'comic', 'option-compare', 'explainer', 'product-promo']`.
- GET `/`: HTTP 200.
- Tạo project thử nghiệm qua API `POST /api/projects`:
  - Slug: `studio-test-product-promo`, Style: `night-block`.
  - Kết quả: Scaffold thành công, tồn tại đầy đủ `index.html`, `data/product.example.json`, `scripts/`.
- Staging test scaffold: thành công.
- Dọn dẹp: Đã xoá toàn bộ project test và tắt test server.

---

## 4. Kết quả Kiểm thử Live (Port 4317 & Public)

- Tiến trình live mới: Node.js PID trên port 4317 (đã lưu vào `/tmp/sokinl-main.pid`).
- API nội bộ:
  `curl -s -H "Cookie: sokinl=..." http://127.0.0.1:4317/api/kits`
  -> `['farm', 'tech', 'comic', 'option-compare', 'explainer', 'product-promo']` (đủ 6 kit, 5 kit cũ nguyên vẹn).
- Public tunnel endpoint (`https://editor.kimminso.com/`):
  - Root: HTTP 302 (chuyển hướng bảo mật sang `/login` do có passcode).
  - Login: HTTP 200 (giao diện đăng nhập hoạt động bình thường).
- Không ảnh hưởng đến flow server 4318, cloudflared tunnel hay `.access-token`.

---

## 5. Quy trình Rollback (Khôi phục khẩn cấp)

Trong trường hợp cần rollback về phiên bản trước khi tích hợp kit #6:

1. **Dừng server đang chạy:**
   ```bash
   kill "$(cat /tmp/sokinl-main.pid)"
   ```
2. **Khôi phục mã nguồn từ bản backup:**
   ```bash
   tar xzf agentvid-kits-2026-10/backup/sokinl-ai-code-pre6kit-20261023-1405.tgz
   ```
3. **Khởi động lại server live:**
   ```bash
   TOKEN="$(cat sokinl-ai/.access-token)"
   SOKINL_ACCESS_TOKEN="$TOKEN" PORT=4317 nohup node sokinl-ai/app/server.mjs > /tmp/sokinl-main.log 2>&1 &
   echo $! > /tmp/sokinl-main.pid
   ```
4. **Kiểm tra sau rollback:**
   - `kill -0 "$(cat /tmp/sokinl-main.pid)"`
   - `curl -s -H "Cookie: sokinl=$(cat sokinl-ai/.access-token)" http://127.0.0.1:4317/api/kits` -> Trả về 5 kit cũ.
   - `curl -s -o /dev/null -w '%{http_code}' https://editor.kimminso.com/` -> 302/200.

---

## 6. Rủi ro còn lại & Khuyến nghị

1. **Tài nguyên ảnh sản phẩm:** Kit `product-promo` cần ảnh chụp sản phẩm rõ nét của shop. Packshot tự tách nền cục bộ không cần API key; tuy nhiên nếu ảnh chụp mờ hoặc quá nhiều chi tiết nền phức tạp, cần kiểm tra lại qua contact sheet của `extract-products.mjs` hoặc `review-product.mjs`.
2. **HyperFrames cache:** Cần đảm bảo Chromium cache trong `~/.cache/hyperframes` không bị xoá để Gate B chụp snapshot mượt mà.
3. **Kế tiếp:** Người dùng có thể tạo video quảng cáo sản phẩm mới trực tiếp trên giao diện web Studio tại `https://editor.kimminso.com/` bằng cách chọn kit **Product promo**.
