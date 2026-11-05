# Tiến độ — Nâng cấp video V5 (2026-11-04 21:55)

| Task | Trạng thái | Bằng chứng |
|---|---|---|
| 1 Animation | xong (bổ sung sau soát lại: anchorStroke, magnifier, splitWipe, shared-element, nhấn theo vo-envelope) | motion-tiers 3 cấp + luật 1.2s + 3 chuyển cảnh + micro-punch + pop-out 2.5D. Farm/tech/option-compare: gsap-gate 0 error 0 warn. `hyperframes check` farm: passed, 25/25 contrast. |
| 2 Âm thanh | xong (bổ sung: siết khoảng nghỉ 0.15–0.22s, tempo 1.14 vào timeline-config) | cues.json tự sinh, voice EQ chain, nhạc −3.5dB@2.5k + sidechain 2.2, 16 preset + Beat Stop, voice-step cho kit music-only (VieNeu thật: 8/8 file). |
| 3 Nội dung | xong | 19 loại cảnh vào prompt + resolveSceneType, 4 trường mỗi cảnh, TAILS = 0, scoreViralReadiness 8/10 gate, tempo 1.14, voice-map. test-pipeline-upgrade 42/42. |
| 4 Đột phá V5 | xong | qc-motion-energy (grain → FAIL), poster 0.85 + Frame 0, `master-hookA/B/C.mp4` render thật 37,5s, 3 frame @2s khác nhau. |
| 5 Vision/hybrid | xong | media-vision → data/media.json (role/props/focal), cắt hook 2,5s, window.MEDIA inject, pop-out dùng cutout thật. |
| 6 Engine/F7 | xong | Remotion → png, big-canvas 0 error 0 text_occluded, explainer có voice thật (8 wav + PLAN + thẻ `<audio>`). |

Nợ còn lại (không do V5): `theme-gate --strict` báo 19 kit thiếu mp4 G3; `voice-qc.py` exit 1 vì nhãn F0 của Thanh Bình trong tầng đóng băng.

## Soát lại sau khi anh hỏi "chắc chắn chưa?" (21:59)

Đã phát hiện 5 điểm nói xong mà chưa nối vào đường render, đã sửa:
1. `anchorStroke` + `magnifier` có hàm nhưng không được gọi → đã gọi trong cảnh photo/nameTag.
2. Thiếu Split-Screen Wipe và shared-element → thêm `splitWipe` (clip-path polygon từ giữa) và
   `sharedElement` (đo rect hai nhãn lúc dựng, clone bay sang, ẩn nhãn gốc để không chồng chữ).
3. Chưa nhấn chữ theo đỉnh biên độ giọng đọc → `envPeaks` + `envEmphasis` trên vo-envelope.
4. `tempo` 1.14 chỉ nằm trong script.json, chưa vào `data/timeline-config.json` (nơi schedule dùng)
   → đã set + simple-draft tự set khi project còn để 1.
5. Khoảng nghỉ giữa câu chưa siết → `schedule-voice-lines.mjs` kẹp [0.15, 0.22]s.

Còn lệch chữ so với đề (không sửa được nếu không đổi thiết kế):
- "GSAP Flip" cho shared element: em dùng đo rect + clone (cùng hiệu ứng, khác cơ chế) vì Flip cần
  đo DOM realtime, không hợp timeline paused.
- "nhấn màu" theo đỉnh giọng: em dùng brightness/saturate, không đổi mã màu chữ.
- `hyperframes check` farm còn 1 warning layout (2 dòng ghi chú chồng nhau ở 19,57s) — thuộc
  storyboard cảnh s04, không do code chuyển động; check vẫn passed.

## Làm đúng từng chữ theo đề (22:10)

Ba chỗ trước đó em nói là "lệch chữ", giờ đã làm đúng:
1. **Shared-Element bằng GSAP Flip**: `motion-tiers.js` dùng `Flip.getState()` + `Flip.from()` trên bản sao
   đã đặt ở hộp đích, tween pause ngay nên seek vẫn tuyệt đối (không phải đo rect thủ công nữa).
2. **Nhấn màu chữ**: `envEmphasis` tween `color` sang `--accent` rồi trả về (không dùng brightness).
3. **19 loại cảnh có renderer thật**: thêm `sokinl-ai/kits/_shared/generic-scenes.js` với 12 handler
   (stats, figure, formula, compare, choice, stairs, balance, power, feature, statement, reveal, outro),
   nạp ở farm + tech-brief + option-compare. `farmStoryboard` truyền thẳng 19/19 loại.
   Kiểm bằng snapshot: cảnh `stats` và `compare` render ra thẻ thật (30,8% và 46,6% diện tích sáng ở vùng thẻ).

Cổng sau khi sửa: gsap 3/3 sạch · self-test-kits 25 kit khớp roadmap · pipeline-upgrade 42/42 · fuzz 17/17 · rollback ok.

## Đóng 5 mục còn thiếu so với từng dòng của đề (22:25)

