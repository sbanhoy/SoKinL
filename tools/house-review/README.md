# house-review — video review nhà/chung cư 9:16 (30–40s)

Nhận **một project JSON** (số liệu có nguồn) → trả **MP4 720×1280 30fps** gồm 6 cảnh:
hook → **bản đồ neon (tuyến thật, km/phút)** → con số → tiện ích → giá → kết.
Chỉ nhạc nền, không voice. Lúc render chỉ cần mạng cho map tile (dùng style tối của map-video).

## Lấy km/phút thật (trước khi render)

```bash
node tools/house-review/geo.mjs --config out/house-review/<id>/map.json
```

`map.json`: `{origin:{label,coord|q}, profile:"driving", stops:[{label,coord|q}]}` →
sinh `<tên>-spokes.json` = toạ độ điểm + `km`, `minutes`, `line` (hình tuyến OSRM).
Geocode dùng **Photon** (Nominatim bị chặn DNS trên máy này), tuyến dùng **OSRM**.

## Chạy

```bash
node tools/house-review/build.mjs --config out/house-review/<id>/project.json              # đầy đủ
node tools/house-review/build.mjs --config … --from 0 --to 150 --no-encode                 # dựng thử 5s
node tools/house-review/build.mjs --config … --no-render --qc                              # chỉ QC mp4 có sẵn
```

| Cờ | Việc |
|---|---|
| `--config` | project JSON (bắt buộc) |
| `--out` | thư mục ra (mặc định `out/house-review/<id>`) |
| `--from/--to` | chỉ chụp khoảng frame (audit nhanh) |
| `--no-encode` / `--no-render` | chụp frame không ghép / ghép không chụp |
| `--audio` | ghi đè file nhạc trong JSON |
| `--style` | thư mục (hoặc 1 tệp `.css`/`.json`) chứa palette FrameJam Style — xem "Palette FrameJam Style" |

Ra: `<id>.mp4` · `poster.jpg` · `qc.json` · `frames/` · `work/page.html`.

## Project JSON

```jsonc
{
  "id": "sunview-go-dua", "duration": 32, "fps": 30,
  "audio": "assets/audio.m4a",        // đường dẫn tính từ thư mục project
  "posterAt": 1.2,                     // giây lấy poster
  "mapSpokes": "map-spokes.json",      // tuỳ chọn: có thì mở cảnh bản đồ
  "timing": { "hook":[0,3.6], "map":[3.6,19.6], … },  // tuỳ chọn
  "sources": ["…"],                   // BẮT BUỘC: mỗi số 1 nguồn + ngày truy cập
  "scenes": {
    "hook":     { "kicker","lines":[…],"sub","pill","footLeft","footRight" },
    "stats":    { "title","items":[{"value","unit","label"}],"foot" },
    "map":      { "kicker","line1","line2" },   // tiêu đề cảnh bản đồ (tên điểm hiện động)
    "chips":    { "title","items":[…],"sub" },
    "price":    { "title","big":{"value","unit"},"rows":[{"label","value"}],"note" },
    "outro":    { "title","lines":[…],"cta","credit" }
  },
  "timing": { "hook":[0,3.6], "stats":[3.6,10.4] … }   // tuỳ chọn
}
```

Cảnh bản đồ tự chạy: mỗi điểm một nhánh tuyến vẽ dần từ dự án, camera lùi dần, nhãn bám đầu tuyến
(chỉ 1 nhãn/lúc, tự chừa lề theo bề ngang chữ), tiêu đề đổi theo điểm đang vẽ.

## Kỹ thuật

- Engine chụp frame: `tools/map-video/render-frames.mjs` (CDP thuần, không Playwright).
  Trang khai `window.renderAt(t)` và đặt `document.title='READY'` khi font xong.
- Font Manrope bản địa symlink từ `tools/map-video/` → render tất định, không phụ thuộc Google Fonts.
- 960 frame ≈ 3 phút trên Mac mini M-series; encode CRF 18.
- Nền giấy kem nén tốt (~0,6 Mbps vẫn nét) — đừng hạ CRF xuống thấp hơn nữa.

## Palette FrameJam Style (HM#1, 2026-11-08)

Engine **đọc palette Style** của project (trước đây kit `review` chỉ có bàn giao palette, renderer không đọc):
đổi Style trong FrameJam là video render ra đổi màu theo.

Nguồn palette, theo thứ tự:
1. `--style <thư-mục|tệp.css|tệp.json>`
2. `<project>/framejam-style.css`, `<project>/data/framejam-style.css`
3. `<project>/theme.json` / `data/theme.json` có entry `framejam-*` (`paper`/`ink`/`accent`)

