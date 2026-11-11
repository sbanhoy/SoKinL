# YouTube Public + Playlist + Metrics (SoKinL AI)

Ba việc: đăng video lên YouTube dạng **public** vào đúng **Playlist của kit**, kéo **số liệu thật**
về sổ não (`.agents/state/sokinl-intelligence-ledger.json`), và để sổ não tự bơm bài học vào
lúc sinh kịch bản.

## 1. Đăng video (`upload.mjs`)

```bash
# Đăng bản Ngày 1 lên Public, vào Playlist riêng của kit
node tools/youtube/upload.mjs --only english-learning --public \
  --playlist "SoKinL AI · Dạy con tiếng Anh" \
  --source out/g3-samples/english-learning/master-9x16.mp4 \
  --desc-file tmp/eng-day1-description.txt

# Xem trước, không gọi mạng
node tools/youtube/upload.mjs --only english-learning --public --playlist "SoKinL AI · Dạy con tiếng Anh" --dry-run
```

| Cờ | Việc |
|---|---|
| `--public` | `status.privacyStatus = "public"` (mặc định vẫn `unlisted`) |
| `--privacy public\|unlisted\|private` | Đặt thẳng chế độ hiển thị; thắng `--public` |
| `--playlist <kitId\|tên>` | Tự tìm Playlist `SoKinL AI · <tên>`; chưa có thì tạo rồi gắn video vào |
| `--source <path>` | Ghi đè file nguồn cho đúng 1 kit (đường dẫn tuyệt đối hoặc tính từ gốc workspace) |
| `--title`, `--description`, `--desc-file` | Ghi đè tiêu đề / mô tả |
| `--force` | Đăng lại kể cả khi đã có video cùng sha |
| `--retire-previous` | (mặc định bật khi `--public`) đẩy bản cũ cùng kit về `private` |
| `--json` | In JSON để script khác đọc |
| `--dry-run` | Chỉ in kế hoạch, không gọi mạng |

Luật an toàn:

- Chạy lại cùng lệnh **không đăng trùng**: cùng sha + cùng privacy + cùng Playlist thì `skipped=1`.
- Khác sha (bản render mới) thì đăng bản mới và **đẩy bản cũ về private** để kênh không có 2 bản trùng.
- `quotaExceeded` / `uploadLimitExceeded` → dừng, ghi `blocked`, không đốt quota tiếp.
- Token: `.agents/state/youtube.env` (mode 600). Cấp lại quyền: `node tools/youtube/upload.mjs --auth`
  (scope có cả `yt-analytics.readonly` để đo retention).

## 2. Kéo số liệu (`metrics.mjs`)

```bash
node tools/youtube/metrics.mjs --kit english-learning          # ghi vào sổ não
node tools/youtube/metrics.mjs --kit english-learning --json   # chỉ in, không ghi
node tools/youtube/metrics.mjs --playlist "SoKinL AI · Dạy con tiếng Anh"
```

Thang 4.0 (40% tổng điểm 10): view 1.5 · tym 0.75 · comment 0.75 · giữ chân 1.0.
Chưa có scope Analytics thì phần giữ chân = 0 (trần thực tế 3.0/4.0) và sổ não ghi
`analyticsAvailable: false` kèm nhắc cấp lại quyền — không bịa số.

## 3. Sổ não tự dạy kịch bản

`sokinl-ai/app/tools/intelligence-ledger.mjs` đọc sổ não (cache theo mtime), bơm vào system prompt của
`simple-draft.mjs` và `viral-kits-engine.mjs`: điểm YouTube Public của kit, 5 bài học gần nhất,
và luật nội lực 3.5/6.0 (truyền cảm hứng + bằng chứng thật, giản dị dễ hiểu).
Sổ não hỏng/thiếu → prompt giữ nguyên, không làm chết việc dựng.

## 4. Lịch chạy tự động — chia 2 bên

Vòng lặp 41 kit chia việc theo `.agents/tasks/dsh-sokinl-dna-youtube-public-loop.md` mục 1.5:

| Ca | Ai làm | Ở đâu | Chạy lại nếu trượt |
|---|---|---|---|
| `06h` | máy: Chrome thật dựng bản Basic trên Studio (user-loop) | `com.sokinl.user-shift-06h` | 06:30, 07:30 |
| `17h` | máy: Chrome thật dựng bản Pro + chốt A/B (user-loop) | `com.sokinl.user-shift-17h` | 17:30, 18:30 |
| `20h` | máy: đăng public + Playlist + kéo metrics | `com.sokinl.shift-20h` | 20:30, 21:30, 22:30 |
| `00h` | máy: xoay queue sang ngày mới (1 lần/ngày) | `com.sokinl.shift-00h` | 00:30, 01:30 |

Từ 11/11/2026 máy tự dựng cả 06h/17h bằng Chrome thật (`tools/youtube/user-loop/`), lịch riêng do
`bash tools/youtube/install-user-loop-launchd.sh` cài; script `install-shift-launchd.sh` chỉ lo
20h + 00h. `run-shift.mjs --shift 06h|17h` vẫn còn code ffmpeg (cắt lại video mẫu) nhưng chỉ để chạy
tay khi cần đối chứng; đăng nó lên kênh là sai nội dung vì đó không phải video của ngày.
Muốn cài lại đường đó: `install-shift-launchd.sh --with-render-shifts`.

Cài / cập nhật / gỡ lịch của máy:

```bash
bash tools/youtube/install-shift-launchd.sh            # chỉ 20h + 00h (+ ca chạy lại)
bash tools/youtube/install-shift-launchd.sh --print    # chỉ in plist
bash tools/youtube/install-shift-launchd.sh --remove   # gỡ sạch
```

Job gọi `tools/youtube/shift-run.sh <ca> [always|onchange]` chứ không gọi thẳng node, vì cần
báo tin khi không có ai ngồi trước máy: mỗi lần chạy ghi 1 dòng vào `.agents/state/shift-runs.log`,
ca chính gửi Telegram 1 dòng, ca chạy lại chỉ gửi khi có việc thật hoặc lỗi.

Chống trùng và chống xoay 2 lần nằm trong `run-shift.mjs`, không nằm ở lịch:

- Khoá `.agents/state/locks/shift-<ca>.lock` tạo bằng `wx` (atomic), pid + ISO, TTL 6h,
  lock chết thì tiếp quản. Hai tiến trình cùng ca thì một chạy, một `{"skipped":"locked"}` exit 0.
- Ca 20h bỏ qua khi `selectedWinner.uploadedAt` đã là hôm nay, nên chạy lại 3 lần vẫn chỉ 1 video;
  chưa có `selectedWinner` thì đứng yên và báo Telegram, không tự lấy video mẫu đăng thay.
- Ca 00h chỉ xoay khi `queue.currentDate < hôm nay`. Riêng ngày hỏng nguồn do chính ca 06h ffmpeg
  ghi (`shift:"06h"`, `reason:"missing_source_render"`) thì xoay tiếp và ghi vào `queue.skippedDays`;
  lỗi do user-loop/Studio ghi thì **không** tự xoay qua, để người xử lý.

Lớp kiểm thứ hai trong chat DSH: lịch 20:40 và 00:40 trên session riêng (`new_once`), chỉ kiểm và vá.

## Test

```bash
node --test tools/youtube/run-shift.test.mjs tools/youtube/shift-run.test.mjs   # lịch + vỏ bọc
node --test tools/youtube/upload.test.mjs tools/youtube/metrics.test.mjs \
            tools/youtube/build-kit-videos.test.mjs \
            sokinl-ai/app/tools/intelligence-ledger.test.mjs
```
