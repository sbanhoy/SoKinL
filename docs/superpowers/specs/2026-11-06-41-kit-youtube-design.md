# 41 kit studio: video mẫu YouTube, gif ở lưới, dọn local

Ngày 2026-11-06. Người duyệt: anh Long. Trạng thái: chờ duyệt.

## 1. Việc này để làm gì

Studio phải hiện đủ **41 kit**. Mỗi kit coi là **hoàn thiện** khi có đủ: thẻ trên lưới trang chính, tạo được project, gif 4 giây phát trên thẻ, và một video mẫu xem được ở trang con của kit.

Lưới trang chính phát **gif** (nhẹ, tự chạy). Trang con phát **bản gốc có tiếng** qua **YouTube nhúng** (unlisted). Khung nhúng phải nhận cả video dọc, ngang và vuông vì danh mục có ba tỉ lệ.

Kit nào đã hoàn thiện thì **dọn dữ liệu nặng trên máy** để lấy lại ổ đĩa. Máy còn 12GB trống trên 228GB, workspace chiếm 41GB.

## 2. Hiện trạng đo ngày 2026-11-06

| Hạng mục | Số đo | Ghi chú |
|---|---|---|
| Kit trong `sokinl-ai/app/kits.mjs` | 41 | `HIDDEN_KITS` rỗng, API trả đủ 41 |
| Entry trong `TYPES` (UI) | 40 | thiếu `website-build-reel` |
| Kit hiện trên lưới | 37 | trừ 3 kit trong `HIDDEN_KIT_IDS` |
| Kit tạo được project | 41 | đã test thật: `POST /api/projects` cho `footage-bum` và `unboxing` trả 201 (nhánh `createMode:"kit-copy"` copy nguyên `skillDir()`), không cần viết scaffold |
| Gif trong `web/thumbs` | 13 | `tools/kit-gifs/build.sh` hardcode 13 dòng nguồn |
| Video nguồn cho 41 kit | 41/41 có, tổng 1,5GB | đều h264 + aac; 38 bản 9:16, 2 bản 16:9, 1 bản 1:1 |
| File nặng | 5 file > 100MB | `documentary` 171MB, `travel-spot` 129MB, `news-reel` 119MB, `comic` 128MB, `woodcut-film` 108MB |
| File dài | 2 file > 3 phút | `documentary` 480s, `science-paper` 200s |
| Credential YouTube | không có | không có `gcloud`, không có `client_secret*.json`, không có biến `YOUTUBE_*` trong `.env` |
| Server static | không hỗ trợ Range | chỉ ảnh hưởng nếu phát file local, không ảnh hưởng YouTube |

## 3. Mục tiêu, không mục tiêu, anti-goal

**Mục tiêu**

- G1: lưới hiện đủ 41 kit.
- G2: cả 41 kit tạo được project từ studio.
- G3: mỗi kit có gif 4 giây trên thẻ.
- G4: mỗi kit có một video YouTube unlisted nhúng ở trang con, khung đúng tỉ lệ.
- G5: thu hồi ≥ 3GB dữ liệu local mà không mất bản gốc đang cần.
- G6: có script đo "kit hoàn thiện" để lần sau không đếm bằng mắt.

**Không làm**

- Không sửa engine render của kit.
- Không làm lại 13 gif đã có nếu vẫn đạt chuẩn.
- Không đăng công khai video (tất cả unlisted).
- Không làm SEO, playlist, thumbnail YouTube (YouTube tự lấy frame).

**Anti-goal** (làm xong mà vẫn coi là hỏng)

- Video nhúng chết (404, private, chủ kênh tắt nhúng) mà UI không phát hiện.
- Gif > 1MB làm lưới tải chậm.
- Xoá bản gốc trước khi YouTube xử lý xong video.

## 4. Ràng buộc