Có nguồn → ghi `work/framejam-style.css`, nhúng SAU `<style>` của template. Không có nguồn → không nhúng gì;
template đã viết `var(--token, <hex gốc>)` nên look cũ giữ nguyên **từng pixel** (byte-identical đã đo).

Vai trò token chính: `--paper` (nền giấy) · `--ink` (chữ trên giấy) · `--dark` (scene tối) ·
`--on-dark` (**chữ trên scene tối** — đừng dùng `--paper` cho chữ trên scene tối, Style tối sẽ ra
đen-trên-đen) · `--accent` · `--accent-soft` · `--accent-deep` · `--on-accent` · `--neon*` + `--map-*` (scene bản đồ).

```bash
node tools/map-video/style-palette.mjs --project out/house-review/sunview-go-dua --engine house
node tools/house-review/build.mjs --config out/house-review/sunview-go-dua/project.json \
  --style tmp/hm1-property-review/style-midnight-launch --from 630 --to 631 --no-encode
```

- Scene bản đồ luôn tối (basemap dark) → dùng nhóm `--map-*`/`--neon`, không dùng `--paper`.
- Style tối: `--dark` được nhấc lên ~10% so với `--paper` để còn tách tầng (nền trang và scene tối khác nhau).

## QC tự động (`qc.json`)

`duration` (±0,2s) · `w/h` · `fps` · `bitrate` · `lufs` (|+14| ≤ 1,5) · `truePeak` · `blackSegments` (≤ 0).

## GSAP hybrid (2026-11-01)

- **Timeline ở đâu:** Được khởi tạo trong `tools/house-review/template.html` (đoạn sau `build()`), đăng ký vào `window.__timelines.main = tl` với cấu hình `{ paused: true, defaults: { ease: "power3.out", duration: 0.5 } }`. Timeline chứa đủ 6 nhãn thời gian (`hook`, `map`, `stats`, `chips`, `price`, `outro`) khớp theo mốc của `T`. Toàn bộ animation chữ, thanh thước kẻ `scaleX`, và entrance của các cảnh DOM được điều khiển bằng `fromTo` kèm position parameter (`"hook+=0.10"`), không dùng `delay:`, và luôn có `immediateRender: false`.
- **Vì sao bản đồ vẫn thủ công:** Cảnh S3 bản đồ kết hợp MapLibre WebGL, camera EMA có quán tính trôi động (`window.__cam`), thuật toán chiếu toạ độ điểm vẽ SVG quầng neon (`glowPaths`) và tính vị trí nhãn DOM (`olabel`, `mlabels`) theo toạ độ chiếu `map.project()`. Tầng hình học này phụ thuộc chặt chẽ vào frame buffer của MapLibre (`await mapFrame()`), không phù hợp biểu diễn qua tween tĩnh. Giữ nguyên 100% block bản đồ đảm bảo tính tất định và chất lượng render đã QC-pass.
- **Cách bật/tắt:** Tự động fallback linh hoạt theo môi trường. Khi có `window.gsap` (do `build.mjs` nạp qua `vendor/gsap.min.js`), engine chuyển sang điều khiển bằng `tl.time(t, false)`. Nếu thiếu `window.gsap` (hoặc vendor chưa nạp), biến `tl = null` và hàm `renderAt(t)` tự động chuyển về nhánh imperative cũ (`rise()`, `sceneAlpha()`), không gây lỗi hay trắng trang.

### Bug đã bắt khi QC lại bản render (DSH, 18:10)

`fromTo(..., { immediateRender: false })` khiến **seek về trước mốc tween thì tween chưa render**, phần tử
còn ở trạng thái CSS mặc định = **đang hiện**. Hệ quả thật: frame 0 của bản GSAP lộ sẵn tiêu đề hook
(YAVG 40,1) trong khi bản cũ là nền tối (32,1); mỗi mốc chuyển cảnh cũng "bật" nội dung sớm.
Cách sửa: helper `tlFromTo(target, from, to, pos)` gọi `gsap.set(target, from)` **ngay lúc build** rồi mới
tạo tween. Sau khi sửa: frame 0 = 32,24 (khớp bản cũ), SSIM trung bình 0,986/1080 frame, lệch còn lại
chỉ ở độ mờ của hiệu ứng chuyển cảnh. **Đừng bỏ `gsap.set` này** — bỏ là lỗi quay lại.

## Làm mượt chuyển động (2026-11-01)

Đo lường trên bản render cũ ghi nhận **23,4% frame gần như đứng yên (motion < 0,15)**, chênh lệch lớn so với chuẩn mẫu reelcrew (1,4%). Đã thực hiện 4 cải tiến triệt để:

