---
loai: cong-cu
cap_nhat: 2026-12-22
nguon: $WS/AGENTS.md §14 (bản đầy đủ trước 28/11); $WS/sokinl-core/core.json, sokinl-core/README.md, kien-truc/HANDOFF.md (PC) mục 3.8, sokinl-ai/docs/GSAP-CONTRACT.md, tools/gsap-gate/README.md
chu_so_huu: chi-huy
---
# Studio kits và Engine Motion v2

Studio = công cụ NỘI BỘ dựng video bằng kit HyperFrames (HTML + GSAP + Chrome headless). Không làm dịch vụ cho shop (quyết định 24/11).

## Vị trí
- App studio: `$WS/sokinl-ai/` (cổng 4317, launchd `com.sokinl.studio`).
- Kit: `$WS/kits/` (dạng `kit-*` và các project mẫu). Danh sách khai báo: `sokinl-ai/app/kits.mjs`.
- Lõi chung: `$WS/sokinl-core/` (`core.json`, `pipeline/`, `engines/motion`).
- Tổng số kit: hồ sơ 24/11 ghi 41. Chưa đếm lại.

## Kit nào đang bật Engine v2
Đọc `sokinl-core/core.json` (`enabledKits`), kiểm 25/11 có 12 kit:
- Đợt 2: comic, tech, option-compare, farm, big-canvas.
- Đợt 3 (commit `bfbd671`, `ce33aee`): hiring, product-launch, learning-path, myth-busting, system-decode, whiteboard-draw, animated-lecture.
- Bật: thêm id vào `enabledKits`. Lùi: bỏ id. Có hiệu lực tức thì, không restart.

## Kit ẩn và kit chờ anh quyết
- Ẩn 6 kit ảnh (lộ ảnh mẫu): cinematic-explain, paper-collage, woodcut-film, mascot-3d, news-reel, documentary. Cờ: `HIDDEN_KITS` trong `app/kits.mjs` và `HIDDEN_KIT_IDS` trong `web/studio-next.js`.
- 4 kit K1 chờ anh (mã cảnh gắn cứng đề mẫu): travel-spot, math-formula, science-paper, niche-explainer.
- english-listening: chờ anh quyết đường viết hội thoại.
- Review nhà (21/12/2026, anh Long duyệt): thay bằng kit tour căn hộ, engine Remotion `tools/house-review/tour/`, skill `sokinl-house-review-9x16` (bản cũ `*.bak-2112-tour`).
- Chưa chuyển v2: K3 property (Engine Bản đồ), footage-bum (Engine Footage đã gỡ 08/12/2026), unboxing, life-problem, saas-demo.

## Kit dùng làm b-roll cho video dài
- Kế hoạch: template chỉ làm b-roll, không làm thân video (luật chống inauthentic). Anh thật dẫn.
- Kit cụ thể dùng làm b-roll: chưa chốt. long16 v1 (trước 24/12) sẽ thêm b-roll HyperFrames. Xem [[long16]].

## HyperFrames, GSAP và cổng
- HyperFrames: bản trong hồ sơ 24/11 là 0.8.75. Kiểm 25/11 `npx --no-install hyperframes` báo cần 0.9.94. Phiên bản thật: chưa xác minh.
- Hợp đồng GSAP: `$WS/sokinl-ai/docs/GSAP-CONTRACT.md` (lộ trình: `GSAP-GATE-ROADMAP.md`).
- Cổng tĩnh: `node tools/gsap-gate/check.mjs --path <dir|file>` (có `README.md`, `baseline.json`, `self-test.mjs`).
- Lỗi auto-build hay gặp: `build-timeline.mjs`, `render-and-verify.mjs`, `align-voiceover.mjs`. Lõi v2 chuẩn hoá các họ này.

