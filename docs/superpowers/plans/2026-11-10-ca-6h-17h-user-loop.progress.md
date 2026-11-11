# Tiến độ — ca 06h/17h user-loop

Plan: `docs/superpowers/plans/2026-11-10-ca-6h-17h-user-loop.md`
Thi công: 2026-11-10 23:32 → (TDD: test trước, chạy fail, cài đặt, chạy pass, commit)

| Task | Việc | Trạng thái | Commit | Ghi chú |
|---|---|---|---|---|
| 1 | kit-contract | xong | `c0d86c8` | 11 test offline pass. farm ok 9:16, profile-intro/website-build-reel/stickman-meme bị chặn `aspect_not_vertical`, footage-bum báo thiếu `clip`+`transcript` |
| 2 | brain | xong | `6c7a50d` | 7 test pass. Đọc `.agents/state/fosta.env` → CLOUD_LLM_* (base `https://codex.fosta.app/v1`, model `cx/gpt-6.1-sol`), thiếu key → `{}`, có `redact()` không để key lọt log |
| 3 | evidence | xong | `c3f4b84` | 6 test pass. `tmp/eyes/userloop-<ca>-<HHMM>-<bước>.png`, cờ headless vào cả tên ảnh lẫn JSON |
| 4 | browser + steps 17h | xong | `1593ad7` | 16 test hermetic pass + 1 lần chạy thật ra MP4 (bằng chứng ở §"Lần chạy thật") |
| 5 | queue-writer | xong | `b27963d` | 9 test pass. `writeCandidate`/`pickWinner`/`alreadyDone`/`recordFailure`, `.bak` trước mỗi lần ghi |
| 6 | lock + retry | xong | `59a3e99` | 8 test pass. Khoá `user-shift-<ca>.lock` (wx, TTL 6h, pid chết/quá 6h thì tiếp quản), hồ sơ retry `tmp/user-loop-<ca>-<ngày>.json` |
| 7 | preflight brain (DSH) | chưa | | ngoài phạm vi được giao |
| 8 | title 20h (DSH) | chưa | | ngoài phạm vi được giao |
| 9 | launchd (DSH) | chưa | | ngoài phạm vi được giao |
| 10 | nghiệm thu thật (DSH) | chưa | | ngoài phạm vi được giao |

## Quyết định của người thi công (Task 4)

1. **Đi đường trang kit, không đi ô "Tạo video →" ở trang chủ.** Ô đó gọi `/api/quickstart`
   **không kèm kit**, máy chủ tự đoán kiểu từ câu mô tả: chạy thật 23:46 ngày 10/11 với kit `farm`
   vẫn bị đoán thành kit `comic` → project dùng skill comic-hype, `build-timeline` chết vì
   `unknown scene type "hook"`. Vòng lặp phải dựng **đúng kit của ngày**, nên bấm thẻ kit
   (`button.vcard[data-open="farm"]`) → trang kit gửi `kit: farm` và tự chạy auto-build
   (draft → render → deliver) — đúng một cú bấm của người dùng, đúng một Project.
2. **Nút dựng đã dùng:** `#wsBuild` ("🚀 Tạo Video & Đóng Gói Project Riêng") ở trang kit; khi
   resume thì dùng `#fjBtnRevise` ("✨ Tạo bản vN (giữ bản cũ)") ở trang Project, vì nút chính ở đó
   là `data-step="pipeline"` (chỉ dựng nháp) hoặc `render` còn `--require-review` (chưa có tem gate A+B).
3. **Nút tải MP4:** lấy đúng href của `#fcBtnDownload` / `a[download][href*=".mp4"]` mà giao diện
   hiển thị, tải bằng chính phiên Chrome, rồi mới `ffprobe` (1080×1920, có tiếng, 8–90s).
   Dự án mới luôn có "bản nháp" 16KB ở nút tải, nên **không bao giờ** nhận MP4 khi chưa qua cổng.
4. **Ngưỡng treo:** 60s khi job chưa ghi dòng log nào, 300s khi job đã chạy (render thật có đoạn
   im lặng dài). Ảnh toàn đen (PNG < 20KB) → rơi xuống `--headless=new`, ghi `headlessFallback:true`.

## Ghi chú vận hành

- Queue thật **không bị sửa** trong suốt quá trình thi công: mọi lần chạy đều `--dry-write`,
  test dùng queue copy trong thư mục tạm.
