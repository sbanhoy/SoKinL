---
name: sokinl-house-review-9x16
description: >-
  Kit «Review nhà» 9:16 (thay bản cũ 21/12/2026): từ footage tour căn hộ quay tay → video quảng cáo
  ~40 s: chạy → DỪNG HÌNH ở thiết bị → nhãn đánh số chỉ đúng vật, tên phòng serif, kính lúp soi logo,
  thẻ kết giấy kem (tick + CTA + SĐT). Hệ hiệu ứng tap50 (Remotion). Không voice, chỉ nhạc CC0 + SFX.
when_to_use: >-
  Có clip tour nhà/căn hộ/showroom và cần «trình bày thiết bị, tiện nghi cho khách», «làm video quảng cáo căn».
  Không có footage thì không dùng kit này.
---
# sokinl-house-review-9x16: tour căn hộ, dừng hình + nhãn thiết bị

Mẫu gốc: video Diamond Sky (Vạn Phúc City) anh Long duyệt 21/12/2026. Kit cũ (bản đồ neon + số liệu, anh chê xấu)
sao lưu ở `SKILL.md.bak-2112-tour` + `template.bak-2112-tour/`; cái hay giữ lại: giấy kem báo chí, «mỗi số có nguồn + ngày»,
«giá tham khảo + tháng», km/phút từ OSRM → thành **cảnh tuỳ chọn** cuối video, chỉ chiếu khi có nguồn.

## Engine

`<WORKSPACE>/tools/house-review/tour/` (Remotion 4, composition `tour`, 1080×1920, 30 fps). Mọi nội dung ở `project.json`.

```bash
T="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel)}/tools/house-review/tour/scripts"
node $T/tour.mjs grid                                             # 1) qc/luoi-1fps-*.jpg: 1 khung/giây có nhãn giây → mốc từng phòng
node $T/tour.mjs grid --at 9.6+21,24.3+36                          # 2) qc/dung-*.jpg: ảnh dừng có lưới toạ độ 200 px → vx,vy,x,y
node $T/tour.mjs kiem   --config project.json                      # 3) kiểm luật (chạy tự động trước still/render)
node $T/tour.mjs still  --config project.json --out out            # 4) ảnh tĩnh soát + out/still-luoi.jpg
node $T/tour.mjs render --config project.json --out out --ban v1   # 5) MP4 + QC (khung, aac, LUFS −24…−12) + lưới 1 fps
```

Footage: `assets/footage.mp4`; chưa có thì tự lấy video mới nhất trong `assets/raw/` (chỗ Studio lưu file tải lên).
Chữ hook + thẻ kết: `data/storyboard.json` (Studio điền theo đề) ghi đè `hook`/`ket` của project.json.

Ra: `out/<id>.v1.mp4`, `out/<id>.v1.qc.json`, `out/<id>.v1.luoi-*.jpg`. Không ghi đè bản cũ (đổi `--ban vN`).
Lần đầu trên máy mới: `cd tools/house-review/tour && npm install`.

## project.json

```jsonc
{ "id": "diamond-sky", "footage": "footage.mp4", "nhac": "nhac.m4a", "nhacDb": -6,
  "hook": { "kicker": "Căn hộ 2PN · 2WC", "ten": "Diamond Sky.", "phu": "Vạn Phúc City" },
  "canh": [
    { "a": 1.5, "play": 90, "hold": 0 },                                   // cảnh 1 = nền của hook (không dừng)
    { "a": 9.6, "play": 21, "hold": 45, "tieuDe": "Phòng khách.", "whip": true,
      "nhan": [ { "so": 1, "ten": "TV treo tường", "vx": 200, "vy": 800, "x": 560, "y": 640 } ] },
    { "a": 24.3, "play": 36, "hold": 66, "day": 0, "nhan": [ … ],
      "kinh": { "lx": 760, "ly": 1560, "tx": 513, "ty": 1515, "r": 140, "phong": 2.4, "tu": 26 } }  // kính lúp soi logo
  ],
  "viTri": null,   // tuỳ chọn: { tieuDe, nguon: "OSRM …", ngay, diem: [{ ten, km, phut }] } (lấy từ ../geo.mjs)
  "soLieu": null,  // tuỳ chọn: { tieuDe, dong: [{ nhan, giaTri, donVi, nguon, ngay, gia?, thang? }] }
  "ket": { "kicker": "…", "ten": "Diamond Sky.", "ds": ["Hút mùi + lò âm tủ Bosch", …], "cta": "Nhắn ngay để hẹn xem căn.",
           "lienHe": { "nhan": "Liên hệ anh Long", "so": "0933 522 175" } } }
```

