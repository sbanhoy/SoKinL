# Plan — cảnh nhánh big-canvas hết trống nửa dưới (04/11/2026)

Thi công theo design `docs/superpowers/specs/2026-11-04-big-canvas-branch-framing-design.md`.
Phạm vi ghi: `demo/qd-1104/bc-demo/scenes/`, `out/big-canvas/`, `docs/`.

## Bước

- [x] 1. `canvas-world.js`: tách `groupX()`, thêm `frameBand()`, export cả hai.
- [x] 2. `canvas-scenes.js` nhánh `fit`: key đầu canh `ring + part đang vẽ` (cap 1,55), key giữa (1,35), key cuối về cả cụm.
- [x] 3. Tìm nguyên nhân gốc thứ hai: pen vượt cửa sổ cảnh do `claim()` xếp hàng toàn cục, cảnh sau thừa kế tồn đọng →
      `P.freePen()` đầu mỗi cảnh nhánh.
- [x] 4. Đo lại bằng snapshot: 47s 76→55%, 49,5s 38→20%, 51s 21→21%, 53s 16→12% safe box trống.
- [x] 5. Render `out/big-canvas/big-canvas.v3-frame.mp4` + QC 9/9.
- [x] 6. Soi 3 khung bằng vision; cập nhật `docs/F7-QUALITY-DEBT.json`; commit; handoff.

- [x] 7. Deadline theo cảnh trong `canvas-painter.js` (`place()` + `setDeadline()`): nét vẽ cuối kết thúc trước khi cắt cảnh.
- [x] 8. Port 3 file scenes sang `kits/kit-samples-1103/big-canvas`, smoke test 8 node, 0 lỗi.
- [x] 9. Render `big-canvas.v4-troncanh.mp4`, QC 9/9; soi 52,8 s thấy đủ 3 chip cuối (v3 thiếu).

## Verify

```
node tools/kit-gate/qc-kit.mjs out/big-canvas/big-canvas.v4-troncanh.mp4 --kit big-canvas
node tools/kit-gate/theme-gate.mjs --strict
node tools/plan-gate.mjs
```
