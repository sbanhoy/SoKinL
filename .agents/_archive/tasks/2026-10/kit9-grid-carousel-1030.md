# Task: Trang chủ — thẻ 09 big-canvas + lật trang 2/3 + 11 thẻ "Sắp có" (tổng lộ trình 20 kiểu)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=high
approved_by=anh
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T14:07+07:00
write_scope=sokinl-ai/web/**
qc=grep -q 'id:"big-canvas"' sokinl-ai/web/studio-3d-live.html
qc=grep -q 'const COMING' sokinl-ai/web/studio-3d-live.html
qc=node tools/qc-guide-data.mjs sokinl-ai/web/studio-3d-live.html
-->

## Mục tiêu
Trang chủ `/` (file `sokinl-ai/web/studio-3d-live.html`) vẫn là lưới 2×4 (8 thẻ) ở trang 1, nhưng thành **lật trang**: nút `‹ ›` + "Trang x/3" dưới lưới. Trang 2 = thẻ thứ 9 "Bản đồ tư duy lớn" (kit `big-canvas`, poster thật `/thumbs/big-canvas.jpg`) + 7 thẻ "Sắp có"; trang 3 = 4 thẻ "Sắp có" còn lại + 1 thẻ CTA băng ngang. Tổng lộ trình hiển thị **20 kiểu** (9 đã có + 11 sắp có). **Không** đổi bố cục trang 1 (dải thẻ trên → H1+ô nhập → 8 chip → chân trang, vẫn trong 1 màn 900px).

## File được ghi
- `sokinl-ai/web/studio-3d-live.html` (chỉ file này; không sửa server, không sửa `web/index.html`, không sửa `app/**`, không sửa `tools/**`).

## 1. Thêm kiểu thứ 9 vào `TYPES` (append sau entry `profile-intro`, cuối mảng — giữ nguyên 8 entry cũ, không đổi thứ tự)

```js
{ id:"big-canvas", name:"Bản đồ tư duy lớn", cat:"edu", tags:["90–180s","không cần ảnh"], okNoAsset:true,
  sub:"Vẽ tay MỘT bản đồ tư duy nhiều nhánh, camera đi theo nét vẽ", art:"bigcanvas", layout:"canvas", meshName:"INK MAP 3D",
  canDo:"Vẽ MỘT bản đồ tư duy lớn trên giấy ấm bằng bút mực: mỗi nhánh một màu, camera đi theo nét vẽ, giọng đọc dẫn từ nhánh gốc ra từng nhánh.",
  need:"Một chủ đề nhiều nhánh + 3–6 ý cho mỗi nhánh — không cần ảnh.",
  result:"Video 90–180 giây vẽ trọn một bản đồ tư duy về một chủ đề, xem hết là hiểu.",
  forWho:"Người dạy học, người làm nội dung kiến thức, người thuyết trình nội bộ.",
  ideas:["Vì sao lạm phát ảnh hưởng ví tiền của bạn","Não bộ học từ vựng thế nào","Toàn cảnh AI tạo sinh 2026 có những gì"],
  example:"“Vì sao lạm phát ảnh hưởng ví tiền của bạn” → bản đồ 4 nhánh: lãi suất, lương, giá nhà, tiết kiệm." },
```

Thêm `"big-canvas"` vào `const KIT_PHOTO = new Set([...])` (dòng ~1641) để thẻ lấy ảnh thật `/thumbs/big-canvas.jpg`.

## 2. Thêm mảng `COMING` (11 thẻ sắp có) — đặt ngay dưới `TYPES` (sau `const byId = ...` hoặc trước `GUIDE`)

```js
/* Lộ trình 20 kiểu: 9 đã có + 11 sắp có (giả lập "coming soon", không bấm được). */
const COMING = [
  { n:10, name:"Cắt ý podcast",        promise:"Cắt 3–5 đoạn đắt nhất từ podcast dài thành short." },
  { n:11, name:"Mở hộp sản phẩm",      promise:"Mở hộp + thông số + giá, ghép từ ảnh thật của bạn." },
  { n:12, name:"Tin nhanh 60 giây",    promise:"Một tin đáng chú ý mỗi ngày, có dẫn nguồn ở cảnh cuối." },
  { n:13, name:"Kể chuyện thiếu nhi",  promise:"Truyện cổ tích 2–3 phút, giọng kể ấm, hình vẽ tay." },
  { n:14, name:"Món ăn 30 giây",       promise:"Công thức 3 bước, quay nguyên liệu thật của bạn." },
  { n:15, name:"Tóm tắt sách",         promise:"Một cuốn sách trong 90 giây, 3 ý đáng nhớ nhất." },
  { n:16, name:"Điểm đến du lịch",     promise:"Một địa điểm trong 45 giây: ảnh thật + lịch trình." },
  { n:17, name:"Lộ trình học",         promise:"Biến mục tiêu thành lộ trình từng tuần, có mốc kiểm tra." },
  { n:18, name:"Ra mắt sản phẩm",      promise:"Teaser 15 giây cho sản phẩm mới, nhịp nhanh, có giá." },
  { n:19, name:"Tuyển dụng",           promise:"Một vị trí tuyển dụng trong 40 giây: việc, lương, cách nộp." },
  { n:20, name:"Gỡ hiểu lầm",          promise:"Bẻ một tin sai phổ biến bằng bằng chứng, có dẫn nguồn." },
];
```

## 3. Thêm `GUIDE["big-canvas"]` (đúng 1 entry, 4 bước) — chèn cạnh các entry khác trong `const GUIDE = {`

```js
  "big-canvas": {
    prep: ["Một chủ đề đủ lớn để chia 3–5 nhánh (VD: lạm phát, AI tạo sinh, cách học từ vựng)", "Mỗi nhánh 3–6 ý ngắn — càng cụ thể càng dễ vẽ", "Không cần ảnh, không cần quay gì"],
    steps: [
      { t: "Chốt chủ đề và các nhánh", d: "Gõ chủ đề + liệt kê 3–5 nhánh, mỗi nhánh 3–6 ý. Video dài 90–180 giây nên chủ đề phải đủ rộng." },
      { t: "Bấm dựng — studio xếp bản đồ", d: "Studio dựng bản đồ tư duy bằng bút mực, mỗi nhánh một màu, camera đi theo nét vẽ." },
      { t: "Nghe giọng đọc, sửa nhánh sai", d: "Nghe lại phần dẫn từng nhánh; sai ý hay sai dấu thì sửa ở phần kịch bản, rồi dựng lại." },
      { t: "Duyệt rồi tải", d: "Duyệt bước A (nội dung) và B (khung hình), rồi tải MP4 kèm phụ đề .srt." }
    ],
    tip: "Một bản đồ chỉ nên có 3–5 nhánh; nhiều hơn thì tách thành 2 video để người xem nhớ được.",
    start: "Bấm dựng là studio tự viết bản nháp kịch bản từ đúng chủ đề của bạn."
  },
```

## 4. Lật trang dưới lưới (chỉ ở chế độ lưới, không đụng chế độ Danh sách)

- Thêm `gridPage: 0` vào `STATE` (dòng ~1016).
- Trong `viewStageContent(list)` nhánh mặc định: thay `<div class="grid8">…</div>` bằng:
  - `const PAGE = 8; const pages = Math.max(1, Math.ceil(list.length / PAGE));` kẹp `STATE.gridPage` vào `[0, pages-1]`.
  - `const pageItems = list.slice(STATE.gridPage*PAGE, STATE.gridPage*PAGE + PAGE);`
  - Nếu là trang cuối và còn chỗ: thêm 1 thẻ CTA băng ngang `<div class="vsoon vsoon-cta">` (xem 5c).
  - Trả về: `<div class="grid8 pg-in">` + các `renderCardTile(t)` + các `renderSoonCard(c)` (theo thứ tự: TYPES trước, COMING sau — vì `list = TYPES` rồi phần tử thứ 9 là big-canvas, nên trang 2 có big-canvas đầu tiên, sau đó tới 7 thẻ COMING đầu tiên; trang 3 có 4 thẻ COMING còn lại + CTA).
  - **Quan trọng:** `list` hiện là `filteredTypes()` chỉ gồm TYPES. Đổi thành `const list = filteredTypes(); const live = list;` rồi khi filter = "all" thì danh sách trang = `[...TYPES, ...COMING]`; khi lọc (sell/edu/story) thì chỉ lật trang trong TYPES đã lọc và **ẩn** thẻ COMING + ẩn nút lật nếu ≤8 (vì COMING chưa có `cat`).
  - Dưới lưới (chỉ khi `pages > 1`): 
    ```html
    <div class="pager" aria-label="Lật trang kiểu video">
      <button data-pg="prev" aria-label="Trang kiểu video trước" ${STATE.gridPage===0?"disabled":""}>‹</button>
      <span class="pager-cap">Trang ${STATE.gridPage+1}/${pages} · ${TYPES.length} kiểu đã có · ${COMING.length} kiểu sắp có</span>
      <button data-pg="next" aria-label="Trang kiểu video sau" ${last?"disabled":""}>›</button>
    </div>
    ```
    Nút ≥44×44px, không đổi chiều cao khối (pager nằm ngay dưới lưới, cách lưới 8px).
- Binding: trong `bindHome`/nơi gắn `[data-open]` (dòng ~2097), thêm `[data-pg]` click → `STATE.gridPage += (prev?-1:1)` rồi `render()`. Đổi `data-mode`/`data-filter` phải reset `STATE.gridPage = 0`.
- Pager chỉ hiện ở chế độ lưới; chế độ Danh sách giữ nguyên.

## 5. CSS mới (chỉ thêm rule mới, không sửa rule cũ trừ ghi chú dưới)
5a. `.pager{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:8px}` · `.pager button{min-width:44px;min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:18px;font-weight:800;cursor:pointer}` · `.pager button:disabled{opacity:.38;cursor:default}` · `.pager-cap{font-size:12.5px;color:var(--muted);letter-spacing:.02em}`.
5b. Thẻ "sắp có": `.vsoon` = cùng khung với `.vcard` (border, radius, background, overflow hidden, flex column) nhưng **không** cursor pointer, **không** hover nâng. `.vsoon-media{position:relative;aspect-ratio:16/9;background:var(--surface2);display:grid;place-items:center;color:var(--muted)}` với chữ mờ "SẮP CÓ" + số thứ tự. `.vsoon-badge` = badge góc trên phải chữ "Sắp có". `.vsoon-body{padding:9px 11px 10px;display:flex;flex-direction:column;gap:4px;flex:1}` `.vsoon-name` = cỡ như `.vcard-name` nhưng màu `var(--muted)`; `.vsoon-line` = cỡ 12px, `-webkit-line-clamp:2`.
5c. `.vsoon-cta{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:14px 16px;border-style:dashed}` với câu: **"Kiểu video bạn cần chưa có? Gõ mô tả vào ô bên dưới — studio sẽ chọn kiểu gần nhất hoặc đưa vào lộ trình."**; bấm vào CTA → `document.getElementById("say").focus()` (không submit form).
5d. Hiệu ứng lật trang: `@keyframes pgIn{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}` `.grid8.pg-in{animation:pgIn .34s var(--ease-spring)}`; trong khối `@media (prefers-reduced-motion: reduce)` hiện có (dòng ~792) tắt `.grid8.pg-in{animation:none!important}`.
5e. Responsive: pager giữ 1 hàng trên 320px (chữ `pager-cap` rút còn `Trang 2/3` ở `max-width:420px` — ẩn phần `· 9 kiểu đã có · 11 kiểu sắp có` bằng `<span class="pager-extra">` + `display:none` dưới 420px).

## 6. Chữ sống (thay số cứng, không được để sót "8 kiểu"/"Tất cả 8" gây sai số)
- `role="tablist" aria-label="Cách bày 8 kiểu video"` → `…kiểu video`.
- Nút mode `Lưới 8 kiểu` → `Lưới kiểu`.
- `Tất cả 8` → `Tất cả ${TYPES.length}`.
- Dòng `<b>8 kiểu video · 5/8 kiểu không cần ảnh · …</b>` → `${TYPES.length} kiểu video · ${TYPES.filter(t=>t.okNoAsset).length}/${TYPES.length} kiểu không cần ảnh · miễn phí 0đ · lưu trên máy bạn`.

## Acceptance (đo được — DSH chạy ngoài, không tin lời worker)
- [ ] `grep -c 'id:"'` không đổi quá mức; `TYPES` có đúng 9 entry (grep `okNoAsset:true` = 6), append đúng 1 object `id:"big-canvas"`.
- [ ] `node tools/qc-guide-data.mjs sokinl-ai/web/studio-3d-live.html` → in `9 kiểu · 36 bước` (script DSH cập nhật song song; nếu script cũ báo 32 thì báo lỗi, không sửa tools/).
- [ ] `node tools/e2e-kit9-carousel-1030.mjs` (DSH viết) ALL PASS.
- [ ] `node tools/e2e-guide-1029.mjs` ALL PASS (trang 1 vẫn đúng 8 `.vcard`, 6 ảnh — **không** render sẵn thẻ trang 2/3 vào DOM: chỉ render trang đang xem).
- [ ] `bash tools/qc-ux-home-1029.sh` PASS.
- [ ] Không file nào ngoài `sokinl-ai/web/` bị đổi (`git status --short`).
- [ ] Ảnh chụp 1440×900 + 390: lưới trang 1 không đổi vị trí (top ~101px), H1/ô nhập/chip vẫn dưới lưới, không có cuộn ngang.

## Ràng buộc
- Không dùng thư viện mới; vanilla JS/CSS như file hiện tại. Không đụng server, không đụng `web/index.html`.
- Không render cả 3 trang vào DOM cùng lúc (giữ e2e cũ xanh + không phình DOM).
- Không tự chạy script nền/`review-ui.py` (treo lượt). Chỉ sửa file + báo cáo.
- Tiếng Việt đúng dấu, dùng đúng câu chữ trong spec (không tự viết lại copy).
- Hết giờ 40 phút; fail 2 lần → báo blocked kèm lỗi cụ thể.

## Gợi ý kỹ thuật
- `render()` đã bao gồm `viewHome()` khi ở màn đầu; chỉ cần gọi lại sau khi đổi `STATE.gridPage`.
- `esc()` có sẵn để escape chuỗi COMING.
- Kiểm tra `STATE.gridPage` trước khi slice để tránh trang trống sau khi lọc.

## Báo cáo cần có
- Tóm tắt; file đã ghi; lệnh QC đã chạy + kết quả thô; rủi ro; việc tiếp theo (≤40 dòng, ghi `RESULT.md`).