- **Quota YouTube Data API**: 10.000 unit/ngày; `videos.insert` tốn 1.600 unit → **6 upload/ngày/kênh**. 41 video mất **7 ngày** nếu không được tăng quota. Script phải dừng êm khi hết quota và chạy tiếp hôm sau.
- **OAuth bắt buộc**: dùng OAuth client kiểu **Desktop app** (loopback `http://127.0.0.1:<port>`), không dùng device flow vì device code cần client "TV and Limited Input". Refresh token lưu `.agents/state/youtube.env` (đã gitignore, mode 600), không in ra log.
- **Trạng thái app OAuth**: nếu app còn "Testing", refresh token hết hạn sau **7 ngày**, đúng bằng cửa sổ 41 upload → đứt giữa đường. Phải bấm **Publish app** (unverified vẫn dùng được với tài khoản của anh, chỉ hiện cảnh báo "Google hasn't verified this app").
- **Shorts**: video dọc ≤ 60 giây do YouTube tự xếp vào Shorts. Khoảng 30/41 nguồn rơi vào trường hợp này. Shorts vẫn nhúng được qua `/embed/<id>` và vẫn xem unlisted bằng link; chỉ khác player và cách hiện trên kênh. Chấp nhận Shorts, không letterbox.
- **Kênh mới** có thể bị giới hạn số upload/ngày thấp hơn quota; script phải đọc lỗi và dừng, không retry vô hạn.
- **Nhạc bản quyền**: video mẫu dùng nhạc soạn tay/CC0, nhưng YouTube vẫn có thể gắn Content ID. Chấp nhận rủi ro; ghi nhận video nào bị cảnh báo.
- **Made-for-kids**: `kids-story` phải khai `selfDeclaredMadeForKids = true` theo luật FTC, nếu không kênh bị phạt.
- **Tỉ lệ**: 38 kit 9:16, 2 kit 16:9 (`profile-intro`, `website-build-reel`), 1 kit 1:1 (`stickman-meme`). Khung trang con phải dùng đúng tỉ lệ này, không ép 16:9.
- **Mobile**: 9:16 nhúng trong iframe rất cao; trên desktop phải giới hạn chiều cao, nếu không video tràn khỏi màn hình.

## 5. Phương án đã cân nhắc

| | Video ở trang con | Dung lượng thêm | Dọn được | Vướng |
|---|---|---|---|---|
| A. Local 720p | `<video>` phát file trong `web/videos/` | +350MB | Xoá master, giữ 720p | Phải transcode 41 clip; server phải thêm Range để tua |
| B. YouTube | iframe `youtube-nocookie` | ~0 | Xoá gần hết | Phải có 41 link; phụ thuộc mạng và kênh |
| C. Lai | Có link thì iframe, chưa có thì local | +350MB ban đầu | Xoá dần | Như A, thêm trường dữ liệu |

**Anh Long chọn B** (2026-11-06): YouTube, khung linh hoạt cho dọc và ngang. Lý do: giải phóng ổ đĩa là mục tiêu thật, và nhúng YouTube không cần transcode 41 clip.

Tradeoff chấp nhận: trang con cần mạng; nếu kênh bị gỡ video thì phải có poster dự phòng và gate phát hiện.

## 6. Thiết kế

### 6.0 Mốc xuất phát

Cây làm việc đang bẩn: `sokinl-ai/app/kits.mjs` (+542 dòng, đã có `website-build-reel`, `HIDDEN_KITS` rỗng) và `sokinl-ai/web/studio-3d-live.js` (+5.148/−1.924 dòng) chưa commit. Trước khi build phải commit hai file này thành một mốc, để mọi thay đổi của việc 41 kit nằm trên một diff sạch và rollback được.

Không đụng `video-kit-vn/` và `docs/` ở gốc: `session-b4c418e6` đang giữ khoá (5 giờ) cho việc "footage-bum lên sóng".

### 6.1 Dữ liệu video mẫu

File mới `sokinl-ai/data/kit-videos.json`, khoá theo id kit:

```json
{
  "farm": {
    "youtubeId": "dQw4w9WgXcQ",
    "aspect": "9:16",
    "durationSec": 21,
    "title": "Bán nông sản — video mẫu | SoKinL Studio",
    "privacy": "unlisted",
    "uploadedAt": "2026-11-07T10:12:00+07:00",
    "source": "out/farm/farm.v1-sample.mp4",
    "sha256": "…",
    "madeForKids": false,
    "status": "processed"
  }
}
```

`app/kits.mjs` đọc file này và gắn vào `KITS[id].video`. Không hardcode id YouTube trong `kits.mjs` để đổi link không phải sửa code.

`status`: `pending` (đã upload, chưa xử lý xong) · `processed` · `failed` · `blocked` (quota/kênh).

### 6.2 Script upload

`tools/youtube/upload.mjs` (Node, không thêm dependency nặng):

