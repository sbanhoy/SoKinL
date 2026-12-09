---
name: agentvid-house-review-9x16
description: >-
  Kit video 9:16 dài 30-40 giây review một dự án hoặc căn nhà cụ thể: hook, bản đồ neon tuyến thật
  kèm km/phút, số liệu, tiện ích, giá và tỷ suất. Bố cục báo chí (giấy kem, số lớn), đoạn bản đồ
  dùng style tối của map-video. Chỉ nhạc nền, không voice, không caption SRT.
when_to_use: >-
  Dùng khi cần review chung cư hoặc nhà phố để bán, trả lời "có đáng mua không", hoặc so sánh
  giá với vị trí và pháp lý.
---
# agentvid-house-review-9x16 — Kit "Review nhà" (9:16, 30–40s)

Video review **một dự án/căn nhà cụ thể**: hook → **bản đồ neon tuyến thật (km/phút)** → số liệu →
tiện ích → giá + tỷ suất. Bố cục báo chí (giấy kem, số lớn), đoạn bản đồ dùng style tối của map-video
(học từ Reelcrew). Chỉ nhạc nền, không voice, không caption SRT.

Dùng khi: review chung cư/nhà phố để bán, "có đáng mua không", so sánh giá–vị trí–pháp lý.

## Engine

`<WORKSPACE>/tools/house-review/build.mjs` — HTML composition → Chrome headless (CDP) chụp từng
frame tất định → ffmpeg → QC. Font Manrope bản địa (lấy từ `tools/map-video/`), không cần mạng.

```bash
node ../tools/house-review/geo.mjs --config map.json                                   # toạ độ + tuyến (OSRM)
node ../tools/house-review/build.mjs --config project.json --out out                    # full
node ../tools/house-review/build.mjs --config project.json --out out --from 0 --to 150 --no-encode  # dựng thử
node ../tools/house-review/build.mjs --config project.json --out out --no-render --qc   # chỉ QC
```

Ra: `out/<id>.mp4` (720×1280, 30fps) · `out/poster.jpg` · `out/qc.json` · `out/frames/`.

## 6 cảnh (mốc giây mặc định, đổi qua `timing`)

| Cảnh | Giây (mặc định 36s) | Nội dung |
|---|---|---|
| hook | 0 – 3,6 | tên dự án + giá mồi + foot nguồn |
| **map** | 3,6 – 19,6 | bản đồ tối, tuyến neon vẽ dần tới từng tiện ích, nhãn + km/phút |
| stats | 19,6 – 24,3 | 4 con số quy mô |
| chips | 24,3 – 28,2 | tiện ích nội khu |
| price | 28,2 – 32,8 | giá/m², giá căn, tiền thuê, tỷ suất |
| outro | 32,8 – hết | 3 dòng tóm + CTA + credit nguồn |

## Bản đồ (map.json → map-spokes.json)

```jsonc
{ "origin": { "label": "Sunview Town", "coord": [106.72739, 10.86546] },
  "profile": "driving",
  "stops": [ { "label": "Chợ đầu mối Thủ Đức", "coord": [106.72805, 10.86995] },
             { "label": "Sân bay Tân Sơn Nhất", "q": "Sân bay quốc tế Tân Sơn Nhất" } ] }
```

- `coord` thì dùng luôn; chỉ có `q` thì geocode bằng **Photon** (Nominatim bị chặn DNS trên máy này).
- `geo.mjs` gọi **OSRM** lấy km + phút + hình tuyến thật → `map-spokes.json`; build đọc file này.
- Project.json trỏ `"mapSpokes": "map-spokes.json"` và đặt tiêu đề ở `scenes.map`.
- Nhãn chỉ hiện **1 điểm đang vẽ**, bám theo đầu tuyến, tự chừa lề theo bề ngang nhãn.

## Luật nội dung (bắt buộc)

1. **Mỗi số trên hình phải có nguồn + ngày truy cập** trong `sources` và ở credit cảnh kết.
2. Giá luôn ghi **"giá tham khảo"** + tháng; không viết như báo giá chào bán.
3. Tỷ suất thuê: tính `thuê×12 ÷ giá bán`, ghi rõ công thức ngay trên hình.
4. Không bịa tiện ích/tiến độ; chỉ dùng cái chủ đầu tư hoặc sàn công bố.
5. Ảnh (nếu dùng): chỉ ảnh có quyền; ảnh AI phải có dòng disclosure.

## Bài học kỹ thuật

- **Km/phút phải từ OSRM**, không bê số "chim bay" của bài báo — chênh rất lớn (BV Hạnh Phúc: 1,4 km
  thẳng nhưng 5,9 km đường bộ vì vướng sông).
- Photon: `lang=vi` **không** được hỗ trợ (trả lỗi), bỏ tham số đó; phải lọc theo `properties.country`.
- Geocode sai rất dễ lọt (Trường Tam Bình ra tận 6 km): luôn soát `coord` trong `map-spokes.json`
  và kiểm tra km có hợp lý không trước khi render.

- Tiêu đề hook 2 dòng: dòng 2 phải nhỏ hơn + cách dòng ≥ 24px, nếu không **dấu huyền của chữ "Ò"
  sẽ nằm lọt dưới đáy chữ dòng trên** và bị đọc thành dấu nặng (lỗi gặp thật 2026-11-01).
- Nền giấy kem nén rất tốt → bitrate ~0,6 Mbps vẫn nét; đừng tăng CRF.
- QC ngưỡng: duration ±0,2s · |LUFS + 14| ≤ 1,5 · không đoạn đen > 0,4s.
