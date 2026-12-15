# Kit giải thích vấn đề cuộc sống (9:16) — `life-problem`

Video 40–70 giây giải thích **một vấn đề ai cũng gặp nhưng ít ai hiểu cơ chế** (hạ tầng, quy hoạch, tiền, phí, giấy tờ, dịch vụ công) bằng **bản đồ/sơ đồ dựng lại + một con số gây bất ngờ + một câu chốt dạy cách đọc sự thật**.

Chuẩn tham chiếu: kênh `@vis.giuxe` (TikTok) — dạng "bản đồ 3D ban đêm + thẻ tiêu đề + đố số + cơ chế", đạt 24k–258k view cho các tập hạ tầng Sài Gòn.
Bản dựng mẫu của kit: `out/metro-1-14-ga/master.mp4` (39,6 s, chủ đề metro số 1).

---

## 1. Khi nào dùng — và khi nào KHÔNG

**Dùng khi** thoả cả 3:

1. Có **một sự thật đo được** mà người thường hiểu sai (số ga, số km, số tầng, mức phí, thời gian chờ…).
2. Sự thật đó **giải thích được bằng hình không gian**: tuyến, bản đồ, mặt cắt, sơ đồ vùng, chênh lệch giữa hai khu.
3. Người xem **tự rút ra được một câu chốt** dùng lại được cho vấn đề khác ("đếm ga là biết tuyến phục vụ ai").

**KHÔNG dùng** (đi kit khác, xem `sokinl-video`):

| Nội dung | Kit đúng |
|---|---|
| Tin/khái niệm công nghệ trên bảng vẽ | `tech-brief` |
| Chọn 1 trong 3–4 lựa chọn cùng trục | `option-compare` |
| Quy trình 3 bước bán giải pháp AI | `explainer` |
| Bẻ tin sai có nguồn (myth vs fact) | `sokinl-custom-formats` → `formats/mythfact` |
| Bán sản phẩm/địa ốc cụ thể | `farm-market` / `product-promo` / `property` |

**Luật tách (G2):** kit này khác `tech-brief` ở chỗ *đối tượng là đời sống/không gian thật, không phải sản phẩm công nghệ*; khác `explainer` ở chỗ *không dạy quy trình, mà bóc cơ chế đằng sau một hiện tượng*; khác `option-compare` ở chỗ *không chọn hộ người xem, mà cho họ công cụ đọc*. Nếu chủ đề không có yếu tố không gian/số đo → dùng `explainer`.

---

## 2. Input tối thiểu

| Cần | Ghi chú |
|---|---|
| 1 câu "sự thật gây khó chịu" | vd: "50 km mà chỉ 2 ga" |
| ≥ 2 con số có nguồn | `facts.md` bắt buộc: số · nguồn URL · ngày truy cập |
| 1 cơ chế giải thích được | vd: ga dày = gom khách; ga ngầm đắt hơn |
| 1 câu chốt dùng lại được | vd: "đếm ga là biết tuyến phục vụ ai" |
| (tuỳ chọn) ảnh/bản đồ thật | nếu có, dùng làm texture nền; không có thì engine vẽ bản đồ minh hoạ |

Không cần ảnh, không cần người dẫn, không cần footage.

---

## 3. Khuôn script — 6 nhịp, 40–70 giây

| # | Nhịp | Việc phải làm | Độ dài |
|---|---|---|---|
| 1 | **SỐC** | Nêu sự thật + một câu đố ("đố bạn có mấy ga?") | 4–6 s |
| 2 | **SỐ** | Trả lời bằng con số, kèm đơn vị và mốc so sánh | 4–6 s |
| 3 | **LỆCH** | Đặt hai con số cạnh nhau cho thấy chênh lệch (3 ngầm vs 11 trên cao) | 5–7 s |
| 4 | **CƠ CHẾ** | Giải thích *vì sao* lại như vậy, bằng mặt cắt/sơ đồ | 5–7 s |
| 5 | **AI CHỊU** | Chỉ ra ai được lợi, ai bị bỏ lại (khu ở giữa, người đi bộ…) | 4–6 s |
| 6 | **CHỐT** | Một câu dạy cách tự đọc vấn đề, không kêu gọi bẩn | 3–5 s |

Giọng: nam, kể chuyện, hơi cà khịa, **không lên gân**, không từ ngữ kiểu "các bạn ơi". Câu ngắn 8–15 từ. Không đọc số điện thoại/địa chỉ pháp lý.

---

## 4. Ngữ pháp hình (7 loại beat)

Một look duy nhất: **bản đồ đêm + tuyến vẽ dần + banner tiêu đề + thẻ số liệu**. Không đổi look giữa các beat.