- `--auth`: OAuth loopback (mở browser, nhận code ở `http://127.0.0.1:8765`, đổi lấy refresh token), lưu token vào `.agents/state/youtube.env` (mode 600). Không dùng device flow.
- `--dry-run`: in bảng 41 kit sẽ upload, tiêu đề, tỉ lệ, dung lượng; không gọi mạng.
- `--only <id>`, `--limit N`, `--resume`: chạy tiếp từ kit chưa có `youtubeId`.
- Upload resumable, chunk 8MB, retry 3 lần với backoff; dừng ngay khi gặp `quotaExceeded` và ghi `blocked`.
- Idempotent: đã có `youtubeId` + `sha256` khớp file nguồn thì bỏ qua.
- Sau upload, chờ `status.processed` bằng `videos.list?part=status,processingDetails` (tối đa 30 phút, hỏi mỗi 60 giây), rồi ghi `processed`.
- `kids-story` set `madeForKids: true`; các kit khác `false`.
- Không in token, không in `client_secret`.

Tiêu đề: `<tên kit> — video mẫu | SoKinL Studio`. Mô tả: 1 câu `result` của kit + `Dựng bằng SoKinL Studio: <link studio>` + 3 hashtag theo `cat`.

### 6.3 UI

**Lưới trang chính** (giữ nguyên cơ chế hiện tại, bỏ hardcode):

- `KIT_GIF` sinh từ `kit-videos.json`/có file `web/thumbs/<id>.gif`, không còn danh sách 13 id trong JS.
- Ảnh `loading="lazy"`, gif chỉ đổi khi hover/fine pointer (đã có).

**Trang con kit** (`.ap-shot`):

- Mặc định: poster `web/thumbs/<id>.jpg` + nút play phủ giữa.
- Bấm: chèn `<iframe src="https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&modestbranding=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen>`. Không tải iframe trước khi bấm (tránh 41 iframe).
- Khung: `aspect-ratio` theo `video.aspect` (9/16, 16/9, 1/1); `max-height: 70vh` với 9:16 để không tràn desktop; iframe `width/height: 100%`.
- Kit chưa có `youtubeId`: poster + nhãn "Video mẫu đang cập nhật", không vỡ layout, không hiện nút play chết.
- Nếu iframe không tải được (chặn nhúng): hiện link "Mở trên YouTube" thay vì khung trống. Dùng `onerror` không bắt được iframe cross-origin, nên đặt link dự phòng ngay dưới khung.

### 6.4 Gif

`tools/kit-gifs/build.sh` đổi từ `MAP` hardcode sang đọc `tools/kit-gifs/sources.tsv` (id, file nguồn, giây bắt đầu, cap KB) do người viết plan chốt từ bảng §7. Thang chất lượng giữ nguyên. Luật cap:

- 9:16: width 400, cap 950KB.
- 16:9: width 640, cap 900KB (khung ngang rộng nên cần ít chiều cao hơn).
- 1:1: width 480, cap 700KB.
- Giây bắt đầu mặc định 6; kit có hook muộn (documentary, science-paper) chọn giây theo bảng §7.

**Làm lại cả 41 gif từ nguồn §7**, không giữ 13 cái cũ: nguồn cũ khác (ví dụ `farm` lấy từ `releases/2026-10-23/…`), và 3 cái vượt cap mới (`property` 1,36MB, `footage-bum` 1,33MB, `farm` 1,04MB). Một nguồn, một thang chất lượng, một luật cap thì gate mới đo được.

### 6.5 Mở ba kit đang ẩn (không cần viết scaffold)

Kiểm lại ngày 2026-11-06: cả 41 kit đã tạo được project. `footage-bum`, `unboxing`, `life-problem` dùng `createMode:"kit-copy"` nên `projects.mjs` copy thẳng `skillDir()`, không cần `new-project.mjs`. Việc thật chỉ là bỏ ba id khỏi `HIDDEN_KIT_IDS` trong `studio-3d-live.js`.

Thêm `website-build-reel` vào `TYPES` (đủ trường như các kit khác: `id, name, cat, tags, okNoAsset, sub, art, layout, meshName, canDo, need, result, forWho, ideas, example`), lấy nội dung từ entry `kits.mjs` của kit đó.

Không đụng `video-kit-vn` và `docs` ở gốc: chat `session-b4c418e6` đang giữ khoá hai thư mục này cho việc "footage-bum lên sóng".

### 6.6 Cổng "kit hoàn thiện"

`tools/kit-gate/complete.mjs`:

