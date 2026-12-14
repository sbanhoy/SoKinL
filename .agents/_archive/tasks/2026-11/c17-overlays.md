# Task: Lớp phủ bố cục Engine Motion v2 cho tech / option-compare / comic + công cụ đo hình học (Đợt 2B)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026; ARCHITECTURE §3, báo cáo đo lõi mục 3)
approved_at=2026-11-14T15:50+07:00
resource=light
subagents=no
write_scope=sokinl-core/engines/**
write_scope=tools/core/overlay-geometry.mjs
write_scope=tools/core/overlay-geometry.test.mjs
write_scope=.agents/runs/c17-overlays/**
qc=node --check tools/core/overlay-geometry.mjs
qc=node tools/studio-ci/checks/check-overlays.mjs
-->

## Bối cảnh (báo cáo đo lõi `.agents/reports/claude-2026-11-14/core-audit/core-audit.md` mục 3)
- **tech:** `.tb-board` `top:300px; height:880px` (`tb-base.css:25`) → hết ở y1180; thẻ `.tb-child` `min-height:340px` (`tb-scenes.css:24`); caption cao 76px ở `top:1298` (`tb-base.css:16`); chú thích file ghi "bottom third (y > 1450) stays EMPTY". Khoảng 45–50% khung trống.
- **option-compare:** `.oc-cols` `top:450px; height:880px` (`layout-crt.css:22`), `.oc-card` cao 400 ở `top:820` (`layout-crt.css:48`); caption neo `bottom:300` (`theme.css:39`). ~45% khung dưới trống.
- **comic:** tiêu đề cover chỉ bắt đầu hiện ở `ctx.start+1,1`, mỗi từ 0,35 s (`comic-scenes.js:22`); burst + logo slam từ `+0,35` (`comic-scenes.js:20`); `.cover-title` ở y≈930 (`scenes.css:4-12`) → 0–1,5 s chỉ thấy logo SoKinL Studio.
Template kit nằm ở `~/.claude/skills/**` (tầng đóng băng, CHỈ ĐỌC). Project là bản COPY của template. Engine v2 sửa bằng **lớp phủ**: file đã sửa đặt ở `sokinl-core/engines/motion/overlays/<kit>/<đường dẫn y như trong project>`, sau này studio chép đè lên project mới tạo (task sau).

## Việc phải làm
1. **Công cụ đo** `tools/core/overlay-geometry.mjs <projectDir> --json`: mở `index.html` của project trong Chrome headless (puppeteer-core ở `hypit-lab/probe/node_modules`, xem `tools/youtube/user-loop/browser.mjs`), viewport 1080×1920, tua timeline tới các thời điểm: `0.5` (`kind:"open"`) và **giữa mỗi cảnh** theo `data/timeline.json` (`kind:"mid"`). Tìm cách tua đúng của runtime HyperFrames/GSAP (đọc `scripts/snapshot-scenes.mjs` và runtime trong project). Với mỗi khung trả bounding box (toạ độ trang, đã cộng transform) + text của phần tử theo selector trong `overlays/<kit>/roles.json` (`{"content":[...selectors],"caption":[...],"title":[...]}` — chọn đúng phần tử mang nội dung thật, không chọn khung nền phủ toàn màn). Chỉ tính phần tử đang hiển thị (opacity > 0.05, không `display:none/visibility:hidden`, nằm trong khung). JSON: `{"frames":[{"t","kind","scene","viewport":{"w","h"},"elements":[{"role","selector","top","bottom","left","right","text"}]}]}`. Không ghi gì vào project.
2. **Lớp phủ** (chỉ sửa CSS/JS bố cục + thời điểm, KHÔNG đổi cấu trúc dữ liệu/script pipeline):
   - **tech, option-compare:** vùng nội dung dùng tới khoảng y1400–1440 (to chữ/thẻ tương ứng, không chỉ kéo khung rỗng), phụ đề chuyển xuống dải y1400–1540; **không phần tử chính nào thấp hơn y1600** (vùng giao diện TikTok/Reels/Shorts).
   - **comic:** tiêu đề/hook bắt đầu hiện ≤ 0,15 s và đọc trọn ≤ 0,9 s, đặt trong vùng y≈350–950, chữ lớn hơn; logo/ô nổ nhỏ lại hoặc vào sau, không che tiêu đề.
3. `overlays/SAMPLES.json`: `{"tech":"<project có sẵn>","option-compare":"...","comic":"..."}` — project đã dựng trong workspace (có `index.html` + `data/timeline.json`) của đúng kit. `overlays/OVERLAYS.md`: từng file, thay đổi trước → sau (số px/giây), số đo trước/sau của công cụ.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa template kit, project mẫu (bộ kiểm chạy trên BẢN SAO), `sokinl-ai/**`, `sokinl-core/pipeline/**` (task khác đang làm). Không render video, không gọi LLM. Không restart.
- Ghi file theo từng phần nhỏ, không soạn cả bộ trong đầu (phiên dài dễ bị ngắt).

## Acceptance
- [ ] 2 lệnh `qc=` pass (bộ kiểm của Claude đo trước/sau trên bản sao project mẫu). RESULT.md ≤ 40 dòng: bảng số đo trước → sau mỗi kit.
- Claude sẽ tự render + soi khung hình sau; số đo đạt mà nhìn xấu vẫn bị trả lại.