| Loại | Khi dùng | Thành phần |
|---|---|---|
| `hook-map` | Nhịp 1 | bản đồ nền, tuyến mới vẽ 30–40%, dấu `?` cỡ lớn |
| `so-ga` / `lệch` | Nhịp 2–3 | 1–2 pill số liệu + mũi tên chỉ vào tuyến, chấm ga hiện dần |
| `cutaway` | Nhịp 4 | mặt cắt lòng đất: mặt đường + 3 tầng địa chất + hộp ga ngầm + thước đo |
| `station-labels` | Nhịp 5 | nhãn tên ga nối bằng đường dóng, không cắt chéo nhau |
| `map-zoom` | chuyển vùng | camera pan/zoom, ga hiện dần |
| `compare` | so 2 kiểu tuyến | 2 pill đối lập (ga dày / ga thưa), không dùng bảng |
| `punch` | Nhịp 6 | chữ lớn 2 dòng + nền mờ 68% + mascot |

**Luật caption (bắt buộc, đã cài trong `engine/build.mjs`):** cụm ≤ 6 từ, và **không được cắt** khi: (a) từ cuối là từ nối (`và, của, là, tới, trong, ra, phẩy…`); (b) từ kế tiếp là giới từ/đơn vị (`trên, dưới, cây, km, ga, phút…`); (c) cắt sẽ chẻ đôi cụm riêng/đơn vị (`Suối Tiên`, `Bến Thành`, `cây số`, `phẩy bốn`). Muốn thêm cụm bảo vệ → thêm vào `PROTECT` trong `engine/build.mjs`.

**Luật hình cứng:**

- Banner đỉnh **một dòng**, chữ HOA, tự thu cỡ khi dài (68→42 px), tab phải ≤ 5 ký tự.
- Caption 2–5 từ/cụm, đặt ở 1452 px, **không che banner, pill, mascot**.
- Vùng an toàn: trên 300 px (banner), dưới 1650 px, phải 150 px (né cụm nút TikTok).
- Mọi hình là **minh hoạ dựng lại** → chip `HÌNH MINH HOẠ — KHÔNG PHẢI BẢN ĐỒ THẬT` hiện suốt video.
- Mỗi beat 1 thông điệp. Quá 2 pill trên màn hình là sai.

---

## 5. Chữ & sự thật

- Mọi số trên hình **phải có dòng trong `facts.md`** (số · nguồn · ngày). Không có nguồn → bỏ số, đổi sang mô tả.
- Cấm: bịa số, làm tròn theo hướng giật gân, quy kết cá nhân/tổ chức, hứa hẹn chính sách.
- Được: nói "trung bình", "xấp xỉ", "theo quy hoạch", "giai đoạn đầu".
- Nếu nguồn mâu thuẫn: nêu khoảng ("19,7 km theo Wikipedia; báo chí hay ghi 'gần 20 km'").
- Video đụng chuyện đang kiện/đang quy hoạch chưa duyệt → thêm chữ "theo hồ sơ công bố" trên hình.

---

## 5b. Engine 3D thật (`engine3/`) — bản chuẩn từ 2026-11-01

`engine/` = bản SVG (giữ làm fallback nhanh, không có bản đồ thật).
`engine3/` = **bản chính**: three.js + ảnh vệ tinh ESRI ghép theo tile + footprint OSM extrude + hình học tuyến thật.

```bash
node engine3/fetch-assets.mjs                 # tải tile vệ tinh + OSM (có cache, ~1 phút)
node engine3/build3.mjs --scene data/scene-metro.json --timeline out/<id>/timeline.json
node engine3/preview3.mjs --out out/<id>      # soi 1 frame/beat
node engine3/render3.mjs --out out/<id>       # ~6 phút cho 40 s
node engine/qc.mjs --out out/<id>
```

Quy tắc hình của engine3: **cảnh cận = mô hình "clay" trắng + bóng đổ** (`style: "clay"`), **cảnh viễn thám = ảnh vệ tinh** (`style` bỏ trống) — giống cách video mẫu đổi chất liệu theo độ cao. Nhãn ga **chiếu toạ độ 3D → màn hình** mỗi frame, tự lật bên khi sát mép phải.
Teardown kỹ thuật đối chiếu mẫu: `docs/TEARDOWN-vis-giuxe.md`.

## 6. Chạy kit (3 lệnh)

```bash
cd kit-life-problem-9x16

# 1. Dựng timeline + giọng đọc 1 take + caption
node engine/build.mjs --script data/sample-metro.json

# 2. Soi bố cục trước khi render (Gate B nhanh)
node engine/preview.mjs --out out/metro-1-14-ga --per-beat 2

# 3. Render master + QC
node engine/render.mjs --out out/metro-1-14-ga --fps 30
node engine/qc.mjs --out out/metro-1-14-ga
```

