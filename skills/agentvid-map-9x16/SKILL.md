---
name: agentvid-map-9x16
description: Video bản đồ tuyến 9:16 (look dark-neon) từ danh sách ga/điểm dừng — bản đồ tối không nhãn, tuyến neon vẽ dần, nhãn ga, HUD GA/KM/PHÚT, hook ảnh AI có disclosure, chuẩn −14 LUFS.
---

# agentvid-map-9x16 — kit bản đồ tuyến

Kit dựng video bản đồ dọc 9:16 (720×1280, 30fps) từ **danh sách ga/điểm dừng**.
Engine thật nằm ở `tools/map-video/` của workspace (không nằm trong skill này).

## Dùng trong studio

Chọn kit **Bản đồ tuyến** → đặt slug → studio copy `template/` thành project rồi chạy các bước:

1. `route` — dựng `data.js` + trang render (không render frame)
2. `render` — 1.080 frame PNG (≈8 phút trên Mac mini)
3. `encode` — ghép MP4 + nhạc + QC loudness/black

## Sửa tuyến

Mở `project.json` trong project:

```jsonc
"title": { "kicker": "TUYẾN METRO 2A", "line1": "CÁT LINH", "line2": "YÊN NGHĨA" },
"travel": { "start": 3.9, "end": 31.4 },
"minutes": 23,
"route": { "corridor": [[lon,lat], …] },   // hoặc { "waypoints": [...] } → OSRM
"stations": [ { "name": "Cát Linh", "km": 0, "coord": [105.8273, 21.0291] }, … ]
```

- `stations[].km` = km tích luỹ thật (dùng cho HUD + nhãn). Thiếu `km` thì chia đều.
- Thiếu `coord` thì suy từ `km` trên tuyến.
- `route.waypoints` gọi OSRM công khai (cần mạng); `corridor` dùng tuyến dựng sẵn (offline).

## Luật cứng của kit

- **Không bao giờ** hard-code số km/phút trên tiêu đề: luôn lấy từ `TOTAL` của tuyến.
- Ảnh hook phải có dòng `hook.disclosure` (vd "VIDEO DEMO · ẢNH TẠO BẰNG AI") — không giả ảnh thật.
- Nhãn ga chỉ hiện **ga sắp tới**, ẩn ga đã qua, để không lệch với tiêu đề.
- HUD phải nằm trên vùng an toàn (đáy ≥ 230px) vì UI TikTok/Reels che.
- QC đạt mới giao: `durationOk` + `loudOk` = true, không đoạn đen > 0,4s.

## Giới hạn đã biết

- Chỉ có bảng màu tối (dark-neon). Nền giấy kem chưa làm.
- Hook là ảnh tĩnh đẩy máy; muốn tàu chạy phải quay hoặc video AI.
- 819 MB frame PNG mỗi lần render — xoá `frames/` sau khi giao nếu không cần re-encode.
