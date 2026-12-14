# Task: 41 kit — kho dữ liệu video mẫu + script upload YouTube

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-06T22:10+07:00
write_scope=sokinl-ai/data/kit-videos.json
write_scope=tools/youtube/**
write_scope=sokinl-ai/web/kit-videos.js
qc=node --test tools/youtube/build-kit-videos.test.mjs
qc=node --test tools/youtube/upload.test.mjs
qc=node tools/youtube/build-kit-videos.mjs
qc=test -f sokinl-ai/web/kit-videos.js
qc=node tools/youtube/upload.mjs --dry-run
-->

## Mục tiêu

Có kho dữ liệu `sokinl-ai/data/kit-videos.json` đủ 41 kit và bộ script upload YouTube (`tools/youtube/upload.mjs`) chạy được `--dry-run` in đúng 41 dòng, chưa gọi mạng. Phần upload thật do DSH chạy sau, task này KHÔNG upload.

## Bối cảnh (đọc trước khi code)

Spec: `docs/superpowers/specs/2026-11-06-41-kit-youtube-design.md` §6.1, §6.2, §7.
Plan: `docs/superpowers/plans/2026-11-06-41-kit-youtube.md` Task 2 và Task 3 (có sẵn test mẫu, dùng đúng).

Danh mục kit nằm ở `sokinl-ai/app/kits.mjs` (export `KITS`, `kitById`, `kitAspect`). Bảng nguồn 41 kit nằm ở §7 của spec: id · tỉ lệ · đường dẫn file nguồn · MB · số giây.

## Việc phải làm

1. Tạo `sokinl-ai/data/kit-videos.json`: đủ 41 khoá theo bảng §7 spec. Mỗi object đúng schema:

```json
{ "youtubeId": "", "aspect": "9:16", "durationSec": 21, "title": "Bán nông sản — video mẫu | SoKinL Studio",
  "privacy": "unlisted", "uploadedAt": null, "source": "out/farm/farm.v1-sample.mp4",
  "sha256": null, "madeForKids": false, "status": "pending" }
```

`aspect` lấy đúng bảng §7 (38 kit `9:16`, `profile-intro` và `website-build-reel` `16:9`, `stickman-meme` `1:1`). `madeForKids` chỉ `true` ở `kids-story`. `durationSec` lấy đúng cột "Dài" của §7.

2. Tạo `tools/youtube/build-kit-videos.mjs` export `readKitVideos(root)` và `renderKitVideosJs(data)`, chạy trực tiếp thì ghi `sokinl-ai/web/kit-videos.js` dạng `window.KIT_VIDEOS = {…};` sort theo id. Validate: thiếu id, `aspect` lạ, `privacy` khác `unlisted` → ném lỗi rõ.

3. Tạo `tools/youtube/build-kit-videos.test.mjs` và `tools/youtube/upload.test.mjs` đúng như plan Task 2 Step 1 và Task 3 Step 1 (chép nguyên test, không đổi tên hàm).

4. Tạo `tools/youtube/upload.mjs`:
   - `buildTitle(kitId, name)`, `shouldSkip(video, fileSha)`, `uploadAll(opts, deps)` đúng chữ ký trong plan.
   - CLI: `--auth`, `--dry-run`, `--only <id>`, `--limit N`, `--resume`.
   - `--auth`: OAuth loopback, đọc `client_id`/`client_secret` từ `.agents/state/oauth-desktop.json` (KHÔNG in ra), mở `http://127.0.0.1:8765`, đổi code lấy refresh token, ghi `.agents/state/youtube.env` mode `600`, scope `https://www.googleapis.com/auth/youtube.upload`.
   - Upload resumable `uploadType=resumable`, chunk 8MB, retry 3 (2s/8s/32s), `privacyStatus:"unlisted"`, `selfDeclaredMadeForKids` theo data. Gặp `quotaExceeded` → trả `blocked`, KHÔNG ném lỗi, exit 0.
   - Sau upload ghi `youtubeId`, `sha256` (sha256 file nguồn), `uploadedAt`, `status:"pending"`; poll `videos.list?part=status` mỗi 60s tối đa 30 phút để đổi `processed`.
   - `--dry-run` không được gọi mạng (test kiểm điều này).

## Ràng buộc cứng

- Không upload thật, không gọi Google API trong task này. Chỉ `--dry-run` và test mock.
- Không in, không log, không copy nội dung `.agents/state/oauth-desktop.json` hay `youtube.env`. Không commit hai file đó.
- Không sửa `sokinl-ai/app/kits.mjs`, `sokinl-ai/web/studio-3d-live.js`, `sokinl-ai/app/projects.mjs`.
- Không thêm dependency npm; dùng `node:test`, `fetch` có sẵn của Node 26, `node:crypto`, `node:http`.
- Tiếng Việt trong tiêu đề/mô tả phải đúng dấu.

## Acceptance (đo được)

- [ ] `node --test tools/youtube/build-kit-videos.test.mjs` → 3 pass.
- [ ] `node --test tools/youtube/upload.test.mjs` → 4 pass.
- [ ] `node tools/youtube/build-kit-videos.mjs` → `sokinl-ai/web/kit-videos.js` tồn tại, đếm được 41 khoá.
- [ ] `node tools/youtube/upload.mjs --dry-run | wc -l` → 41.
- [ ] `node -e "const d=require('./sokinl-ai/data/kit-videos.json'); console.log(Object.keys(d).length)"` → 41.
- [ ] Không file nào ngoài `write_scope` bị sửa.
- [ ] Báo cáo JSON đúng schema, nêu rõ 3 lệnh qc và kết quả.
