# Task: house-review — làm mượt chuyển động (camera spline · lấp 7s chết · sân bay · push-in)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T19:10+07:00
write_scope=tools/house-review/template.html
write_scope=tools/house-review/README.md
qc=node tools/gsap-gate/check.mjs --path tools/house-review --strict
qc=grep -q "tlFromTo" tools/house-review/template.html
qc=grep -q "catmull\|Catmull\|spline" tools/house-review/template.html
qc=grep -q "window.__cam" tools/house-review/template.html
-->

## Bối cảnh (đọc kỹ — đây là lần sửa thứ 2, đừng phá cái đang chạy)

`tools/house-review/template.html` đã có **tầng GSAP lai** (timeline `paused`, `window.__timelines.main`,
helper `tlFromTo` — **giữ nguyên helper này**, nó chống bug "frame 0 lộ nội dung") và **block bản đồ
imperative**. Gate đang 0 error / 0 warn. **Không được làm hỏng hai thứ đó.**

Đo trên bản render hiện tại (720×1280, 36s) so với video mẫu reelcrew `metro-2a.mp4` cùng thông số:

| | reelcrew | hiện tại |
|---|---|---|
| % frame gần như đứng yên (motion < 0,15) | **1,4%** | **23,4%** |
| motion trung vị | 1,04 | 0,19 |

Nguyên nhân đã xác định, không phải lỗi engine:
1. Cảnh bản đồ: tuyến cuối vẽ xong ở ~12,9s nhưng cảnh kéo tới 19,6s → **6,7s gần như đứng hình**.
2. Cảnh chữ: entrance 0,5–1s rồi **đứng hẳn** (cảnh `chips` motion TB chỉ 0,19).
3. Camera: target tính `cameraForBounds()` **mỗi frame** từ bbox đang vẽ → zoom phi tuyến → target nhảy bậc;
   EMA `k=0,2` biến bậc thành đuôi hàm mũ ⇒ "chạy–phanh" liên tục.

## Việc phải làm — 4 phần

### A. Bản đồ: 4 nhánh, lấp kín thời gian vẽ

`out/house-review/sunview-go-dua/map-spokes.json` **đã có 4 nhánh** (3 ngắn + **Sân bay Tân Sơn Nhất
13,73 km / 14 phút**, nhánh cuối). Không sửa file dữ liệu đó.

Sửa công thức trong block bản đồ (`renderAt`, phần `S3 bản đồ`):

```js
const a = T.map[0], b = T.map[1];
const n = MAPDATA.spokes.length;          // = 4
const STAG = 2.4;                          // giãn cách bắt đầu
// nhánh thường: dur đủ dài để còn đang vẽ khi nhánh sau bắt đầu
const dur_i = Math.max(1.4 + sp.km * 0.36, STAG * 1.15);
// nhánh CUỐI (sân bay): kéo dài cho tới sát cuối cảnh
const lastStart = a + 0.5 + (n - 1) * STAG;
const lastDur = (b - 1.7) - lastStart;     // với a=3.6,b=19.6,n=4 → 11.9 → 17.9 = 6.0s
```

Bắt buộc thoả **bất biến**: với mọi `t` trong `[a+0.5, b-1.7]`, **luôn có ít nhất 1 nhánh đang vẽ dở**
(`0 < p < 1`). Nếu không thoả, chỉnh `STAG`/`dur` cho tới khi thoả — đây là acceptance chính.

### B. Camera: spline theo `t`, bỏ EMA

Thay toàn bộ khối camera (EMA `window.__cam`, `k = 0.20`, `map.cameraForBounds` mỗi frame) bằng
**keyframe dựng sẵn lúc init + nội suy Catmull-Rom theo `t`**.

- Dựng **một lần** trong `initMap()` (sau khi có `map` ready), lưu vào `CAMKEYS`:
  mốc thời gian gồm: `a`, mỗi `st_i` (bắt đầu nhánh i), mỗi `st_i + dur_i/2`, mỗi `st_i + dur_i`, và `b`.
  Tại mỗi mốc, target = `map.cameraForBounds(bbox(origin + các điểm đã vẽ tại mốc đó), {padding: PAD})`
  → lưu `{ t, lng, lat, zoom }`.