- `a` = giây nguồn bắt đầu cảnh; chạy `play` khung rồi dừng `hold` khung. Khung dừng = `a + play/30` (đúng mốc `--at a+play`).
- Pha dừng: đẩy vào 5 % quanh tâm các nhãn (`day`, 0 = đứng yên khi có kính lúp) + chớp kem 6 khung; nhãn vào sau 8 khung, so le 14.
- Nhãn: `vx,vy` = chấm trên vật, `x,y` = đầu ô chữ (ô nằm dưới `y` nếu vật ở trên, ngược lại nằm trên). Ô tự kẹp lề phải.

## Quy trình (theo thứ tự, không nhảy bước)

1. **Đọc footage:** lưới 1 fps → ghi mốc từng phòng, chỗ máy đứng yên nhất để dừng. Footage dọc; ngang sẽ bị cắt giữa.
2. **Brief 1 lần (≤ 3 câu, có mặc định):** tên + SĐT liên hệ, có giá/diện tích kèm nguồn không, xin clip gốc ≥ 1080p.
3. **Dừng hình thay tracking:** mỗi lần dừng ≤ 3 nhãn, ≤ 3 s; 1–3 lần dừng mỗi phòng; tên phòng + `whip` ở lần dừng đầu của phòng.
4. **Đặt nhãn bằng ảnh `--at`:** đọc toạ độ trên lưới, không đoán. Nhãn không đè vùng tên phòng (y < 330).
5. **Sự thật:** chỉ ghi thứ NHÌN THẤY. Hãng chỉ khi phóng to đọc được chữ (crop ảnh dừng, lưu `qc/zoom-*.png`). Không ghi view,
   giá, diện tích, «full nội thất», «cao cấp» khi không có nguồn. Cửa sổ xanh đều tăm tắp = nghi màn LED nhà mẫu.
6. **Nhịp:** hook 3 s tên dự án → từng phòng → (tuỳ chọn: vị trí, số liệu) → thẻ kết. ~40 s. SFX ≤ 1/sự kiện.
7. **Soát trước render:** `still` chụp ĐẦU cảnh +2 (chữ phải đang vào, chưa đủ), lúc dừng +8, CUỐI dừng, nửa đầu thẻ kết.
8. **Render → soi lưới → giao.** Trong xưởng: render qua phiếu DSH, Gem chấm trước khi gửi anh.

## Luật nội dung (giữ từ kit cũ, bắt buộc)

1. Mỗi số trên hình có **nguồn + ngày** (`soLieu.dong[].nguon/ngay`), thiếu thì `kiem` chặn và cảnh không chiếu.
2. Giá luôn ghi **«giá tham khảo»** + tháng (`gia: true` cần `nhan` chứa «tham khảo» + `thang`), không viết như báo giá chào bán.
3. Km/phút lấy từ **OSRM** (`node ../geo.mjs --config map.json` → `map-spokes.json` → chép `km`, `minutes` vào `viTri.diem`),
   không lấy số «chim bay» của bài báo (BV Hạnh Phúc: 1,4 km thẳng nhưng 5,9 km đường bộ).
4. Không bịa tiện ích, tiến độ, pháp lý.

## Bài học kỹ thuật

- Chữ tap50 (`ChuTieuDe`, `ChuThan`) đọc `useCurrentFrame()` → mỗi cảnh một `<Sequence>` (Tour.tsx đã làm). Truyền khung cục bộ
  bằng tay là lỗi v1: tiêu đề hiện sẵn, CTA hiện trước danh sách. Kiểm: ảnh `c*-dau` phải thấy chữ đang vào.
- ffmpeg máy xưởng không có `drawtext` → chữ trên ảnh soát vẽ bằng PIL (`grid.py`).
- Footage chỉ liên kết cứng vào `.tour-public/` lúc render (không chép 30 MB); `.tour-public/` có thể xoá.

**`"mau": true` trong project.json** = chưa đặt nhãn: engine tự chia cảnh đều, KHÔNG chiếu nhãn/tên phòng của mẫu lên footage khác. Đặt `canh[]` xong thì xoá dòng này để nhãn hiện.
