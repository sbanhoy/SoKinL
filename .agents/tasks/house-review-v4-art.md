# Task: house-review — camera zoom ngắm điểm đến · pin khoá · đồng hồ km · đổi màu tuyến đã đi · neon dày · tốc độ đều pixel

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
approved_at=2026-11-01T19:55+07:00
write_scope=tools/house-review/template.html
write_scope=tools/house-review/README.md
qc=node tools/gsap-gate/check.mjs --path tools/house-review --strict
qc=grep -q "tlFromTo" tools/house-review/template.html
qc=grep -q "CAMKEYS" tools/house-review/template.html
qc=grep -q "cumKm\|cumDist" tools/house-review/template.html
-->

## Bối cảnh — đọc trước, đây là lần thứ 3 sửa file này

`tools/house-review/template.html` (776 dòng) hiện **đã chạy tốt**, đừng làm hỏng:
- Tầng GSAP lai + helper **`tlFromTo`** (gồm `gsap.set(target, from)` — **giữ nguyên**, nó chống bug
  "frame 0 lộ nội dung").
- Block bản đồ imperative, đăng ký `window.renderAt(t)`; `renderAt` gọi `tl.time(t)` rồi tới block bản đồ.
- Camera hiện là **keyframe `CAMKEYS` + nội suy Catmull-Rom**, là **hàm thuần của `t`**.
  **Không được đưa trạng thái phụ thuộc frame trước trở lại** (`window.__cam` chỉ được *ghi*, không đọc).
- `map-spokes.json` có **4 nhánh**: Chợ đầu mối 2,45 km/4p · BV Thủ Đức 2,68 km/4p ·
  BV Hạnh Phúc 5,85 km/7p · **Sân bay Tân Sơn Nhất 13,73 km/14p** (nhánh cuối).
- Gate đang **0 error / 0 warn**.

Mục tiêu đợt này: 6 thay đổi dưới đây, tất cả nằm trong block bản đồ (và CSS của nó).

## Việc phải làm

### 1. Camera: bắt đầu XA, zoom dần tới ĐIỂM ĐẾN (không phải bao trọn cả tuyến)

Hiện mỗi keyframe lấy `cameraForBounds` của **toàn bộ** phần đã vẽ ⇒ camera gần như đứng yên ở mức zoom rộng.

Sửa cách dựng `CAMKEYS` cho **từng nhánh i**:
```
zWide = zoom vừa đủ thấy origin + TOÀN BỘ tuyến của nhánh đó, rồi TRỪ 1,1     // bắt đầu ở xa
zNear = zoom vừa đủ thấy một ô ~0,006° quanh ĐIỂM ĐẾN                        // kết thúc ở gần đích
cStart = trung điểm(origin, dest)
cEnd   = dest
```
3 mốc mỗi nhánh:
- `t = st` → `center = cStart`, `zoom = zWide`
- `t = st + 0,55·dur` → `center = lerp(cStart, cEnd, 0,62)`, `zoom = lerp(zWide, zNear, 0,62)`
- `t = st + dur` → `center = cEnd`, `zoom = zNear`
Cộng mốc `t = b` = `mFit` (lùi ra thấy cả 4 điểm, giữ như hiện tại).

Catmull-Rom đã có sẵn — chỉ thay **giá trị** các keyframe. Đảm bảo `zoom` **đơn điệu tăng** trong mỗi nhánh,
không giật lùi (nếu Catmull-Rom vọt quá, kẹp `zoom` giữa `zWide` và `zNear`).

### 2. Điểm đến: ghim KHOÁ CỨNG đúng toạ độ

Hiện nhãn/đầu tuyến **chạy theo đường vẽ** (`heads`, `sp.line[upto-1]`). Sai — điểm đến phải đứng yên.

- Tạo **1 pin DOM cho mỗi nhánh** (`class="mpin"`), đặt tại `map.project(sp.line[sp.line.length-1])`
  **mỗi frame** (chỉ đổi khi camera đổi, không đổi theo tiến độ vẽ).
- Pin: chấm tròn 12px, viền 2,5px, quầng mờ; **mờ (opacity 0,35) từ lúc nhánh bắt đầu**, sáng 1,0 khi `p ≥ 0,99`.
- **Nhãn điểm** (`mlabels[i]`) phải bám **pin**, không bám `upto`.
- Bỏ hẳn biến `heads` nếu không còn dùng.

### 3. Đồng hồ km/phút tăng dần TỪ VỊ TRÍ XUẤT PHÁT

- Thêm `#mclock` (góc dưới-trái, trên `#mhud` ~56px), chữ số lớn kiểu HUD:
  `0,0 KM · 0 PHÚT` → tăng dần → `2,5 KM · 4 PHÚT` khi tới đích.