1. **Bản đồ: 4 nhánh lấp kín thời gian vẽ (bất biến "luôn có tuyến đang vẽ"):**
   - *Lý do:* Trước đây nhánh cuối kết thúc sớm ở ~12,9s nhưng cảnh kéo dài đến 19,6s → tạo 6,7s chết đứng hình.
   - *Thay đổi:* Thiết lập `STAG = 2.4s`, nhánh thường `dur_i = Math.max(1.4 + sp.km * 0.36, STAG * 1.15)`, nhánh cuối (Sân bay) `lastDur = (b - 1.7) - lastStart = 6.6s`.
   - *Bất biến:* Với mọi $t \in [4.1s, 17.9s]$, luôn có ít nhất 1 nhánh đang vẽ dở ($0 < p < 1$, min 1 nhánh, max 2 nhánh gối đầu). Không còn bất kỳ khoảng trống đứng hình nào.

2. **Camera: Catmull-Rom spline theo `t`, bỏ hẳn EMA:**
   - *Lý do:* Tính `cameraForBounds` mỗi frame kết hợp EMA `k=0.20` tạo hiện tượng chạy-phanh giật cục và phụ thuộc tuần tự vào frame trước (không seek ngẫu nhiên được).
   - *Thay đổi:* Tính trước `CAMKEYS` một lần trong `initMap()` tại các mốc `a`, `st_i`, `st_i + dur_i/2`, `st_i + dur_i`, `b`. Dùng spline Hermite với tiếp tuyến Catmull-Rom (clamped monotonicity chống overshoot) nội suy trực tiếp `lng, lat, zoom` theo $t$. Bỏ `drift` và EMA; `window.__cam` chỉ để ghi giá trị thuần theo $t$. Seek tới bất kỳ giây nào cũng ra đúng khung hình tức thì.

3. **Sân bay Tân Sơn Nhất (nhánh thứ 4 đọc ra "xa hơn"):**
   - *Lý do:* Nhánh sân bay dài 13,73 km cần thể hiện thị giác thanh mảnh, xa xăm hơn các nhánh nội đô ngắn.
   - *Thay đổi:* Thu gọn quầng SVG neon (`aura 26→14`, `halo 12→7`, `core 4,6→2,6`, `hot 1,8→1,1`), giảm `stroke-opacity` quầng neon $\times 0.8$. Nhãn bản đồ và tiêu đề HUD hiển thị chính xác `13,7 KM · 14 PHÚT` theo OSRM. Đây là nhánh duy nhất còn tiếp tục vẽ ở 3 giây cuối cảnh.

4. **Push-in cho toàn bộ cảnh chữ (S1, S2, S4, S5, S6):**
   - *Lý do:* Cảnh chữ sau entrance (0,5–1s) thường đứng yên hoàn toàn đến hết cảnh, kéo tụt chỉ số motion tổng thể.
   - *Thay đổi:* Bổ sung tween GSAP `scale 1.00 → 1.03` chạy xuyên suốt thời lượng mỗi cảnh (`transform-origin: 50% 50%`, `ease: "none"`), giữ nguyên `autoAlpha`. Nhờ safe margin ≥ 96px nên nội dung không bị cắt mép, triệt tiêu hoàn toàn frame bất động tuyệt đối.

## Bài học

- **Tiêu đề hook 2 dòng**: dòng 2 phải nhỏ hơn + cách ≥ 24px. Nếu line-height quá khít, **dấu huyền của
  "Ò"** ở dòng dưới nằm lọt dưới đáy chữ "U" dòng trên và bị đọc thành dấu nặng (lỗi thật 2026-11-01).
- **Safe zone**: mọi chữ dưới phải kết thúc cách mép đáy ≥ 250px (TikTok/Reels che caption + tên kênh).
- **Km/phút lấy từ OSRM**, không bê số "chim bay" của bài báo: BV Hạnh Phúc cách 1,4 km đường thẳng
  nhưng 5,9 km đường bộ (vướng sông) — hai con số khác hẳn nhau.
- **Nhãn bản đồ**: phải chừa lề theo `offsetWidth/2` sau khi set text, nếu clamp cứng theo toạ độ thì
  nhãn dài ("Sân bay Tân Sơn Nhất · 16 KM") vẫn bị cắt mép.
- **Chỉ 1 nhãn sống tại một thời điểm** — để nhiều nhãn thì chúng đè nhau khi các tuyến chụm về tâm.
- **Số liệu mâu thuẫn trong cùng 1 nguồn** (55.340 m² đất vs 3,67 ha): chỉ hiển thị **một** con số đã chọn,
  đừng bê cả hai lên hình.