- Đọc 41 kit từ `kits.mjs` + `kit-videos.json` + `web/thumbs`.
- Kiểm 5 điều: có entry `TYPES`; scaffold tạo được project; có `<id>.gif`; có `youtubeId` với `status=processed`; `aspect` trong data khớp `kitAspect()`.
- In bảng 41 dòng, exit 1 nếu thiếu. `--json` cho máy đọc.
- Đây là định nghĩa "hoàn thiện" chính thức, thay cho đếm tay.

### 6.7 Dọn local

`tools/kit-gate/clean.mjs --dry-run | --apply [--only <id>]`:

- Hai nhóm, hai điều kiện khác nhau:
  - **Nhóm an toàn, xoá được ngay** (không phải bản nguồn): `out/<id>/history/`, `out/<id>/archive/`, `out/<id>/versions/`, `out/<id>/sample-project/`, `kits/kit-<id>/renders/history/`, `kits/kit-<id>/out/versions/`, `tmp/` cũ hơn 7 ngày. Điều kiện: nguồn trong bảng §7 còn tồn tại và gif của kit đã có.
  - **Nhóm bản nguồn** (file trong bảng §7): chỉ xoá khi `youtubeId` đã `processed`.
- Giữ: `qc.json`, `data/`, `assets/` cần để render lại, source code, `sokinl-ai/web/thumbs/`.
- `--only <id>` cho phép dọn từng kit, không phải chờ đủ 41.
- `--apply` in tổng dung lượng thu hồi; không xoá gì ngoài danh sách trắng; từ chối xoá bản nguồn nếu chưa `processed`.

Ước tính thu hồi: history 611MB + archive 499MB + renders cũ 1.3GB + versions 466MB + sample-project 158MB + tmp 714MB ≈ **3,2GB** (một phần chồng lấn, con số thật do `--dry-run` in).

## 7. Bảng nguồn video mẫu (41 kit)

Luật chọn: file mới nhất trong thư mục của chính kit, bỏ `history/`, `archive/`, `versions/`, `sample-project/`; riêng `review` lấy từ `out/house-review/sunview-go-dua/`.

| Kit | Tỉ lệ | File nguồn | MB | Dài |
|---|---|---|---|---|
| farm | 9:16 | out/farm/farm.v1-sample.mp4 | 62 | 21s |
| tech | 9:16 | out/tech/tech.v1-sample.mp4 | 9.5 | 28s |
| comic | 9:16 | out/comic/comic.v1-sample.mp4 | 128 | 19.7s |
| option-compare | 9:16 | out/option-compare/option-compare.mp4 | 5.6 | 25.9s |
| explainer | 9:16 | out/explainer/explainer.v2-cauke.mp4 | 36.7 | 78.4s |
| product-promo | 9:16 | out/product-promo/product-promo.v1-sample.mp4 | 5.4 | 16s |
| profile-intro | 16:9 | out/profile-intro/profile-intro.v1-sample.mp4 | 77 | 38s |
| english-learning | 9:16 | out/english-learning/english-learning.v1-sample.mp4 | 4.2 | 20s |
| big-canvas | 9:16 | out/big-canvas/big-canvas.v4-troncanh.mp4 | 61.6 | 78s |
| life-problem | 9:16 | out/life-problem/life-problem-metro-dab17194-011126.mp4 | 68.4 | 30.5s |
| property | 9:16 | out/property/property.v1-sample.mp4 | 8.8 | 25s |
| review | 9:16 | out/house-review/sunview-go-dua/review.v3-clean.mp4 | 7.3 | 32.5s |
| kinetic-type | 9:16 | kits/kit-kinetic-type/renders/master-9x16.mp4 | 8.9 | 15s |
| saas-demo | 9:16 | out/saas-demo/saas-demo.v4-render.mp4 | 3.6 | 12s |
| app-teardown | 9:16 | kits/kit-app-teardown/renders/master-9x16.mp4 | 10.2 | 15s |
| website-build-reel | 16:9 | out/website-build-reel/master-16x9.mp4 | 11.2 | 20s |
| footage-bum | 9:16 | out/footage-bum/footage-bum.v1-90s.mp4 | 71.5 | 90s |
| unboxing | 9:16 | out/unboxing/master-9x16.mp4 | 5.9 | 25s |
| kids-story | 9:16 | kits/kit-kids-story/renders/master-9x16-af.mp4 | 25.1 | 82s |
| food-recipe | 9:16 | out/food-recipe/master-9x16.mp4 | 13.5 | 25s |
| book-summary | 9:16 | out/book-summary/master-9x16.mp4 | 18.7 | 72s |
| travel-spot | 9:16 | out/travel-spot/master-9x16.mp4 | 129.3 | 43.6s |
| hiring | 9:16 | out/hiring/master-9x16.mp4 | 11.1 | 22.6s |
| learning-path | 9:16 | out/learning-path/master-9x16.mp4 | 9.9 | 20.6s |
| myth-busting | 9:16 | out/myth-busting/master-9x16.mp4 | 12.7 | 21.4s |
| product-launch | 9:16 | out/product-launch/master-9x16.mp4 | 5.9 | 12.4s |
| english-listening | 9:16 | out/english-listening/master-9x16.mp4 | 15.6 | 40.4s |
| system-decode | 9:16 | out/system-decode/master-9x16.mp4 | 28.7 | 57.7s |
| whiteboard-draw | 9:16 | out/whiteboard-draw/master-9x16.mp4 | 21.6 | 49.4s |
| beat-motion | 9:16 | out/beat-motion/master-9x16.mp4 | 7.4 | 30s |
| math-formula | 9:16 | out/math-formula/master-9x16.mp4 | 13.7 | 54s |
| niche-explainer | 9:16 | out/niche-explainer/master-9x16.mp4 | 17.7 | 56.6s |
| stickman-meme | 1:1 | out/stickman-meme/master-9x16.mp4 | 6.5 | 8s |
| science-paper | 9:16 | out/science-paper/master-9x16.mp4 | 72.2 | 200s |
| cinematic-explain | 9:16 | out/cinematic-explain/cinematic-explain.v2-tuong-phan.mp4 | 19.3 | 30s |
| paper-collage | 9:16 | out/paper-collage/paper-collage.v4-gon-duoi.mp4 | 48 | 62s |
| woodcut-film | 9:16 | out/woodcut-film/woodcut-film.mp4 | 108.5 | 165s |
| animated-lecture | 9:16 | out/animated-lecture/animated-lecture.v2-vuot-chu.mp4 | 40.5 | 180s |
| mascot-3d | 9:16 | out/mascot-3d/mascot-3d.v3-nhac-14s.mp4 | 5.2 | 14s |
| news-reel | 9:16 | out/news-reel/news-reel.v1-apollo11.mp4 | 118.6 | 55s |
| documentary | 9:16 | out/documentary/documentary.mp4 | 171.1 | 479.8s |

