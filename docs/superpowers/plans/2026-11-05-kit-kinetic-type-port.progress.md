# Progress — port kit kinetic-type (P1)

Trạng thái: XONG (05/11 22:05). Native execution, không qua worker.

| Task | Kết quả |
|---|---|
| 1 Khung kit + dữ liệu | `kits/kit-kinetic-type/` dựng từ khung beat-motion; theme 3 style, storyboard 5 cảnh, timeline-config 15s |
| 2 Nhạc CC0 | `synth-bed.mjs` + `data/synth-score.json` → 15,00s 96 BPM; mix −14 LUFS, TP −2,5 |
| 3 5 cảnh + 3 style | 5 renderer + CSS 3 style; `hyperframes check` PASS (0 error) |
| 4 Render + QC | `renders/master-9x16.mp4` 1080×1920 30fps 15,0s, −14 LUFS, 0 black frame, 1m52s |
| 5 Mở trong studio | 3 POST `/api/projects` = 201; studio trả 39 kit; theme-gate 40/40 PASS; power-gate PASS; impeccable PASS |

Lỗi đã gặp và cách sửa: `.npmrc cache=/tmp/npmcache` (npm cache root-owned), thiếu `tl.set(autoAlpha 1,start)`
làm cảnh 2–5 vô hình, `color: transparent` + chồng chữ bị `hyperframes check` chặn, số 330px tràn khung vì
gộp hậu tố vào cùng span.