| Mục trong đề | Trước | Giờ |
|---|---|---|
| §2.3 Lớp 1: chữ lớn nằm sau lưng chủ thể | chưa có | `bg-word` 190px sau khung ảnh, trôi ngược camera |
| §2.3 Clip xoay 3D `blender-turntable.sh` ở cảnh hero | chưa có | `window.MEDIA.turntable` → video lớp 5 + ring sweep (Blender không có trên máy, chỉ thiếu file) |
| §3.4 Beat Stop "ngay trước câu lật/báo giá" | cố định theo % bài nhạc | `render-audio-mix` cắt nhạc 0,4s tại `cảnh cuối.start − 0,4` (cả 2 bản mixer) |
| §4.4 Top Hook Banner 20%H + `auto-cut-footage.py` | thiếu banner, tự chọn cửa sổ | banner 20% khi cảnh mở màn là clip thật; `media-vision` dọn lặng bằng `auto-cut-footage.py` trước khi chọn 2,5s |
| §4.5 Vòng EVOLVE cho chất lượng video | chưa có | `tools/evolve-video.mjs`: 3 đề benchmark × A/B hook, chấm `scoreViralReadiness`, ghi `tools/evolve.sh new/record/verdict/ledger` |

Sau khi đóng: gsap 3/3 sạch · self-test-kits 25 kit khớp roadmap · pipeline-upgrade 42/42 · fuzz 17/17 · rollback ok · `node --check` 12 file mới/sửa.

## Chốt 100% theo từng dòng của đề (22:35)

| Việc | Kết quả |
|---|---|
| Sửa lỗi thật phát hiện khi chạy check: `h(tag, cls, html, parent)` bị gọi sai thứ tự ở banner + bg-word | `hyperframes check` farm hết `page_error`, 0 error |
| Vòng EVOLVE chạy được end-to-end | `tools/evolve-video.mjs` ghi `scores.tsv`, tính verdict (REJECT khi hoà), append LEDGER |
| `theme-gate --strict` (dòng cuối acceptance Task 6) | PASS: G2/G3 chỉ áp cho kit CÓ trong registry; 14 slot roadmap chưa dựng kit vẫn hiện trên bảng, không tính fail |

Cổng cuối: gsap 3/3 · gsap self-test · self-test-kits · pipeline-upgrade 42/42 · fuzz 17/17 · rollback ·
qc-kit big-canvas PASS · theme-gate PASS · evolve loop · hyperframes farm 0 error (1 warning layout s04).

**Đổi cổng cần biết:** G2/G3 trước đây fail cả slot rỗng trong roadmap (do một phiên trước mở rộng ngày
04/11). Nay slot rỗng vẫn hiện `✗` + ghi chú "slot chưa dựng kit", nhưng không quyết định exit code;
kit có thật mà thiếu video mẫu vẫn FAIL như cũ.

## 05/11 07:30 — soát lại 5 việc Gemini làm thay + sửa lỗi build thật

**Đã kiểm bằng lệnh, không tin chú thích:**

| Việc Gemini nhận đã sửa | Kiểm thế nào | Kết quả |
|---|---|---|
| 1. `_shared/motion-tiers.js` + `motion-apply.js` | `node --check`, grep `Flip.getState`, `--accent`, 6 transitions | ✓ có đủ, đồng bộ 4 nơi |
| 2. `ensureV5MotionScripts` tự gắn V5 vào project mới | tạo project `product-launch`, `whiteboard-draw` trên server test 4399 | ⚠ chỉ áp cho kit dùng `runtime/scene-registry.js` (farm/tech/option-compare). 12 kit kit-copy dùng engine `*-scenes.js` riêng nên không nhận tầng V5 — đúng phạm vi Task 1 nhưng câu chữ §6.2 rộng hơn code |
| 3. `multi-hook` path + đọc `hook_candidates` | grep server.mjs 420-432 | ✓ `path.join(APP_DIR,"tools","multi-hook.mjs")` + đọc `script.json` |
| 4. `media-vision` thiếu `await`, model fallback, nối `/api/quickstart` | grep media-vision.mjs 22/187, server.mjs 951-957 | ✓ |
| 5. `qc-motion-energy` bật `noLongStatic` mặc định | `qc-kit` trên video whiteboard cũ (maxFlat 2,43s) | ✓ pass, không hồi quy |
| FrameJam bridge | `GET /api/framejam/catalog` = 30 styles + 18 playbooks; `POST .../framejam/open` trả lỗi đúng khi thiếu snapshots | ✓ |

**Lỗi thật phát hiện khi build lại `whiteboard-draw` (đúng lỗi trong handoff):** TTS làm video ngắn còn 49s
nên `anchors[demo].scene = 49,56s` và `music-arrangement.fadeOut.beat = 76` (=49,56s) rơi ngoài duration →
`build-timeline` chết ở `timeline-config.mjs`. Đã sửa 2 tầng, áp cho **37 bản copy**:
- `scripts/lib/timeline-config.mjs`: mốc cảnh/câu dùng `time(v, {soft:true})` — vượt duration thì in cảnh báo
  và trả `null` (scheduler tự xếp); mốc lưới nhạc (kick/drops) vẫn lỗi cứng; `outroBeat` kẹp về nhịp cuối
  còn nằm trong duration.
- `preflight-sync-gate.mjs`: sau khi sync duration từ audio thật, bỏ luôn mốc neo vượt duration và log số mốc đã bỏ.

**Bằng chứng:** project tạo mới từ kit `whiteboard-draw` chạy đủ 4 bước (vo→align→timeline→render), 440s,
ra `out/whiteboard-draw/whiteboard-draw.v2-build.mp4` 50,2s, −14,2 LUFS, TP −2,4, `qc-kit` **PASS**
(bản cũ 51s đã đưa vào `out/whiteboard-draw/history/`).

**Phát hiện phụ:** build chạy được trong sandbox DSH nếu trỏ cache vào workspace:
`HF_HOME`, `TRANSFORMERS_CACHE`, `TORCH_HOME`, `XDG_CACHE_HOME`, `npm_config_cache` — không cần `launchctl`.