Dự án mới = copy `data/sample-metro.json` → sửa `say`, `banner`, `camera`, `annotations`. Không sửa `theme.json` giữa các video cùng chiến dịch.

**Một take giọng:** luôn synth nguyên script một lần (`build.mjs` làm sẵn). Synth từng beat sẽ lệch giọng — kit khác đã trả giá.

---

## 6b. Đặt tên file giao (bắt buộc — mỗi chat một tên)

```
<kit>-<chủ-đề>-<chatid8>-<ddmmyy>-v<N>.mp4
vd: life-problem-metro-dab17194-011126-v3.mp4
```
- `chatid8` = 8 ký tự đầu `DSH_SESSION_ID` (bỏ tiền tố `session-`) → nhìn tên là biết chat nào.
- `ddmmyy` = ngày render; `v<N>` = số vòng sửa trong chat.
- Kèm cặp: `...-v<N>-poster.jpg`, `...-v<N>-sheet.jpg` (contact sheet), `qc.json`, `qc-report.txt`.
- KHÔNG giao file tên `master.mp4` / `master-9x16.mp4` ra ngoài kit; trong `out/<id>/` của engine thì giữ `master.mp4` cho script.

## 7. Gate A/B/C

| Gate | Kiểm gì | Cách |
|---|---|---|
| **A — nội dung** | Số có nguồn, nhịp 6 bước, câu chốt dùng lại được, không claim cấm | đọc `facts.md` + `timeline.json` |
| **B — hình** | Ảnh chụp từng beat: chữ không tràn, không đè, đọc được trên mobile | `preview.mjs` → soi `preview/sheet.jpg` |
| **C — master** | 1080×1920, 30 fps, −14 LUFS, TP ≤ −1, không khung đen, độ dài 30–75 s | `qc.mjs` → `qc.json` |

Không render khi A/B chưa pass. Không stamp gate hộ người khác.

---

## 8. Lỗi hay gặp

1. **Banner dài quá 22 ký tự** → tự thu cỡ nhưng vẫn chật: viết lại ngắn hơn, đừng tăng khung.
2. **Pill đè lên tuyến/ga** → đặt pill ở vùng trống bên trái, dùng `arrow` trỏ vào tuyến.
3. **Nhãn ga tràn mép phải** → giảm `dx`, viết tắt tên ga ("NHÀ HÁT TP"), hoặc giảm zoom `camera.s`.
4. **Cắt lớp bị lẫn bản đồ phía trên** → beat `mode: "cutaway"` tự làm mờ world; nếu vẫn thấy, tăng `earthH`.
5. **Beat lệch tiếng** → `build.mjs` cắt mốc theo word-timing; nếu script có nhiều số, viết số bằng chữ trong `say` ("mười bốn ga") để mốc khớp.
6. **Chữ to (punch) đè tuyến** → bật `dimWorld: true` cho beat đó.
7. **Caption không khớp** → caption lấy từ `vo.words.json`; sửa cách đọc thì chạy lại `build.mjs`, đừng sửa tay `timeline.json`.

---

## 9. Cấu trúc

```
kit-life-problem-9x16/
├── SKILL.md                 ← file này
├── theme.json               ← màu/font/banner variant/độ dài
├── data/sample-metro.json   ← script mẫu (sửa file này cho dự án mới)
├── engine/
│   ├── build.mjs            ← script.json → voice 1 take → timeline + caption
│   ├── preview.mjs          ← snapshot từng beat → contact sheet
│   ├── render.mjs           ← Chrome (puppeteer-core) → PNG frames → MP4
│   ├── qc.mjs               ← QC cứng → qc.json
│   ├── template.html / styles.css / app.js   ← look & motion (hàm của thời gian)
│   └── _data.js             ← dữ liệu sinh tự động, ĐỪNG sửa tay
├── assets/fonts/            ← Be Vietnam Pro 800/600, JetBrains Mono 700 (OFL)
└── out/<id>/                ← master.mp4, poster.jpg, captions.srt, qc.json, timeline.json
```

Engine render bằng **Chrome headless + ffmpeg**, không cần Remotion/Hypit. Mọi chuyển động là hàm của `T` → render lại cho ra đúng frame cũ (tái lập được).

---

## 10. Brand & license

- Brand mặc định SoKinL AI (`sokinl-brand/brand.default.json`); đổi khách bằng sửa `theme.json` (màu `accent`, `cream`) — không đổi cấu trúc.
- Font OFL (`assets/fonts/*-OFL.txt`), nhạc: kit **không dùng nhạc nền mặc định** — nếu thêm, phải có license và ghi vào `MUSIC-LICENSE.md`, mức −22 dB dưới giọng.
- Hình bản đồ do engine vẽ (không phải ảnh vệ tinh, không vi phạm bản quyền bản đồ) — nhưng vì vậy **bắt buộc** chip minh hoạ.
