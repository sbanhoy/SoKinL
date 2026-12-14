# Task: 41 kit — UI lưới + khung video mẫu linh hoạt

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=normal
approved_by=lead
resource=normal
depends_on=kit41-videos-data
subagents=no
constitution=
approved_at=2026-11-06T22:15+07:00
write_scope=sokinl-ai/web/**
write_scope=tools/kit-gate/ui-check.mjs
qc=node tools/kit-gate/ui-check.mjs --fixture video
qc=node tools/kit-gate/ui-check.mjs --fixture none
qc=bash tools/impeccable-agent.sh check sokinl-ai/web/apple-create.css
-->

## Mục tiêu

Studio hiện đủ **41 kit** trên lưới. Trang con mỗi kit có khung video mẫu đúng tỉ lệ (9:16, 16:9, 1:1), bấm mới chèn iframe YouTube, luôn có link dự phòng. Không có video thì hiện poster + nhãn "đang cập nhật", không nút play chết.

## Bối cảnh (đọc trước khi code)

Spec: `docs/superpowers/specs/2026-11-06-41-kit-youtube-design.md` §6.3, §6.5.
Plan: `docs/superpowers/plans/2026-11-06-41-kit-youtube.md` Task 4 (theo đúng các bước, test `ui-check.mjs` có mô tả).

Task trước đã sinh `sokinl-ai/web/kit-videos.js` (gán `window.KIT_VIDEOS`). File đó phải được nạp **trước** `studio-3d-live.js` trong `studio-3d-live.html`.

Sự thật đã kiểm, đừng làm lại: cả 41 kit đã tạo được project, `sokinl-ai/app/kits.mjs` đã có `website-build-reel` và `HIDDEN_KITS` rỗng. Chỉ file UI còn thiếu.

## Việc phải làm

1. `studio-3d-live.js`:
   - `HIDDEN_KIT_IDS` = `new Set([])` (bỏ `life-problem`, `footage-bum`, `unboxing`).
   - Thêm entry `website-build-reel` vào `TYPES` đủ trường như các entry khác: `cat:"web"`, `tags:["20s","cần URL site"]`, `okNoAsset:false`, `sub`, `canDo`, `need`, `result`, `forWho` lấy đúng nội dung từ `kits.mjs` của kit đó; `art:"web"`, `layout:"wide"`, `meshName:"BROWSER 3D"`, 3 `ideas`, 1 `example`.
   - Thêm `kitMedia(t)` trả `{ kind: "video"|"none", youtubeId, ratio }` đọc `window.KIT_VIDEOS?.[t.id]`, fallback `t.aspect`.
   - `KIT_GIF` bỏ danh sách 13 id hardcode, thay bằng kiểm `window.KIT_VIDEOS[t.id]` hoặc file gif có thật (`onerror` đã có sẵn để fallback jpg).
   - Khối `.ap-shot`: `figure` có `style="--ap-ratio: <w>/<h>"` + `data-ratio="<w>:<h>"`; poster `img` (`/thumbs/<id>.jpg`); có video thì `<button class="ap-play" data-yt="<youtubeId>" aria-label="Phát video mẫu">`; bấm thì thay bằng `<iframe src="https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&modestbranding=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen>`. Dưới khung luôn có `<a class="ap-yt-link" href="https://youtu.be/<id>" target="_blank" rel="noopener">Mở trên YouTube</a>`. Không có video: nhãn "Video mẫu đang cập nhật", không `.ap-play`.

2. `studio-3d-live.html`: nạp `<script src="kit-videos.js"></script>` trước `studio-3d-live.js`.

3. `apple-create.css`: `.ap-shot { width: 320px; aspect-ratio: var(--ap-ratio, 9 / 16); max-height: 70vh; }`; `.ap-shot[data-ratio="16:9"] { width: 420px }`; `.ap-shot[data-ratio="1:1"] { width: 340px }`; bỏ `.ap-shot.wide` cứng. `.ap-shot iframe, .ap-shot video { width:100%; height:100%; border:0 }`. `.ap-play` nút tròn ở giữa, có hover/focus rõ, tôn trọng `prefers-reduced-motion`.

4. `tools/kit-gate/ui-check.mjs`: puppeteer-core từ `hypit-lab/probe/node_modules`, Chrome ở `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, mở `http://127.0.0.1:4317/`. Kiểm:
   - `.kit-card` đếm được **41**.
   - 3 kit `farm` (9:16), `website-build-reel` (16:9), `stickman-meme` (1:1): mở trang con, đo `.ap-shot` bằng `getBoundingClientRect()`, sai số tỉ lệ ≤ 2%.
   - Trước khi bấm: DOM không có `iframe` trong `.ap-shot`.
   - `--fixture video`: `evaluateOnNewDocument` đặt `window.KIT_VIDEOS={farm:{youtubeId:"dQw4w9WgXcQ",aspect:"9:16"}}` → có `.ap-play` và `a[href*="youtu.be/dQw4w9WgXcQ"]`.
   - `--fixture none`: `window.KIT_VIDEOS={}` → không `.ap-play`, có chữ "đang cập nhật", poster vẫn hiện.
   - Exit 1 nếu bất kỳ điều nào sai, in từng dòng `ok`/`FAIL` kèm số đo.

## Ràng buộc cứng

- Không sửa `sokinl-ai/app/**`, không sửa `kits.mjs`, không sửa `projects.mjs`.
- Không đổi nội dung chữ khác ngoài phần thêm entry `website-build-reel` và nhãn "đang cập nhật".
- Không thêm npm dependency; dùng đúng `puppeteer-core` có sẵn.
- Không load iframe trước khi người dùng bấm.
- `impeccable` baseline: chạy `bash tools/impeccable-agent.sh check sokinl-ai/web/apple-create.css` TRƯỚC khi sửa, ghi số vi phạm; sau khi sửa không được tăng.

## Acceptance (đo được)

- [ ] `node tools/kit-gate/ui-check.mjs --fixture video` → exit 0, in `cards=41`.
- [ ] `node tools/kit-gate/ui-check.mjs --fixture none` → exit 0.
- [ ] Ba dòng tỉ lệ ok (9:16, 16:9, 1:1), sai số ≤2%.
- [ ] `iframe` trong `.ap-shot` = 0 trước khi bấm.
- [ ] `bash tools/impeccable-agent.sh check sokinl-ai/web/apple-create.css` không tăng số vi phạm so với baseline (ghi cả hai số vào báo cáo).
- [ ] Không file nào ngoài `write_scope` bị sửa.
- [ ] Báo cáo JSON đúng schema.
