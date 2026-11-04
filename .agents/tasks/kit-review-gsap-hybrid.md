# Task: house-review — thêm tầng GSAP lai (hybrid), GIỮ NGUYÊN block bản đồ

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T17:40+07:00
write_scope=tools/house-review/template.html
write_scope=tools/house-review/build.mjs
write_scope=tools/house-review/README.md
write_scope=tools/house-review/vendor/**
qc=node tools/gsap-gate/check.mjs --path tools/house-review --strict
qc=test -f tools/house-review/vendor/gsap.min.js
qc=test -f tools/house-review/vendor/SplitText.min.js
qc=grep -q "gsap.registerPlugin" tools/house-review/template.html
qc=grep -q "__timelines" tools/house-review/template.html
qc=grep -q "paused: true" tools/house-review/template.html
qc=grep -q "immediateRender: false" tools/house-review/template.html
-->

## Mục tiêu

Chuyển **tầng chữ + entrance của 6 cảnh** trong `tools/house-review/template.html` sang **một timeline GSAP
`paused`**, nhưng **giữ nguyên 100%** block bản đồ (projection + camera) đang chạy tốt.

Kết quả cuối: `renderAt(t)` chỉ còn `tl.time(t)` cho phần chữ, cộng block bản đồ imperative như cũ.
Gate `tools/gsap-gate` = 0 error, 0 warn.

## Bối cảnh (đọc kỹ, đừng làm lại từ đầu)

`tools/house-review/template.html` (573 dòng) hiện **KHÔNG có một dòng GSAP nào**. Nó là engine imperative:
`window.renderAt(t)` tính `prog()/easeOut()/rise()` rồi ghi `style.opacity` + `style.transform` mỗi frame.
Đây là bản đã render ra video 36s QC-pass — **đừng viết lại từ đầu**.

Nguyên tắc duy nhất: **thay phần "cơ bắp" (tính thời gian, easing, stagger) bằng GSAP; giữ phần "hình học" (bản đồ) bằng tay.**

## Việc phải làm

### 1. `build.mjs` — nạp vendor vào trang

- `page.html` được nạp bằng `file://` → **không dùng CDN**, phải dùng file local.
- Đã có sẵn (đừng tải lại): `tools/house-review/vendor/gsap.min.js`, `tools/house-review/vendor/SplitText.min.js` (GSAP 3.14.2).
- Trong `build.mjs`, chỗ build `tpl` (quanh dòng 51-59): chèn **trước** `<script src="cfg.js">`:
  ```
  <script src="vendor/gsap.min.js"></script>
  <script src="vendor/SplitText.min.js"></script>
  ```
- Và link/symlink thư mục `vendor` vào `WORK` giống cách `link()` đang làm cho các asset khác.

### 2. `template.html` — dựng timeline

a) Đầu khối JS, guard an toàn:
```js
if (window.gsap) gsap.registerPlugin(SplitText);
```
Nếu `window.gsap` không có (ví dụ render cũ chưa có vendor) thì **engine vẫn phải chạy được như hiện tại** — xem mục (g).

b) Sau khi có đủ element refs (quanh dòng 291-295, chỗ `const S1 = $("#s1") …`), dựng:
```js
const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out", duration: 0.5 } });
window.__timelines = Object.assign(window.__timelines || {}, { main: tl });
tl.addLabel("hook", T.hook[0]);
tl.addLabel("map", T.map[0]);
// … đủ 6 nhãn theo đúng tên khoá trong T (hook/stats/map/…), lấy mốc từ T, KHÔNG hardcode số
```

c) Mỗi cảnh: **thêm** một sub-timeline vào `tl` tại nhãn của cảnh đó, dùng **position parameter**
(`"hook+=0.10"`), không dùng `delay:`.

Chuyển các lời gọi cũ sang tween tương đương, cùng node, cùng khoảng cách, cùng thứ tự:
```js
// CŨ:  rise(S1.querySelector(".kicker"), prog(L, 0.10, 0.5), 16);
// MỚI: tl.fromTo(S1.querySelector(".kicker"), { autoAlpha: 0, y: 16 },
//                { autoAlpha: 1, y: 0, duration: 0.5, immediateRender: false }, "hook+=0.10");
```
Áp cho: hook (kicker/title/sub/pill/foot), stats (h-title/h-rule/rows/foot), và các cảnh còn lại
(tiện ích chips, giá rows, outro). **Danh sách node lấy đúng theo code hiện tại**, đừng tự thêm bớt.

d) `.rule` đang ghi `style.width` mỗi frame (vi phạm `G-COMP-02`). Đổi sang **`scaleX`**:
- CSS: thêm `transform-origin: left center` cho `.rule` / `.h-rule`.
- Tween: `tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.55, immediateRender: false }, "hook+=0.55")`.
- Bỏ đoạn `r.style.width = …` trong `renderAt`.

e) Số đếm (`s2Rows` `.val`, `.bignum` nếu có) — nếu hiện là ghi text mỗi frame thì đổi sang object đếm + `onUpdate`
như contract (`const c = {v:0}; tl.to(c, {v:45, duration:1.2, onUpdate:()=>{…}})`, `snap` nếu cần số nguyên).
Không dùng `setInterval`.

f) `renderAt` viết lại **mỏng**:
```js
window.renderAt = async function (t) {
  if (tl) tl.time(t, false);      // GSAP lo phần chữ
  /* … giữ nguyên: S1.style.opacity = sceneAlpha(...) cho từng cảnh … */
  /* … giữ NGUYÊN block bản đồ: from dòng "S3 bản đồ" tới hết block … */
  await mapFrame();               // giữ nguyên như cũ
};
```
- **Giữ** `sceneAlpha()` và việc set `Sx.style.opacity` mỗi frame cho từng cảnh (nó nhân với opacity con, không xung đột).
  Đây là bug-fix chống "1 frame trống" — **không được xoá**.
- **Giữ NGUYÊN** toàn bộ block bản đồ (MapLibre, `glowPaths`, camera EMA `window.__cam`, nhãn). Không sửa một dòng nào trong đó.

g) **Fallback bắt buộc**: nếu `window.gsap` undefined → `tl = null` và `renderAt` phải chạy như bản cũ
(giữ hàm `rise()` + nhánh `else` gọi `rise` y như hiện tại). Không được để trang trắng khi thiếu vendor.

### 3. Dọn helper

- Được phép thay `clamp01` → `gsap.utils.clamp(0,1,v)` **chỉ ở chỗ mới**. **Đừng** đổi `clamp01/easeOut/prog`
  toàn cục — block bản đồ đang dùng chúng, đổi là lệch frame.
- Xoá `easeOutExpo` **chỉ khi** không còn chỗ nào dùng.

## Acceptance (đo được)

- [ ] `node tools/gsap-gate/check.mjs --path tools/house-review --strict` → exit 0, **0 error 0 warn**
- [ ] Có `gsap.registerPlugin`, `window.__timelines`, `paused: true`, `immediateRender: false`
- [ ] Không còn `Date.now` / `performance.now` / `new Date(` / `Math.random` / `setInterval` trong `template.html`
- [ ] Không còn `style.width` trong hàm animate (đã đổi sang `scaleX`)
- [ ] Block bản đồ: `git diff`-tương đương cho thấy **0 dòng thay đổi** trong khoảng từ comment `S3 bản đồ` tới hết block
- [ ] `node tools/house-review/build.mjs --config out/house-review/sunview-go-dua/project.json --from 300 --to 302 --no-encode` chạy xong, **console không có lỗi JS**, frame sinh ra không trắng
- [ ] Ghi vào `tools/house-review/README.md` một mục "GSAP hybrid (2026-11-01)": timeline ở đâu, vì sao bản đồ vẫn thủ công, cách bật/tắt

## Ràng buộc

- **Chỉ ghi trong `write_scope`.** Không sửa `out/**`, không sửa `project.json`, không sửa kit/studio.
- **Không render full video** (việc đó DSH làm). Chỉ render thử ≤ 8 frame.
- **Không tải CDN** lúc render — vendor local.
- **Không đổi bố cục, màu, font, timing.** Đây là refactor tầng animation, không phải thiết kế lại.
- Không sửa `VIDEO`/`TIMING` trong project.json.

## Gợi ý kỹ thuật

- `SplitText` chỉ dùng cho dòng chữ đang hiện **liền khối** mà muốn chạy từng từ; chữ đã tách theo node thì **không cần**.
  Nếu dùng: `SplitText.create(el,{type:"words", autoSplit:false})` **một lần lúc build**, không phải lúc seek.
- Timeline con theo cảnh giúp seek an toàn; `tl.addLabel` phải khớp `T`.
- Kiểm nhanh seek: `tl.time(0); tl.time(mid); tl.time(end)` không throw.

## Báo cáo cần có

- Tóm tắt thay đổi; file đã ghi
- Output của `node tools/gsap-gate/check.mjs --path tools/house-review --strict`
- Xác nhận block bản đồ không bị sửa (dán hash/đoạn đầu-cuối của block)
- Rủi ro còn lại