## 8. Việc còn để người lập plan quyết

- Chọn giây bắt đầu gif cho từng kit (mặc định 6; các kit hook muộn cần xem frame).
- Tiêu đề/mô tả/hashtag chính xác từng kit (lấy `result` + `cat`).
- Có nên transcode 5 file >100MB trước khi upload (mặc định không; upload resumable chịu được).
- Chunk size, timeout, số lần retry.

## 9. Rủi ro

| Rủi ro | Xử lý |
|---|---|
| Quota 6 upload/ngày → 7 ngày | Chia đợt theo ngày; script dừng êm, chạy tiếp; báo anh tiến độ mỗi đợt |
| Kênh mới bị chặn upload | Script đọc lỗi, ghi `blocked`, không retry; báo anh xác minh kênh |
| Video bị gỡ do bản quyền nhạc | Kiểm Content ID sau upload; ghi vào `kit-videos.json`; thay nhạc nếu cần |
| Nhúng bị chặn (chủ kênh tắt) | Link dự phòng "Mở trên YouTube" dưới khung |
| Xoá local mất bản gốc | Chỉ xoá khi `status=processed` + gate pass; giữ 1 file nguồn/kit; `--dry-run` trước |
| Gif quá nặng | Thang chất lượng tự hạ; gate kiểm dung lượng |

## 10. Nghiệm thu

1. `node tools/kit-gate/complete.mjs` → 41/41 hoàn thiện, exit 0.
2. Mở studio: lưới có 41 thẻ, mỗi thẻ có gif chạy.
3. Mở 3 kit đại diện (`farm` 9:16, `website-build-reel` 16:9, `stickman-meme` 1:1): khung đúng tỉ lệ, bấm play phát có tiếng.
4. `POST /api/projects` cho `footage-bum` và `unboxing` → 201 (đã đúng trước khi làm, kiểm lại để không hồi quy).
5. `node tools/kit-gate/clean.mjs --dry-run` in ≥3GB sẽ thu hồi; `--apply` xong, studio vẫn chạy như (2)(3).