## Máy dựng hình: seek2mp4, dự phòng HyperFrames (22/12/2026, anh Long duyệt 21/12)
- `scripts/render-and-verify.mjs` của kit, skill và lõi `sokinl-core/pipeline` gọi `$WS/tools/seek2mp4/engine.mjs`: kit chỉ có GSAP thì dựng bằng seek2mp4 0.2.9 (ghim, có vá), còn lại dùng HyperFrames.
- Tự về HyperFrames khi: có `<video>` hoặc clip, CSS @keyframes / WAAPI / Lottie, chấm halftone (kit comic), thiếu khổ, chưa cài/vá, seek2mp4 lỗi hoặc sai số khung. Ép tay: `SOKINL_RENDER_ENGINE=hyperframes`.
- Kit 3D (WebGL: app-teardown, mascot-3d) chỉ chạy 1 luồng: chia 2 luồng thì luồng sau phải vẽ lại 3D từ giây 0, có lúc quá 30 s và kẹt («segment reset stalled»). `engine.mjs` tự nhận biết, có test.
- Xem máy đã dùng: dòng `engine:` trong log job, hoặc `engine` trong `data/render-report.json`.
- Vẫn HyperFrames: kids-story, comic, farm có clip; product-promo, profile-intro (skill đóng băng ngoài workspace); dự án tạo trước 22/12. Kit Remotion không đổi.
- Cài lại: `bash tools/seek2mp4/cai.sh`. Test: `npm test` trong `tools/seek2mp4`. Thêm kit: `node tools/seek2mp4/ap-dung.mjs` (thêm `--ghi`), rồi so hình `node tools/seek2mp4/so-sanh.mjs --out=<dir> <kit>...` (khung thấp nhất ≥ 0,97).
- `hyperframes lint` và `check` vẫn chạy trước mỗi lần dựng, không tắt.
- Sổ lõi: `tools/core/make-manifest.mjs` hỏng từ trước (skill nguồn `agentvid-*` đã đổi tên), mục `render-and-verify` trong `MANIFEST.json` cập nhật riêng. `check-core` đỏ sẵn 7 lỗi cùng gốc.

## Quy trình bật v2 cho một kit
1. Golden khớp: `node tools/core/golden.mjs --project <dir> --kit <id>` (exit 0 khớp).
2. A/B dựng thật v1 và v2: `bash tools/core/ab-build.sh <nhãn> <kit> <v1|v2> "<câu>"`.
3. Claude soi lưới khung, v2 không kém v1 mới bật cờ.
4. Template cũ chuyển lưu trữ, không xoá (xoá = R3).

## Lên live và lùi
- CI: `bash tools/studio-ci/ci.sh --base http://127.0.0.1:4317 --home /`.
- Lên live: `bash tools/studio-ci/release.sh --home /<trang>.html --note "..."`. Lùi: `bash tools/studio-ci/rollback.sh`.
- Restart studio chỉ khi `/api/queue` không có job: `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio`.
- Commit theo đường dẫn, không `git add -A` (repo có nhiều file bẩn của phiên khác).

## Cổng kit G0-G3 (chi tiết của `AGENTS.md` §14.1)

- Kit mới phải qua 4 cổng, theo thứ tự: **G0 slot** trong `.agents/state/kit-roadmap.md` · **G1 research** `sokinl-ai/docs/research/KIT-<id>-*.md` có ≥ 3 nguồn URL · **G2 khác biệt** (mục "Luật tách" với kit gần nhất) · **G3 sản phẩm** (video mẫu + `qc.json`).
- Cấm thêm kit vào `sokinl-ai/app/kits.mjs` khi chưa có slot và chưa research. Không nặn kit theo dự án đang làm.
- Gate: `node tools/kit-gate/theme-gate.mjs --strict` (exit 1 khi thiếu). Cổng không được có ngoại lệ `legacy`: kit nợ G1 phải hiện fail, không được tính là qua.
- Đổi UI công khai (`TYPES` trong `sokinl-ai/web/studio-3d-live.html`) phải có anh duyệt.

## Gu và bề mặt đại trà (§14.3)

- Skill gu `ds-gu-anh-long` đã bỏ (anh Long 09/12/2026). Nhận xét thẩm mỹ của anh nằm trong skill từng loại video.
- Bề mặt đại trà (`sokinl-ai/web/**`, kit dùng chung, template khách) dùng `DESIGN.md` + `impeccable detect` của sản phẩm.

## Cầu thiết kế cho worker (impeccable, chi tiết của §14.4)

- Task nào đụng `*.html`/`*.css`/UI thì acceptance phải có một dòng `qc=bash tools/impeccable-agent.sh check <scope>`; FAIL = không được merge.
- Trước khi thiết kế: `bash tools/impeccable-agent.sh context <dir>` để nạp `PRODUCT.md`/`DESIGN.md`, và `floor` để đọc sàn chất lượng.
- DSH không có design hook, nên agent phải tự chạy cầu; không được bỏ qua vì "đã quen tay".
- Tick tự chèn dòng `qc=` impeccable này vào task đụng html/css (anh duyệt plan 26/11/2026).

## Liên quan
[[kiem-chat-luong]] · [[long16]] · [[am-thanh]]

Khâu viết kịch bản (3 đường, bẫy, lệnh thử): [[viet-kich-ban-studio]].