- Project rác do 3 lần chạy hỏng buổi tối (đều do chọn sai kit / lấy nhầm bản nháp):
  `ban-nong-san-loi-ich-ro` (comic), `ban-nong-san-loi-ich-ro-2` (comic). Bản dựng thật:
  `ban-nong-san-loi-ich-ro-3` (farm).

## Lần chạy thật (kit farm, ngày 2) — 2026-11-11 00:13→00:17

Lệnh đã chạy (queue thật **không** bị ghi, vì `--dry-write`):

```
node tools/youtube/user-loop/run-user-shift.mjs --shift 17h --dry-write \
     --kit farm --kit-title "Bán nông sản" --day 2 --timeout-min 25
```

- `ok: true`, `action: "rendered"`, `projectId: "ban-nong-san-loi-ich-ro-4"`,
  `mp4Path: "tmp/Ngay02_farm_v2_17h_Pro.mp4"`, `headlessFallback: false`.
- ffprobe thật: `h264 1080x1920 30fps · 15.10s · aac 48000Hz 2ch · 13.96MB`, md5 `69754f0d…`.
- 12 ảnh bằng chứng `tmp/eyes/userloop-17h-0013-*.png` (trang-chu → chon-che-do-marketing →
  trang-kit → nhap-chu-de → gan-anh → da-tao-project → dang-dung-video ×4 → dung-xong →
  kich-ban-va-mp4) + 2 frame kiểm nội dung `userloop-17h-0018-frame-*.png` + contact sheet
  `userloop-17h-0020-contact.png`.
- Chạy lại y hệt lần 2: `{"ok":true,"skipped":"already-done","reason":"progress_file_done"}`,
  md5 file không đổi → không dựng trùng, không tạo project mới.

### Điều chỉnh so với plan (đã kiểm bằng chạy thật)

- `--kit`/`--day`/`--kit-title`: vì lúc 00:00 ngày 11/11 ca 00h của hệ thống đã xoay queue sang
  `tech`/ngày 3, muốn dựng lại đúng việc của ngày 2 phải ghi đè tường minh. Ba cờ này chỉ dùng khi
  chạy tay; lịch chạy thật không cần.
- Ảnh của kit phải **thu nhỏ trước khi đính** (`preparePhotos`, ffmpeg 1600px): 4 ảnh gốc 31,6MB →
  base64 vượt giới hạn 40MB của `/api/quickstart`, Studio trả "Ảnh/video quá lớn cho một lần".
- `page.setInputFiles` không có trong puppeteer-core 25 (API của Playwright) → dùng
  `elementHandle.uploadFile(...)`.

## Chặn bật lịch (11/11 00:30)

Nghiệm thu máy đạt: `tmp/Ngay02_farm_v2_17h_Pro.mp4` 1080×1920 30fps 15.10s, audio aac 48k 2ch,
md5 `69754f0d…` khác hẳn video mẫu (21s). Nhưng **chưa bật lịch** vì nội dung chưa khớp ảnh:
kịch bản nói "rau vừa hái" trong khi ảnh kit là mít Thái. Cần bước ground chủ đề bằng vision
(design §13.2) rồi chạy lại 17h, đạt mới `--arm`.

## Nghiệm thu lần 2 (11/11 10:06) — đạt, đã bật lịch

- `subject.mjs` gọi vision thật: nhận đúng "Mít Thái" + 3 chi tiết từ 2 khung hình kit farm (20s).
- Chạy lại ca 17h: script "Mít Thái, thấy là thèm" — 5 cảnh đều nói mít (múi vàng cam, nguồn vườn,
  chốt Zalo), khung hình khớp chữ. MP4 `tmp/Ngay02_farm_v2_17h_Pro.mp4` 1080×1920 14.8s có tiếng,
  md5 `c31d277c…`, 4 ảnh thật của kit được đính, project `ban-nong-san-loi-ich-ro`.
- Chạy lại lần 3 → `skipped:"already-done"`.
- Cổng hợp đồng kit: `profile-intro` chặn `aspect_not_vertical`, `unboxing` chặn `missing_assets`.
- Lịch: 4 job `com.sokinl.user-shift-{06h,17h}{,-retry}` đã nạp; 20:00 và 00:00 giữ nguyên.
- Test: `tools/youtube/user-loop/*.test.mjs` 71/71.