- Trong `renderAt`: nội suy **Catmull-Rom** (hoặc Hermite có tiếp tuyến) trên 4 thành phần
  `lng/lat/zoom` theo `t` hiện tại → `map.jumpTo({ center:[lng,lat], zoom })`.
- **Tuyệt đối không phụ thuộc frame trước.** Camera phải là **hàm thuần của `t`** — seek tới giây bất kỳ
  phải ra đúng khung đó, không cần chạy tuần tự. Đây là mục đích chính của phần này.
- Giữ lại biến `window.__cam = {lng,lat,zoom}` (gate/QC đang grep) nhưng chỉ để **ghi giá trị vừa nội suy**.
- Bỏ hẳn `drift` và nhánh `t > b - 2.4 ? mFit : fit` — spline đã lo phần lùi ra cuối cảnh (đặt keyframe cuối = `mFit`).

### C. Sân bay: nhánh thứ 4 vẽ khác đi

Nhánh cuối (index `n-1`) phải **đọc ra là "xa hơn"**:
- Quầng mảnh hơn: `aura 26→14`, `halo 12→7`, `core 4,6→2,6`, `hot 1,8→1,1`.
- `stroke-opacity` của `aura/halo/core` × 0,8.
- Nhãn của nó ghi `13,7 KM · 14 PHÚT` (đúng dữ liệu OSRM trong json, **không tự bịa số**).
- Nó là nhánh **duy nhất** được phép còn đang vẽ ở 3 giây cuối cảnh.

### D. Push-in cho cảnh chữ (không áp cho cảnh bản đồ)

Mỗi cảnh `S1, S2, S4, S5, S6` có **scale 1,00 → 1,03** chạy suốt thời lượng cảnh, bằng tween GSAP
(`scale`, transform-origin center) — mục đích là **không còn frame bất động tuyệt đối**.
- Dùng `tlFromTo`/`tl.to` với `autoAlpha` không đổi; **chỉ `scale`**.
- Đặt `transform-origin: 50% 50%` cho các section này.
- Nội dung phải **không bị cắt mép** ở 1,03 (safe margin hiện ≥ 96px nên dư).

## Acceptance (đo được)

- [ ] `node tools/gsap-gate/check.mjs --path tools/house-review --strict` → **0 error, 0 warn**
- [ ] Helper `tlFromTo` + `gsap.set(from)` **vẫn còn** (bug frame-0 không được tái phát)
- [ ] Camera là **hàm thuần của `t`**: dòng `window.__cam` không được đọc giá trị cũ để tính
- [ ] Render thử `--from 130 --to 136 --no-encode` không lỗi JS
- [ ] Tự kiểm bằng script: mọi `t ∈ [4.1, 17.9]` có ≥1 nhánh đang vẽ (dán output vào báo cáo)
- [ ] Không sửa `map-spokes.json`, `project.json`, `geo.mjs`, `build.mjs`
- [ ] Cập nhật `README.md`: mục "Làm mượt chuyển động (2026-11-01)" — 4 thay đổi + lý do + bất biến "luôn có tuyến đang vẽ"

## Ràng buộc

- **Chỉ ghi `template.html` + `README.md`.** Không render full video (DSH làm).
- Không đổi bố cục/màu/font/nội dung chữ. Không đổi `T`/`TIMING`.
- Không dùng `Date.now/performance.now/Math.random/setInterval`.
- Không animate thuộc tính layout (`width/height/top/left`) — chỉ `transform`/`opacity`.
- Nếu thấy xung đột với phần khác, **dừng và báo**, đừng tự phá.

## Báo cáo cần có

- 4 thay đổi, mỗi cái 1–3 dòng
- Output gate + output script kiểm bất biến
- Xác nhận `tlFromTo` còn nguyên
- Rủi ro