## Làm mượt chuyển động (2026-11-01 19:30)

Đo bằng `tools/house-review/measure-motion.py` (motion = |frame[i]-frame[i+1]| trên 180×320, "gần-đứng" = < 0,15).

| | reelcrew metro-2a | trước | sau |
|---|---|---|---|
| % frame gần-đứng | 6,9% | **46,6%** | **5,2%** |
| motion trung vị | 1,04 | 0,19 | 0,65 |
| CV | 1,10 | 2,18 | 1,72 |

4 thay đổi:
1. **Bất biến "luôn có tuyến đang vẽ"** — `STAG=2.4`, `dur_i = max(1.4+km*0.36, STAG*1.15)`, nhánh cuối
   kéo tới `b-1.7`. Trước đây tuyến cuối xong ở 12,9s nhưng cảnh tới 19,6s → 6,7s đứng hình.
2. **Camera = hàm thuần của `t`** — keyframe dựng lúc init + nội suy Catmull-Rom; bỏ EMA `k=0.2`
   và `drift`. Đây cũng là điều kiện để seek tuyệt đối (EMA cũ phụ thuộc lịch sử frame).
3. **Nhánh sân bay thứ 4** (13,73 km / 14 phút, OSRM thật) vẽ mảnh hơn + opacity 0,8 để đọc là "xa hơn".
4. **Push-in 1,00→1,03** cho các cảnh chữ → không còn frame bất động tuyệt đối.

**Bẫy đã sửa:** khi camera lùi ra cuối cảnh với 4 nhãn, nhãn điểm đè lên chữ "Sunview Town" — nhãn gốc
giờ được seed vào `placed` trước khi xếp nhãn điểm.

## Đợt 3 — camera/pin/đồng hồ/màu/neon/tốc độ (2026-11-01)

Triển khai 6 cải tiến nghệ thuật và cơ học cho block bản đồ (S3):

1. **Camera zoom ngắm điểm đến (thay vì ôm cả tuyến):**
   - Mỗi nhánh $i$ lấy `cStart = trung_điểm(origin, dest)`, `zWide = fitBranch.zoom - 1.1` (bắt đầu ở xa); kết thúc tại `cEnd = dest`, `zNear = fitNear.zoom` (ô ~0.006° quanh đích).
   - 3 mốc nội suy Catmull-Rom Hermite có clamping chống overshoot, đảm bảo $zoom$ **đơn điệu tăng** trong suốt thời lượng từng nhánh ($zStart \to zEnd$: nhánh 0: $14.46 \to 15.73$, nhánh 1: $13.15 \to 15.73$, nhánh 2: $12.60 \to 15.73$, nhánh 3: $11.21 \to 15.73$).

2. **Pin đích cố định (`class="mpin"`):**
   - DOM pin 12px viền 2.5px cố định tại đích đến `sp.line[sp.line.length - 1]`.
   - Opacity $0.35$ khi nhánh bắt đầu vẽ, sáng bừng lên $1.0$ khi nét chạm đích ($p \ge 0.99$).
   - Nhãn điểm (`mlabels[i]`) bám chặt toạ độ pin đích thay vì đuổi theo nét vẽ `upto`.

3. **Đồng hồ HUD `#mclock` (quãng đường & thời gian thật):**
   - Vị trí: góc dưới bên trái, trên `#mhud` đúng 56px (`bottom: 318px`).
   - Hiển thị quãng đường tích luỹ thật theo từng frame từ mảng `cumKm` precomputed bằng công thức Haversine chuẩn hoá theo `sp.km` khai báo: `fmt(kmVal) + " KM · " + minVal + " PHÚT"`.
   - Tự động reset về 0 khi nhánh mới bắt đầu vẽ; giữ nguyên giá trị cuối khi nhánh hoàn thành.

4. **Đổi màu tuyến đã vẽ (xanh neon $\to$ tím neon):**
   - Tuyến đang vẽ: xanh neon `#b7ff3b`, lõi trắng `#ffffff`.
   - Khi hoàn thành ($p \ge 0.995$): đổi sang tím neon `#b06bff`, lõi hot `#efe2ff`, opacity $\times 0.85$.
   - Tuyến chưa vẽ ($p \le 0$): ẩn hoàn toàn (`stroke-opacity 0`). Nhánh cũ giữ nguyên màu tím khi nhánh mới bắt đầu vẽ.

