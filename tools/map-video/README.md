# map-video — video bản đồ tuyến 9:16 (look "dark neon", học từ Reelcrew)

Nhận **danh sách ga/điểm dừng** (tên + toạ độ + km) hoặc **waypoints**, trả về **MP4 720×1280 30fps**
có: bản đồ tối không nhãn, tuyến neon phát sáng vẽ dần, ga sáng theo tiến trình, nhãn ga, HUD
`GA 4/12 · 4,4 KM · ≈ 8 PHÚT`, ảnh hook AI 2–3s có dòng disclosure, nhạc nền −14 LUFS.

## Chạy

```bash
node tools/map-video/build.mjs --config out/map-video/metro-2a/project.json
node tools/map-video/build.mjs --config … --from 330 --to 420 --no-encode   # dựng thử một đoạn
node tools/map-video/build.mjs --config … --no-render                       # chỉ QC lại mp4 có sẵn
```

| Cờ | Việc |
|---|---|
| `--config` | file project JSON (bắt buộc) |
| `--from/--to` | chỉ dựng khoảng frame (để audit nhanh, không encode) |
| `--no-encode` | dựng frame, không ghép MP4 |
| `--no-render` | không dựng frame, chỉ QC |
| `--audio` | file nhạc/tiếng (mặc định: không tiếng) |
| `--style` | thư mục (hoặc 1 tệp `.css`/`.json`) chứa palette FrameJam Style — xem "Palette FrameJam Style" |

Ra: `out/map-video/<id>/` → `metro-2a.mp4`, `frames/`, `qc.json`, `work/page.html`.

## Project JSON

```jsonc
{
  "id": "metro-2a",
  "title": { "kicker": "TUYẾN METRO 2A", "line1": "CÁT LINH", "line2": "YÊN NGHĨA" },
  "duration": 36, "fps": 30,
  "travel": { "start": 3.9, "end": 31.4 },      // giây bắt đầu/kết thúc chạy tuyến
  "minutes": 23,                                 // tổng thời gian thực của tuyến
  "zoomStart": 12.3, "zoomFollow": 13.95, "zoomOut": 0.45,
  "hook": { "image": "assets/hook-02.jpg", "seconds": 2.8,
            "disclosure": "VIDEO DEMO · ẢNH TẠO BẰNG AI" },
  "credit": "Bản đồ © OpenStreetMap contributors",
  "route": { "corridor": [[lon,lat], …] },       // hoặc { "waypoints": [[lon,lat], …] } → OSRM
  "stations": [ { "name": "Cát Linh", "km": 0, "coord": [105.8273,21.0291] }, … ]
}
```

- `stations[].km` bắt buộc nếu muốn HUD/nhãn đúng thứ tự; không có `km` thì chia đều.
- Không có `coord` thì suy ra từ `km` trên tuyến.
- `route.waypoints` gọi OSRM công khai (driving/foot) — cần mạng.
- `route.corridor` dùng tuyến dựng sẵn (không cần mạng) — dùng cho tuyến cố định như metro 2A.

## Khổ ra (`width`/`height`)

Mặc định **720×1280**. Thêm `"width": 1080, "height": 1920` vào project JSON để ra **1080×1920 native**.

`template.html` vẽ trên khung thiết kế cố định **720×1280 CSS px** (px tuyệt đối trong CSS và trong
`map.project()` của JS), nên engine **không kéo giãn layout** mà chụp ở `deviceScaleFactor = width/720`:
Chrome vẽ lại ở mực ảnh cao hơn — canvas Maplibre đọc `devicePixelRatio` nên tile render đúng 1080 bề
ngang, chữ/SVG rasterize ở khổ thật. Kết quả là PNG/frame 1080×1920 thật, **không phải phóng to ảnh 720**.
`build.mjs` đọc lại IHDR của frame đầu và **exit 3** nếu sai khổ, nên không có chuyện im lặng ra 720.

- Không khai `width`/`height` → DSF 1 → hành vi cũ **y hệt từng byte** (đã đối chiếu `cmp` 3 frame với bản render trước khi sửa: identical).
- Ảnh hook/photo là asset ngoài: ở 1080×1920 chúng được lấy mẫu ở 1,5× khổ 720 — muốn nét tuyệt đối thì đưa ảnh nguồn ≥ 1080×1920.
- Khổ ra phải giữ 9:16; lệch tỉ lệ thì `build.mjs` exit 2.

```bash
node tools/map-video/build.mjs --config tmp/map-video-1080/property-vanquan/project.json \
  --out tmp/map-video-1080/property-vanquan --audio <…>/audio30.m4a
```

