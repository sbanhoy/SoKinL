# Ba kit G3 — system-decode, whiteboard-draw, beat-motion

Ngày: 2026-11-04 · Chat: session-21f8b2b4 · Nối tiếp handoff `HANDOFF-session-a32b5d73` (3 kit trước đã live).

## Ý định và lý do

14 kit trong roadmap còn thiếu G3 (chưa có video mẫu + `qc.json`), nên cổng `theme-gate --strict` đang FAIL.
Ba kit dưới đây là ba kit rẻ nhất trong nhóm còn lại: không cần ảnh có giấy phép, không cần footage, dựng bằng
vectơ/CSS/GSAP trên khung có sẵn. Xong ba kit này thì 11 kit còn lại đều thuộc nhóm đắt (ảnh, GLB, video dài).

## Mục tiêu

- Mỗi kit đạt G3: `out/<id>/master-9x16.mp4` + `out/<id>/qc.json` verdict `pass` + thumb 720×1280 +
  block `.agents/state/kit-blocks/<id>.mjs` + golive (KITS, TYPES, roadmap) + tăng số kit trong self-test.
- Mỗi kit có `PLAYBOOK.md` theo khuôn 5 mục như `kit-myth-busting` (khi nào dùng, input, nhịp dựng, lỗi hay gặp, gate).
- Không đụng kit đã live. Không render song song. Bản render có phiên bản.

## Không làm (non-goals)

- Không làm nhóm kit cần ảnh/GLB (news-reel, cinematic-explain, paper-collage, documentary, woodcut-film, mascot-3d).
- Không đổi `TYPES` bằng tay, không sửa UI studio ngoài việc golive tự chèn entry.
- Không bịa số liệu trong video mẫu; số nào không có nguồn thì bỏ.

## Ràng buộc

- Không dùng worker LLM (`.agents/STOP` đang bật) — DSH tự code.
- Khung tái dùng: `kits/kit-learning-path` (đã chứng minh chạy được: VO vieneu → align → build-timeline → hyperframes render).
- Giọng: vieneu `Thanh Bình` (tiếng Việt). Tiếng Anh chỉ dùng cho kit english-*.
- 9:16 1080×1920, 30fps, −14 LUFS ±1, true peak ≤ −1 dBTP, 0 khung đen, 0 freeze > 1,2s.
- `npx` cần `export npm_config_cache=/tmp/npmcache2`.

## Cách dựng từng kit (đã chọn)

| kit | cách dựng | độ dài mẫu | điểm mới so với khung |
|---|---|---|---|
| system-decode (#34) | khối CSS + GSAP, băng chuyền 5 trạm + 1 chỗ kẹt | ~60–70s | rail trạm, khối bung theo thứ tự, badge "kẹt" đỏ, cảnh zoom vào trạm nghẽn |
| whiteboard-draw (#40) | SVG path + `stroke-dashoffset` chạy bằng GSAP, nền bảng trắng, nét mực xanh | ~28–32s | renderer SVG stroke (mới), tay vẽ giả lập bằng đầu nét, tẩy/xoá cảnh |
| beat-motion (#36) | khối chữ/hình nhảy theo lưới beat, dùng `scripts/fit-beat-grid.py` có sẵn | ~18–22s | lưới beat thật (BPM từ music-arrangement), cắt cảnh đúng beat, nhịp punch mỗi 4 beat |

Phương án bị loại: dựng cả ba bằng Remotion (không tái dùng được audio pipeline có sẵn, phải viết lại mix/caption);
dựng whiteboard bằng ffmpeg drawbox (không ra nét tay, không khớp giọng).

## Phần để người dựng tự quyết

- Nội dung mẫu cụ thể của từng kit (chủ đề, câu chữ) miễn đúng research G1 và không bịa số.
- Bảng màu chi tiết trong họ màu brand; vị trí khối trong safe zone.
- Có nhạc hay không: mặc định có, −18 dB dưới giọng.

## Gate

1. `node tools/kit-gate/theme-gate.mjs --strict` — kit mới không còn trong danh sách thiếu G3.
2. `node -e "import('./sokinl-ai/app/kits.mjs').then(m=>console.log(Object.keys(m.KITS).length))"` tăng đúng 1 mỗi kit.
3. `cd sokinl-ai && node app/tools/self-test-kits.mjs` — PASS hết.
4. Soi 1 khung mỗi cảnh bằng vision (`gemini-3.8-flash-high` qua proxy Antigravity) trước khi golive.