- Số phải là **quãng đường thật đã đi**, không phải `km × p` thô:
  dựng **một lần lúc init** mảng khoảng cách luỹ kế `cumKm[i][k]` (haversine giữa các điểm liên tiếp,
  chuẩn hoá để `cumKm[i][last] == sp.km`), rồi nội suy theo `p` → `km(p)`.
- `phút(p) = sp.minutes * (km(p) / sp.km)`, làm tròn xuống, tối thiểu 0.
- Khi tuyến vẽ xong: giữ nguyên số cuối (không reset), tới nhánh sau thì reset về 0 và bắt đầu lại.
- Định dạng Việt: dấu phẩy thập phân (`2,5`).

### 4. Tuyến ĐÃ ĐI XONG đổi màu — không còn cùng màu xanh

- Nhánh đang vẽ: **xanh neon hiện tại** `#b7ff3b`, lõi trắng.
- Nhánh `p ≥ 0,995`: đổi **cả 4 lớp** (aura/halo/core/hot) sang **tím** `#b06bff`, lõi `#efe2ff`, opacity × 0,85.
- Nhánh **chưa vẽ** (`p <= 0`): ẩn hoàn toàn (`stroke-opacity 0`).
- Khi nhánh kế tiếp bắt đầu, nhánh trước **giữ tím** (không quay lại xanh).

### 5. Neon dày + sáng hơn

Bảng hiện tại → mới (giữ nguyên cấu trúc 4 lớp + SVG filter):

| lớp | cũ (width/opacity) | mới |
|---|---|---|
| aura | 26 / 0,20 | **46 / 0,26** |
| halo | 12 / 0,40 | **21 / 0,52** |
| core | 4,6 / 1,0 | **7,4 / 1,0** |
| hot  | 1,8 / 0,95 | **3,1 / 1,0** |

- Filter `#bw` `stdDeviation` 13 → **20**; `#bm` 5 → **9**.
- Thêm `mix-blend-mode: screen` cho `<svg id="mspokes">` (và kiểm lại không bị cháy trắng trên nền sáng).
- Nhánh sân bay (index cuối) vẫn **mảnh hơn** theo tỉ lệ cũ (×0,55) và opacity × 0,8 — giữ đặc điểm "xa hơn".

### 6. Tốc độ vẽ đều theo PIXEL màn hình

Bỏ `dur = 1.4 + km*0.36`. Làm đúng:

- Lúc init, đo `pxLen[i]` = tổng độ dài **trên màn hình** của tuyến (dùng `map.project` trên polyline
  tại camera giữa nhánh đó).
- Tốc độ chung `V` px/giây như nhau cho mọi nhánh: `dur_i = k · pxLen[i] / V`, với `k` giải ra để
  **nhánh cuối vẽ xong đúng `b − 1,7`**, và mỗi nhánh sau bắt đầu khi nhánh trước đã vẽ **55%**
  (`st_i = a + 0,5 + Σ_{j<i} 0,55 · dur_j`).
- Chọn `V` sao cho `k ≈ 1`; nếu `k` lệch quá 0,6–1,6 thì chỉnh `V` và ghi lại giá trị đã dùng vào README.
- **Bất biến giữ nguyên**: với mọi `t ∈ [a+0,5, b−1,7]` luôn có ≥1 nhánh đang vẽ.

## Acceptance (đo được)

- [ ] `node tools/gsap-gate/check.mjs --path tools/house-review --strict` → **0 error, 0 warn**
- [ ] `tlFromTo` + `gsap.set` **còn nguyên**
- [ ] Không đọc trạng thái frame trước cho camera (`window.__cam` chỉ ghi)
- [ ] Render thử `--from 130 --to 134 --no-encode` và `--from 560 --to 564 --no-encode` không lỗi JS
- [ ] Script tự kiểm (dán output): (a) `zoom` tăng đơn điệu trong mỗi nhánh; (b) `km(p)` đơn điệu, `km(1)==sp.km`;
      (c) mọi `t∈[a+0,5,b−1,7]` có ≥1 nhánh `0<p<1`
- [ ] Cập nhật `README.md`: mục "Đợt 3 — camera/pin/đồng hồ/màu/neon/tốc độ (2026-11-01)", kèm `V` và `k` đã dùng

## Ràng buộc

- **Chỉ ghi `template.html` + `README.md`** — không sửa `map-spokes.json`, `project.json`, `build.mjs`, `geo.mjs`.
- Không đổi nội dung chữ, `T`/`TIMING`, bố cục các cảnh chữ.
- Không `Date.now/performance.now/new Date/Math.random/setInterval`.
- Không animate `width/height/top/left` (trừ nhãn DOM bám toạ độ — đã có `gsap-gate: allow G-COMP-02`).
- Số km/phút **lấy từ `map-spokes.json`**, cấm bịa.

## Báo cáo cần có

- 6 thay đổi × 2–3 dòng
- Output gate + output script tự kiểm
- `V`, `k` đã chọn; danh sách `dur_i`
- Xác nhận `tlFromTo` còn nguyên; rủi ro
