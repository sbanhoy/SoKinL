# Progress — ba kit G3 (system-decode → whiteboard-draw → beat-motion)

Thực thi inline (executing-plans), chat `session-21f8b2b4`, 2026-11-04.

| Task | Trạng thái | Bằng chứng |
|---|---|---|
| 1. system-decode — khung + dữ liệu | xong | `kits/kit-system-decode/data/*`, `PLAYBOOK.md` |
| 2. system-decode — hình | xong | `scenes/system-decode-scenes.js`, `system-decode.css` (soi 8 khung bằng vision, sửa 2 lần: chữ đè khối, phụ đề che trạm 05) |
| 3. system-decode — render + golive | xong | `out/system-decode/master-9x16.mp4` (60s, −14,2 LUFS, TP −2,4), `qc.json` pass, thumb, `golive-kit` #34 |
| 4. whiteboard-draw — renderer SVG stroke | xong | `scenes/whiteboard-scenes.js` (stroke-dashoffset, neo `when:[dòng,chờ]`), `whiteboard.css` |
| 5. whiteboard-draw — render + golive | xong | `out/whiteboard-draw/master-9x16.mp4` (51s), `qc.json` pass sau khi thêm nhịp thở khung (freeze 2 lần đầu), thumb, `golive-kit` #40 |
| 6. beat-motion — lưới beat | xong | `scripts/build-beats.mjs` (audio chỉ nhạc, 2-pass loudnorm), `data/storyboard.json` 6 cue |
| 7. beat-motion — render + golive | xong | `out/beat-motion/master-9x16.mp4` (30s, 92 BPM), `qc.json` pass, thumb, `golive-kit` #36 |
| 8. chốt phiên | xong | handoff `HANDOFF-session-21f8b2b4-*.md` |

Kiểm cuối: `theme-gate --strict` PASS (40/40 G0+G1, còn 11 kit thiếu G3), `KITS` = 29,
`self-test-kits.mjs` 22/22 PASS.

Lỗi đã gặp và đã sửa (ghi để chat sau không lặp):
1. Sửa `data/storyboard.json` mà không chạy lại `build-timeline` → snapshot/render vẫn ra hình cũ (storyboard được inject vào `index.html`).
2. Nhạc `bgm.flac` copy từ kit khác dài 65s → beat-motion render ra 65s, fail gate duration. Phải chạy `arrange-music.mjs` cho từng kit.
3. Ảnh bảng trắng giữ hình 2,4s không đổi pixel → qc `noFrozenFrames` FAIL; thêm nhịp thở khung (`#wb-breath` scale 1→1,012 yoyo 0,9s) mới qua.
4. `#wb-brand` opacity 0,42 trên giấy trắng = 2,47:1 → `hyperframes check` chặn (cần ≥ 3:1).
