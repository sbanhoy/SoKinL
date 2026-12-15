# Task: F7-REDO — big-canvas bản v2 (sửa chất lượng, không phải sửa QC)

<!-- meta
mode=accept-edits
effort=
model=
timeout_min=75
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=out/big-canvas/**
write_scope=kits/kit-samples-1103/big-canvas/**
qc=node tools/kit-gate/qc-kit.mjs out/big-canvas/big-canvas.v2-redo.mp4 --kit big-canvas
-->

## Vì sao có task này

Anh Long xem `out/big-canvas/big-canvas.v1-sample.mp4` (50s, QC pass) và kết luận **chất lượng không bằng bản cũ**,
chấp nhận skip nhưng phải sửa lại sau. Ghi chú đầy đủ: `docs/F7-QUALITY-DEBT.md`.

Bản v1 pass `qc-kit` 9/9 nên **đừng sửa để QC xanh hơn** — cái cần sửa là nội dung nhìn/nghe.

## Việc phải làm (theo thứ tự)

1. **Sửa `text_occluded` ở gốc.** `npx --yes hyperframes@0.8.75 check` báo chữ "Kênh bán" bị ảnh pen-art che
   ở 13,89–19,44s. Đã thử hạ `#pen` z-index 20→1 và nâng z-index chữ: **không hết**. Lần này sửa bố cục cảnh
   (`scenes/canvas-*`, vị trí node/part của cảnh `s02-web` trong `data/storyboard.json`) để chữ không nằm dưới ảnh.
   Điều kiện xong: `check` ra **0 error** và **không còn dòng `text_occluded`** cho cảnh này.
2. **Voiceover có nhấn nhá.** Bản v1 dùng VieNeu một take rồi cắt theo cảnh. Chạy lại `generate-voiceover.mjs`
   (có thể `--per-scene` cho 2–3 cảnh cần nhấn), giữ tổng 45–50s.
3. **Nhạc có drop.** Bản v1 dùng bed synth đều 19 bars. Dùng `compose-synth-music.mjs --force` để nó chọn lại tempo
   và đặt drop đúng cảnh `climax`, hoặc `arrange-music.mjs` nếu có track thật.
4. Render: `npx --yes hyperframes@0.8.75 render --quality high --output out/big-canvas.v2-redo.mp4`
   (chạy bằng background job của DSH, **không** `nohup` trần — render sẽ tự huỷ khi tiến trình cha chết).
5. `qc-kit` file `.v2-redo.mp4` phải pass 9/9. **Không ghi đè** `big-canvas.v1-sample.mp4`; bản v1 giữ để so.

## Acceptance

- [ ] `hyperframes check`: 0 error, không còn `text_occluded` với "Kênh bán".
- [ ] `out/big-canvas/big-canvas.v2-redo.mp4`: 1080×1920, 30/1, 45–55s, có audio; `qc-kit` pass 9/9.
- [ ] Bản v1 vẫn còn nguyên (không ghi đè).
- [ ] `RESULT.md` ghi rõ: khác bản v1 ở đâu (chữ/bố cục, voice, nhạc) + 1 ảnh chụp cảnh đã sửa.

## Dừng khi

- `check` vẫn còn `text_occluded` sau 2 vòng sửa bố cục → ghi rõ toạ độ/nguyên nhân vào `RESULT.md`, đừng đốt thêm vòng.
- Không có nhạc/voice mới sau 1 vòng → giữ nguyên v1 và báo `blocked`.
