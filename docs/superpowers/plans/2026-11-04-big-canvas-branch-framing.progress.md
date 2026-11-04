# Progress — cảnh nhánh big-canvas hết trống nửa dưới

- 04/11 15:26 — chốt phương án A (camera lùi dần) sau khi đo bản v2-cauke: 47s trống 76,5% safe box.
- 04/11 15:31 — `groupX()` + `frameBand()` trong `canvas-world.js`; key đầu/giữa/cuối trong `canvas-scenes.js`.
- 04/11 15:34 — đo snapshot: 49,5s 38→22,5%, 51s 21→7,6% nhưng 53s xấu đi (36%) vì key cuối về muộn.
- 04/11 15:36 — thử ép anchor theo cửa sổ part: hỏng (pen trễ thêm), revert.
- 04/11 15:38 — tìm ra nguyên nhân gốc: `claim()` xếp hàng pen toàn cục, cảnh sau thừa kế tồn đọng (s08 trễ 4,7s).
- 04/11 15:39 — `P.freePen()` đầu mỗi cảnh nhánh: s07 3,5→2,6s, s08 4,7→1,9s, s09 hết cảnh báo.
- 04/11 15:45 — render `out/big-canvas/big-canvas.v3-frame.mp4` (78s), QC PASS 9/9.
- 04/11 15:52 — đo bản thật: 47s 76,5→55,2%; 49,5s 38,1→20,0%; 51s 21,0→21,0%; 53s 36,2→12,4%. Commit `a8aee2b`.

Còn nợ: s07/s08 pen vẫn vượt cửa sổ cảnh (2,6s / 1,9s) → part cuối hiện trễ; muốn hết phải bớt part hoặc nới thời lượng cảnh.
- 04/11 15:58 — `place()` + `setDeadline()` trong `canvas-painter.js`: nét vẽ co lại để kết thúc trong cảnh; hết cảnh báo overrun (0/8 cảnh).
- 04/11 15:59 — render `out/big-canvas/big-canvas.v4-troncanh.mp4`, QC PASS 9/9. Soi 52,8s: v4 có đủ "lời cảm ơn / mã giảm giá / hỏi thăm", v3 thiếu.
- 04/11 20:43 — port 3 file scenes sang `kits/kit-samples-1103/big-canvas`; smoke test 8 node, 0 lỗi console.