5. **Neon dày + sáng hơn:**
   - Nâng cấp 4 lớp SVG: aura 46 / 0.26, halo 21 / 0.52, core 7.4 / 1.0, hot 3.1 / 1.0.
   - SVG filter `#bw` `stdDeviation` 20, `#bm` `stdDeviation` 9; `#mspokes` có `mix-blend-mode: screen`.
   - Nhánh sân bay giữ đặc điểm thanh mảnh xa xăm: độ rộng $\times 0.55$, opacity $\times 0.8$.

6. **Tốc độ vẽ đều theo pixel màn hình ($V = 396$ px/giây, $k \approx 1.06$):**
   - Đo độ dài pixel thực tế `pxLen[i]` trên màn hình tại camera giữa nhánh: `[1247.3, 962.1, 1820.9, 2961.8]` px.
   - Giải thừa số tỉ lệ $k = 1.0553 \approx 1.06$ (nằm trong ngưỡng $0.6 - 1.6$).
   - Danh sách thời lượng $dur_i$:
     - Nhánh 0 (Chợ đầu mối): $st = 4.100$s, $dur = 3.324$s, $end = 7.424$s.
     - Nhánh 1 (BV Thủ Đức): $st = 5.928$s, $dur = 2.564$s, $end = 8.492$s.
     - Nhánh 2 (BV Hạnh Phúc): $st = 7.338$s, $dur = 4.852$s, $end = 12.191$s.
     - Nhánh 3 (Sân bay TSN): $st = 10.007$s, $dur = 7.893$s, $end = 17.900$s ($b - 1.7$).
   - Bất biến giữ nguyên: Với mọi $t \in (4.1, 17.9)$, luôn có $\ge 1$ nhánh đang vẽ ($0 < p < 1$).


## Đợt 3 — camera ngắm đích · pin khoá · đồng hồ km · màu tuyến đã đi · neon dày · tốc độ đều pixel (2026-11-01 20:30)

Đo lại (`measure-motion.py`): **gần-đứng 5,2% → 1,2%** (reelcrew 6,9%), **CV 1,72 → 1,40** (reelcrew 1,10),
motion cảnh bản đồ 2,13 → **3,38**.

1. **Camera**: mỗi nhánh có 3 mốc `zWide → zNear` (bắt đầu ở xa, kết thúc ngắm đích), center chạy
   `trung điểm(origin,dest) → dest`; Catmull-Rom có kẹp chống overshoot để `zoom` **đơn điệu tăng**.
2. **Pin `.mpin`**: 1 pin cho mỗi nhánh, luôn đặt tại `sp.line[sp.line.length-1]` — **khoá cứng theo toạ độ
   thật**, chỉ đổi khi camera đổi. Nhãn điểm bám pin, không bám đầu tuyến đang vẽ.
3. **`#mclock`**: km/phút tăng dần từ 0, tính bằng mảng `cumKm` (haversine) chứ không phải `km × p`.
4. **Màu**: nhánh đang vẽ = xanh `#b7ff3b`; nhánh xong (`p ≥ 0,995`) = **tím `#b06bff`** + lõi `#efe2ff`;
   nhánh chưa vẽ ẩn hoàn toàn. Nhờ vậy không bao giờ có 2 tuyến cùng màu xanh.
5. **Neon**: aura 26→46, halo 12→21, core 4,6→7,4, hot 1,8→3,1; `feGaussianBlur` 13→20 / 5→9;
   `#mspokes` thêm `mix-blend-mode: screen`.
6. **Tốc độ đều theo pixel**: đo `pxLen[i]` lúc init (project polyline tại camera giữa nhánh),
   `dur_i = k·pxLen[i]/V` với **V = 396 px/s**, `k` giải ra để nhánh cuối xong đúng `b − 1,7`.
   Nhánh sau bắt đầu khi nhánh trước vẽ 55%.

**Quy ước mới:** mỗi lần render xong, giữ lại `sunview-go-dua.vN-*.mp4` — bản v3 đã bị ghi đè 20:30.

### Sửa camera v5 (2026-11-01 21:30)

Anh Long: "zoom in phải đi cùng hướng với neon line, không phải zoom vào tâm khung."
Bản v4 dựng **3 keyframe/nhánh** với tâm = trung điểm(origin,dest) → zoom vào một điểm hình học cố định.
Bản v5: **9 keyframe/nhánh**, tâm = **đầu tuyến tại đúng tiến độ vẽ p**, chỉ về cuối mới kéo dần về đích
(`pull = p²·0,55`); zoom theo smoothstep. Vẫn là hàm thuần của `t`.
→ Đầu tuyến giữ gần giữa khung, camera lia **cùng hướng tuyến**.