## Bộ màu

`presets/style-dark.js` = style OpenFreeMap "liberty" đã biến đổi offline: bỏ 25 layer nhãn, bỏ raster
và building-3d, đổi màu theo bảng đo từ video tham chiếu (nền `#0c0e11`, nước `#0a1b2d`,
đường 3 cấp `#33414f/#232e3a/#161d26`, toà nhà `#0a0d12` không viền), thu độ dày đường ×0,72.

Muốn bảng màu giấy kem: chép `style-dark.js` → `style-paper.js`, đổi 4 màu gốc, thêm preset vào template.

## Palette FrameJam Style (HM#1, 2026-11-08)

Engine **đọc palette Style** thay vì chỉ mang hex cứng, để đổi Style trong FrameJam là video render ra
đổi màu theo (trước đây kit `property` chỉ có bàn giao palette, renderer không đọc).

Nguồn palette, theo thứ tự:
1. `--style <thư-mục|tệp.css|tệp.json>` (chỉ định tay)
2. `<project>/framejam-style.css`, `<project>/data/framejam-style.css`
3. `<project>/theme.json` / `<project>/data/theme.json` có entry `framejam-*` (`paper`/`ink`/`accent`)

Có nguồn → engine ghi `work/framejam-style.css` (token theo vai trò: `--paper`, `--ink`, `--muted`,
`--accent`, `--accent-light`, `--line-dim`, `--label-*`…) và nhúng SAU `<style>` của template.
Không có nguồn → **không ghi, không nhúng gì**: template dùng `var(--token, <hex gốc>)` nên look cũ
giữ nguyên **từng pixel** (đã đo: byte-identical với bản trước khi sửa).

```bash
# soi palette engine sẽ dùng, chưa render
node tools/map-video/style-palette.mjs --project out/map-video/property-vanquan --engine map
# render 1 frame với Style tối
node tools/map-video/build.mjs --config out/map-video/property-vanquan/project.json \
  --style ~/.framejam/catalog/items/style/midnight-launch --from 300 --to 301 --no-encode
```

- Canvas engine này **luôn tối** (basemap dark). Style sáng được **hoán paper/ink** để chữ vẫn sáng
  đọc được, accent quá tối được nâng sáng (cùng ý `swapPaletteForInverted()` bên `sokinl-ai`).
- Bản đồ nền (`presets/style-dark.js`) **không** đổi theo Style — chỉ lớp chữ/HUD/nhãn/tuyến đổi màu.
- Logic đọc palette dùng chung ở `tools/map-video/style-palette.mjs` (house-review import lại).

## QC tự động (qc.json)

`duration` · `w/h` · `fps` · `bitrate` · `lufs` · `truePeak` · `blackSegments` · `durationOk` · `loudOk`.
Ngưỡng đạt: duration ±0,15s · |LUFS + 14| ≤ 1,0 · không có đoạn đen > 0,4s.

## Điều kiện máy

- Chrome (`/Applications/Google Chrome.app/…`) — CDP tự viết, **không cần Playwright/Puppeteer**.
  Chạy trong môi trường bị chặn sandbox (macOS seatbelt / DSH workspace-write) thì Chrome chết với
  `sandbox initialization failed`; đặt `MAPVIDEO_CHROME_NO_SANDBOX=1` để thêm `--no-sandbox --disable-crashpad`.
- `ffmpeg`/`ffprobe`.
- Mạng cho tile: `tiles.openfreemap.org` (OSM tile gốc bị chặn trên máy này, đừng dùng).
- Font Manrope bản địa (`manrope.css` + 4 woff2) để render tất định, không phụ thuộc Google Fonts.

## Bài học khi dựng

- `--virtual-time-budget` của Chrome **không chờ tile mạng** → phải CDP + `document.title='READY'`.
- Style liberty có 2 layer dùng `fill-pattern` (`landcover_wetland`, `road_area_pattern`):
  đặt `fill-color` vô hiệu, phải xoá pattern, không thì ra vệt sáng rác.
- Nhãn ga phải chống chồng **2 chiều** (x < 190px và y < 52px), chỉ so y sẽ đè nhau.
- Khung kết dùng `map.cameraForBounds` với padding top 300/bottom 380 để tuyến không bị cắt mép
  và chừa vùng an toàn cho HUD.
- Số liệu trên tiêu đề kết phải lấy từ `TOTAL` thật, không hard-code (lệch 12,3 vs 12,6 km là lỗi thấy được).
