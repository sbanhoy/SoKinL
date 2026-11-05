# Kế hoạch: ba kit G3 (system-decode → whiteboard-draw → beat-motion)

> **Cho người thi công:** theo dõi bằng checkbox. Spec: `docs/superpowers/specs/2026-11-04-ba-kit-system-whiteboard-beat-design.md`.

**Mục tiêu:** ba kit có video mẫu + qc pass + thumb + golive, đưa `theme-gate --strict` từ 14 thiếu G3 xuống 11.

**Kiến trúc:** mỗi kit = bản sao khung `kits/kit-learning-path` (scripts audio/render dùng nguyên) + data riêng
(`facts.md`, `script.json`, `storyboard.json`, `timeline-config.json`, `theme.json`) + scene JS/CSS riêng.
Chuỗi dựng: `generate-voiceover` → `align-voiceover` → `build-timeline` → `render-and-verify` → `qc-kit`.

**Stack:** Hyperframes (npx hyperframes@0.8.75, headless Chrome) + GSAP 3.14 + ffmpeg + vieneu TTS.

**Ràng buộc chung:** 9:16 1080×1920 · 30fps · −14 LUFS ±1 · TP ≤ −1 · 0 khung đen · 0 freeze > 1,2s ·
`export npm_config_cache=/tmp/npmcache2` · không render song song · không bịa số · tiếng Việt đúng dấu.

---

### Task 1: system-decode — khung + dữ liệu

**Files:** `kits/kit-system-decode/{data/*,brand.json,index.html,theme.css,layout.css,scenes.css,fonts.css,hyperframes.json}`,
`scenes/system-decode-scenes.js`, `system-decode.css`, `PLAYBOOK.md`.

- [x] Copy khung từ `kits/kit-learning-path` (scripts/, assets/fonts, assets/brand, assets/audio/{music,sfx}, hyperframes.json, fonts.css, layout.css, scenes.css, theme.css, data/aspect.json).
- [x] Viết `data/facts.md`: chủ đề "một đơn hàng online đi qua 5 trạm", chỉ mô tả cơ chế, không số liệu bịa; nguồn G1 ở `sokinl-ai/docs/research/KIT-SYSTEM-DECODE.md`.
- [x] Viết `data/script.json` 6 cảnh (hook, trạm 1–2, trạm 3–4, trạm 5 + chỗ kẹt, lý do kẹt, chốt), `voice.engine=vieneu`, `align=estimate`.
- [x] Viết `data/storyboard.json` khớp id cảnh, mỗi cảnh có `kicker/title/blocks|note`.
- [x] `data/timeline-config.json` (duration ước theo độ dài VO, anchors cho từng cảnh), `theme.json` (sceneTypes, fonts, base).
- **Verify:** `node scripts/build-timeline.mjs --dry` in ra 6 cảnh có start/end, không cảnh nào < 3s.

### Task 2: system-decode — hình

- [x] `scenes/system-decode-scenes.js`: rail 5 trạm, khối bung theo thứ tự, badge KẸT đỏ ở trạm 4, cảnh zoom trạm 4, caption karaoke, progress bar.
- [x] `system-decode.css`: nền tối, khối bo góc, viền phát sáng nhẹ, badge đỏ, chữ theo safe zone.
- [x] `index.html`: `data-composition-id="main"`, audio `assets/audio/mix.m4a`, nạp scene JS.
- **Verify:** `node scripts/snapshot-scenes.mjs` xuất ảnh từng cảnh, soi bằng vision, không tràn chữ.

### Task 3: system-decode — render + golive

- [x] `node scripts/generate-voiceover.mjs` → `node scripts/align-voiceover.mjs` → `node scripts/build-timeline.mjs`.
- [x] `node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory`.
- [x] Copy bản render sang `out/system-decode/master-9x16.mp4`, chạy `node tools/kit-gate/qc-kit.mjs out/system-decode/master-9x16.mp4 --kit system-decode --out out/system-decode/qc.json`.
- [x] Thumb 720×1280 → `sokinl-ai/web/thumbs/system-decode.jpg`; block `.agents/state/kit-blocks/system-decode.mjs`.
- [x] `node tools/kit-gate/golive-kit.mjs system-decode`; tăng `EXPECTED_KITS` trong `sokinl-ai/app/tools/self-test-kits.mjs`.
- **Verify:** `theme-gate --strict` không còn nêu system-decode; `self-test-kits.mjs` PASS.

### Task 4–5: whiteboard-draw (renderer SVG stroke) → G3

- [x] Khung copy như Task 1; `scenes/whiteboard-scenes.js` dựng SVG path, GSAP `strokeDashoffset` theo cửa sổ thời gian của từng cụm từ.
- [x] Data: 1 ý/khoảng 6–8 giây, 4 cảnh, nền giấy trắng, mực xanh, chữ viết tay (Mali/Baloo có trong assets).
- [x] Render + qc + thumb + block + golive như Task 3.
- **Verify:** xem 3 khung giữa cảnh, nét đã vẽ xong đúng lúc từ tương ứng được đọc.

### Task 6–7: beat-motion (lưới beat) → G3

- [x] Khung copy; `data/music-arrangement.json` BPM cụ thể; dùng `scripts/fit-beat-grid.py` sinh lưới.
- [x] `scenes/beat-scenes.js`: cắt cảnh đúng beat, punch mỗi 4 beat, 3–5 chữ/cảnh, không chữ nào < 0,35s.
- [x] Render + qc + thumb + block + golive như Task 3.
- **Verify:** `data/timeline.json` `beatLen` khớp BPM; mốc cắt cảnh chia hết cho beatLen ±0,02.

### Task 8: chốt phiên

- [x] `bash tools/chat-handoff.sh new "ba kit system-decode whiteboard beat"`; `bash tools/scope-claim.sh release --all`.
- [x] Báo cáo ≤ 12 dòng: kit nào live, số kit, còn thiếu G3 bao nhiêu, bản giao ở đâu.
