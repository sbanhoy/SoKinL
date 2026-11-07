# Tiến độ: 2 template kids-story (page-turn / cinematic)

Nhật ký theo spec `docs/superpowers/specs/2026-11-06-kids-story-2-template-design.md` §5.8.
Mỗi dòng: ngày · việc · file · lệnh verify · kết quả · blocker.

| Ngày | Việc | File | Verify | Kết quả | Blocker |
|---|---|---|---|---|---|
| 2026-11-06 | Template 1 sách lật trang: trang = cửa sổ thời gian, chữ nguyên văn trên, ảnh 9:16 dưới, lật 3D rotateY(-178°) 0.85s | `kits/kit-kids-story/scenes/page-flip.js`, `styles/page-turn.css` | `node tools/gsap-gate/check.mjs --path kits/kit-kids-story --strict` | 0 error, 4 warn (warn @keyframes của anti-freeze có từ trước) | — |
| 2026-11-06 | Template 2 điện ảnh: ảnh tràn khung, Ken Burns 4→8.5%, parallax 2 lớp, clip Veo i2v seek theo timeline (4/6/8s ≤ 80% cảnh, vào ở 25%) | `scenes/cinematic-scenes.js`, `styles/cinematic.css` | `hyperframes check` trên bản copy có `data/art.json` | 0 error, check passed | chưa có clip Veo thật để test đường `--include-clips` |
| 2026-11-06 | Nối 2 template vào kit + đọc dữ liệu Flow | `index.html`, `runtime/scene-registry.js` (`getSceneRenderer`), `scripts/lib/inject-timing.mjs`, `scripts/build-timeline.mjs` | `hyperframes check` | 0 error | — |
| 2026-11-06 | Karaoke đảo tông khi cả video chạy cinematic (chữ sáng + veil dày ở dải y≈1298) | `styles/cinematic.css` | snapshot ở t=12s | chữ đọc được trên nền ảnh | — |

## Quyết định đã chốt khi thi công (khác spec, có lý do)

> **2026-11-07: anh Long đã duyệt cả 4 điểm dưới đây** (ghi ở spec §9). Không cần hỏi lại khi làm task 1/2/4/5.

1. **Chữ trang nằm TRÊN ảnh, không phải dưới.** Dải karaoke của kit nằm cố định ở `y=1298..1374` (`.tb-cap` trong `tb-base.css`). Nếu chữ đặt dưới ảnh 62% thì hoặc đè lên karaoke, hoặc bị ép còn 2 dòng. Spec §7 đã giao "tỉ lệ khung sách so với ảnh, cỡ chữ trang" cho builder, nên chốt: chữ 34px ở đỉnh trang, ảnh 850px ngay dưới, chân trang + hoa văn 3 chấm ở dưới cùng.
2. **Số trang theo ngân sách từ**, không chỉ theo thời lượng: `count = max(1 hoặc 2 theo độ dài cảnh, ceil(số từ / 26))` để mỗi trang ≤ 26 từ (spec ghi ≤ 28).
3. **Không fetch `data/*.json` lúc render.** `build-timeline.mjs` inject `FLOW_ART` / `FLOW_PLAN` / `KIT_TEMPLATE_FILE` vào `index.html` (cùng cơ chế `TIMING`/`BRAND`/`STORYBOARD`). Nhờ vậy `hyperframes check` không còn 404 giả và render không phụ thuộc việc trang được serve qua HTTP.
4. **Thiếu ảnh thì trả cảnh về `kids-scenes.js`** (SVG hình học) — đúng yêu cầu spec, không bao giờ ra trang trắng. Không có `data/art.json` và storyboard không bật cờ `art` thì mặc định dùng fallback.

## Chưa làm (ngoài phạm vi task DSH-04)

- `scripts/generate-art.mjs`, `scripts/generate-clips.mjs`, `scripts/voice-director.mjs` (task 1, 2, 4 trong spec §5.8).
- `parts[]` + badge phần + concat (task 5).
- Render nghiệm thu A/B 2 bản bằng ảnh Flow thật (cần anh đăng nhập 2 tài khoản Pro + duyệt prompt ảnh).
