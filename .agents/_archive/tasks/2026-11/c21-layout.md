# Task: bố cục v2 kit tech khi bảng MỎNG (2 mục) — gom vào giữa, phóng to; bảng đầy đặn giữ nguyên

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=45
risk=normal
approved_by=anh Long ("Làm vòng bố cục" — 15/11/2026)
approved_at=2026-11-15T08:00+07:00
resource=light
subagents=no
write_scope=sokinl-core/engines/motion/overlays/tech/tb-scenes.css
write_scope=sokinl-core/engines/motion/overlays/tech/tb-base.css
write_scope=sokinl-core/engines/motion/overlays/tech/scenes/tb-dom.js
write_scope=sokinl-core/engines/motion/overlays/tech/scenes/tb-scene-tree-stack.js
write_scope=sokinl-core/engines/motion/overlays/OVERLAYS.md
write_scope=.agents/runs/c21-layout/**
qc=node tools/studio-ci/checks/check-overlays4.mjs
qc=node tools/studio-ci/checks/check-apply-core.mjs
-->
<!-- check-overlays3 KHÔNG nằm trong qc: mốc 15/11 đã đỏ sẵn 1 lỗi phán đoán ảnh của vòng 2 (phụ đề "bị cắt mép" trên lưới nhỏ). Claude tự chạy lại để so mốc. -->


## LUẬT LÀM VIỆC (bắt buộc — phiên dài suy nghĩ 1 lượt quá lâu sẽ chạm trần token và chết)
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ CHẠY lệnh qc, đọc dòng `FAIL` (mỗi dòng có số đo).
- Mỗi lượt nghĩ ngắn rồi gọi công cụ. Mỗi Edit sửa 1 khối CSS / 1 hàm. Không viết lại cả file.
- Sửa xong 1 nhóm cảnh thì chạy `node tools/studio-ci/checks/check-overlays4.mjs` (~1 phút).

## Bối cảnh (Claude đo 15/11)
Sau Đợt 2C, LLM viết bảng tech MỎNG: 2 mục, ít khi có chân (chips/note/source). Project mẫu `kits/fixture-tech-sparse-9x16` tái hiện đúng kiểu đó (KHÔNG sửa project này). Lớp phủ v2 (`sokinl-core/engines/motion/overlays/tech/`) được chỉnh ở vòng 1–3 cho bảng ĐẦY ĐẶN (mẫu gốc `kits/tech-brief-wifi7-9x16`: header + 4 mục + chân), nên với bảng mỏng:
- `tb-scenes.css` `.tb-col { justify-content: space-between }` (và `.tb-compare > .tb-ccol { height:100%; justify-content: space-between }`, `.tb-bars { justify-content: space-between }`) đẩy mục đầu lên đỉnh, mục cuối xuống đáy → giữa bảng trống 444–822 px ở bars, compare, stat, flow 2 bước.
- stack 2 dòng dồn ở đỉnh (tâm khối y546), nửa dưới trống.
- ô flow `.tb-step .card { width: 560px }` hẹp, lệch trái.
Bộ kiểm hiện báo 6 FAIL đúng các chỗ trên. Sơ đồ cây (tree) và flow 3 bước đang ổn — giữ.

## Việc phải làm
1. Thêm **chế độ bảng mỏng** chỉ áp khi ít mục (vd ≤ 2 mục chính và không có chân): đặt class (vd `.few`) trong `tb-dom.js` lúc dựng cảnh theo số mục, hoặc dùng `:has()` đếm phần tử. Bảng đầy đặn KHÔNG đổi (bộ kiểm phần B so với mẫu gốc).
2. Trong chế độ mỏng: gom nhóm nội dung vào giữa bảng (`justify-content: center` + `gap` vừa phải), phóng to mục cho đầy: dòng stack cao hơn/chữ to hơn, ô flow rộng gần hết bề ngang (~860–900 px) và cao hơn, ô compare to hơn, cụm stat (nhãn + số lớn) đứng giữa. Ngưỡng bộ kiểm cho mỗi cảnh giữa: khoảng trống dọc lớn nhất ≤ 300 px, khối nội dung cao ≥ 440 px, tâm khối y640–1100, chữ ≥ 44 px, không tràn bảng (y300–1430, x60–1020), không dòng cuối lẻ 1 chữ.
3. Cuối cùng soi ảnh: bộ kiểm ghi lưới khung giữa cảnh ra `/tmp/claude-pull/ov4-after.jpg`; chạy `node tools/llm/look.mjs /tmp/claude-pull/ov4-after.jpg "Lưới 10 khung video dọc. Khung nào còn khoảng trống lớn giữa các khối, khối nào dồn sát đỉnh hoặc đáy, chữ nào bị cắt/đè/quá nhỏ?"` và ghi câu trả lời vào RESULT. Sửa tiếp nếu nó chỉ ra lỗi rõ ràng.
4. Ghi 1 mục "Vòng 4" ngắn vào `OVERLAYS.md` (trước/sau theo số đo của bộ kiểm).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa template kit `~/.claude/skills/**`, không sửa `kits/*` (cả 2 project mẫu), không sửa bộ kiểm. Không restart. Không render video.

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 20 dòng: số đo trước/sau 6 cảnh + câu trả lời của look.
