# Thiết kế: ca 06h/17h do "người dùng thật" trên Chrome, thay Gemini

- Ngày: 2026-11-10 (sửa lần 2 sau builder check 23:30)
- Người đặt: anh Long. Người viết: DSH (`session-2d234d73`)
- Trạng thái: chờ anh duyệt (còn 3 câu ở §12)

## 1. Ý định và vì sao

Hai lịch 06:00 và 17:00 phải do **một tiến trình mở Chrome thật, vào Studio, bấm từng bước như
người dùng đang ngồi trước máy** — không phải code gọi thẳng dịch vụ. Gemini được giao việc này
nhưng chọn đường code (ghi đè `run-shift.mjs`, cắt lại video mẫu), nên kết quả không phải video mới
của ngày. Anh tắt PC thì Mac mini vẫn chạy: việc này phải nằm trọn trên Mac mini.

Vì sao quan trọng: `tools/youtube/upload.mjs` đang đăng chính video mẫu của kit lên kênh công khai,
tiêu đề cứng `"<kit> — video mẫu | SoKinL Studio"`. Vòng lặp hiện tại không sản xuất nội dung mới.
Cướp việc Gemini = khâu dựng video mới phải sinh ra video thật.

## 2. Mục tiêu

1. 06:00: Chrome thật mở Studio, chạy chế độ **"Làm nhanh đăng MXH"** cho kit của ngày, ra 1 video
   9:16 mới, ghi vào `queue.candidates.candidate_6h`.
2. 17:00: chế độ **"Edit chuyên sâu sau Marketing"** cho cùng kit, ra bản thứ hai, ghi
   `candidate_17h`, chấm rubric, chọn bản thắng, ghi `selectedWinner` `READY_FOR_20H_UPLOAD`.
3. Mỗi bước có ảnh chụp làm bằng chứng; lỗi thì dừng rõ ràng + Telegram, không đoán.
4. Chạy tiếp được khi anh tắt PC, không cần Gemini.

## 3. Không làm (non-goals)

- Không sửa app Gemini, không đụng lịch bên Gemini (anh tắt bên đó — xem §12 câu 1).
- Không đăng gì lên YouTube ở 06h/17h. Đăng vẫn là ca 20h.
- **Không sửa UI công khai của Studio.** Hệ quả đã chấp nhận: trang SoKinL Review hiện không có nút
  "Chuẩn hoá kịch bản"/"Render", nên 17h **không** dùng các nút đó (xem §7.3).
- Không xoá MP4 cũ, không sửa tay `daily-publish-queue.json`.

## 4. Chống mục tiêu (làm ra cũng tính là thất bại)

- Đăng lại video mẫu, hoặc bản cắt/scale của mẫu.
- "Chạy như người dùng" mà thực chất gọi thẳng endpoint nội bộ ở mọi bước.
- Báo xong khi chưa có MP4 dựng mới, hoặc không có ảnh chụp.
- Máy im lặng thất bại: sáng ra không có video mà không ai biết.
- Đẻ project rác: retry phải resume project đang dở, không tạo mới (§7.4).

## 5. Ràng buộc đã kiểm

- Máy này là Mac mini (`Mac16,10`), `sleep 0`.
- Studio chạy sẵn ở `http://127.0.0.1:4317`, không cần mật khẩu (`SOKINL_ACCESS_TOKEN` trống).
- Chrome thật ở `/Applications/Google Chrome.app`; `tools/browse.mjs` lái được (đã chụp
  `tmp/eyes/studio-home-2317.png`).
- Trang chủ đúng 2 chế độ: "Làm nhanh đăng MXH" và "Edit chuyên sâu sau Marketing".
- **Luồng thật của UI** (builder check xác nhận bằng code): trang chủ gọi `/api/quickstart` →
  tạo Project + viết kịch bản v1, **chưa render**; nút **"Dựng video"** nằm ở trang project.
  Trang Review là FrameJam thuần (bình luận, Finish review), không có nút render/refine.
- Não viết kịch bản: `https://codex.fosta.app/v1`, key `.agents/state/fosta.env`, model
  `cx/gpt-6.1-sol`. Studio nhận qua env `CLOUD_LLM_PROVIDER/BASE_URL/API_KEY/MODEL`.
- `upload.mjs` đặt tiêu đề cứng và ghi đè entry theo kitId; ca 20h không đọc `title` từ queue.

## 6. Cách làm đã cân nhắc

| # | Cách | Được | Mất | Chọn |
|---|---|---|---|---|
| 1 | Chrome thật + Puppeteer bấm UI từng bước | đúng "người dùng thật", có ảnh bằng chứng | chậm, dễ vỡ khi UI đổi | **chọn** |
| 2 | Gọi thẳng endpoint UI gọi | nhanh, bền | đúng kiểu code anh vừa chê | loại |
| 3 | Nửa nửa: Chrome giữ phiên, đọc tiến trình qua API | ít vỡ hơn | bằng chứng yếu | loại |

## 7. Thiết kế

### 7.1 Thành phần (mới, gọn trong `tools/youtube/user-loop/`)

- `run-user-shift.mjs` — điều phối 1 ca: nạp cấu hình, mở Chrome, chạy bước, ghi bằng chứng,
  in 1 dòng JSON tổng kết cuối, exit 0/1 như `run-shift.mjs`.
- `steps.mjs` — từng bước UI, mỗi bước có `assert` + ảnh chụp khi lỗi.
- `brain.mjs` — dựng env não LLM từ `.agents/state/fosta.env`.
- `kit-contract.mjs` — hợp đồng từng kit (aspect, có tiếng hay không, `requiredAssets`,
  `voiceDefault`) đọc từ `sokinl-ai/data/kit-videos.json` + `sokinl-ai/app/kits.mjs`.
- `evidence.mjs` — ảnh `tmp/eyes/userloop-<ca>-<HHMM>-<bước>.png` + JSON.
- `run-user-shift.test.mjs` — test không cần mạng: chọn chế độ theo ca, tính tên file đích, đường
  dẫn ảnh, parse JSON tổng kết, quyết định skip theo hợp đồng kit.

### 7.2 Luồng ca 06h ("Làm nhanh đăng MXH")

1. Đọc queue → `kitId`, `dayIndex`, `kitTitle`. Đã có `candidate_6h` hôm nay → exit 0
   `{"skipped":"already-done"}`.
2. **Cổng hợp đồng kit** (§7.6): kit không đạt hợp đồng (16:9, thiếu asset bắt buộc, `footage-bum`
   cần clip+transcript…) → **không dựng**, ghi `failedRenderKits[{shift:"user-06h", reason:"kit_contract_blocked", detail}]`
   rồi exit 0; ca 00h sẽ xoay qua và ghi `skippedDays`. Không bao giờ kéo giãn 16:9 thành 9:16.
3. Mở `http://127.0.0.1:4317/`, chọn "Làm nhanh đăng MXH", nhập chủ đề (1 câu tiếng Việt lấy từ
   tên kit + ý chính của kit + bài học gần nhất **chỉ đọc**), bấm "Tạo video →". Chụp ảnh mỗi bước.
4. Trang project mở ra → chụp ảnh kịch bản v1 → bấm **"Dựng video"**.
5. Chờ render: poll DOM 10 giây/lần, tối đa 20 phút, 60 giây chụp 1 ảnh.
6. Lấy MP4 bằng đúng điều khiển của giao diện. Nếu giao diện không có nút tải, dùng đường dẫn
   render mà chính trang đó hiển thị — **phải ghi rõ trong code đang lấy đường nào và vì sao**.
   Đích: `tmp/Ngay<NN>_<kit>_v1_6h_Basic.mp4`.
7. `ffprobe`: 1080×1920 (hoặc đúng aspect khai báo của kit), có audio nếu kit có `voiceDefault`,
   dài 8–90 giây. Sai → dừng, `failedRenderKits` với `reason:"bad_output"`.
8. Ghi `queue.candidates.candidate_6h` (thêm `topic`, `projectId`, `title`, `description` — xem §7.7),
   `queue.status = "AWAITING_17H_PRO_AND_AB_SELECTION"`, chụp ảnh cuối.

### 7.3 Luồng ca 17h ("Edit chuyên sâu sau Marketing")

1. Đã có `candidate_17h` hôm nay → exit 0 `{"skipped":"already-done"}`.
2. Cùng cổng hợp đồng kit như §7.2 bước 2.
3. Mở Studio, chọn "Edit chuyên sâu sau Marketing", nhập chủ đề **khác 06h** (nghiêng lợi ích +
   CTA, sinh từ dữ liệu kit, ghi lại vào queue để chứng minh khác), bấm "Tạo video →".
4. Trang project → chụp kịch bản v2 → bấm **"Dựng video"** (đây là "render" thật của UI; Review
   không có nút này nên **bỏ hẳn bước refine** đã ghi ở bản 1).
5. Chờ, lấy MP4 → `tmp/Ngay<NN>_<kit>_v2_17h_Pro.mp4`, `ffprobe` như trên.
6. Chấm `measureVideoRubricV1_1` cho cả 2 bản, chọn bản thắng (điểm 17h ≥ 6h thì 17h thắng),
   ghi `selectedWinner` `READY_FOR_20H_UPLOAD` + `title`/`description` (§7.7) theo schema hiện có.

### 7.4 Lịch, chống trùng, retry

- LaunchAgent `com.sokinl.user-shift-06h` (06:00; chạy lại 06:30, 07:30) và
  `com.sokinl.user-shift-17h` (17:00; chạy lại 17:30, 18:30), gọi `run-user-shift.mjs`.
- Khoá `.agents/state/locks/user-shift-<ca>.lock` bằng `wx`, TTL 6h — dùng lại cơ chế của
  `run-shift.mjs`, không viết cơ chế thứ hai.
- Retry **resume**: `queue.candidates.candidate_6h.projectId` (hoặc `tmp/user-loop-<ca>-<ngày>.json`
  ghi projectId + bước đã xong) → mở lại đúng project, không tạo project mới. Chỉ tạo mới khi chưa
  có projectId nào cho ngày đó. Mỗi ngày tối đa 1 project/ ca.
- Nếu cả 3 lần của 1 ca đều hỏng: ghi `failedRenderKits` đúng shape `{shift:"user-06h",
  reason:"…"}` + Telegram. Không tự bỏ ngày, không tự xoay (chính sách xoay do anh chốt — §12 câu 2).

### 7.5 Não LLM

`sokinl-ai/app/preflight.mjs` `envFor()`: nếu có `FOSTA_KEY` (đọc `.agents/state/fosta.env`) thì đặt
`CLOUD_LLM_PROVIDER=openai`, `CLOUD_LLM_BASE_URL=https://codex.fosta.app/v1`,
`CLOUD_LLM_API_KEY=FOSTA_KEY`, `CLOUD_LLM_MODEL=cx/gpt-6.1-sol`; thiếu key thì giữ nguyên
Command-Code mặc định. Khởi động lại Studio một lần để nhận env.

### 7.6 Hợp đồng kit (mới, để không bao giờ đăng sai nội dung)

Bảng hợp đồng sinh từ dữ liệu có thật (`kit-videos.json`, `kits.mjs`), mỗi kit gồm:

- `aspect`: 9:16 mặc định; 16:9 (`profile-intro`, `website-build-reel`…) → **không đưa vào vòng
  dọc** trừ khi anh muốn nhánh riêng.
- `requiredAssets`: `photos`, `footage`, `transcript`… thiếu nguồn → block, ghi lý do.
- `voiceDefault`: `null` → cho phép video không tiếng, nới assert audio cho đúng kit đó.

Kit bị block **không chặn vòng quay**: ghi `failedRenderKits` + `skippedDays`, ngày sau đi kit kế.

### 7.7 Metadata đăng kênh (sửa nhỏ, cùng scope `tools/youtube/`)

`upload.mjs` không còn là nguồn tiêu đề duy nhất: ca 20h truyền `--title` và `--desc-file` lấy từ
`queue.selectedWinner.title/description` khi có; không có thì giữ mặc định cũ. Tiêu đề mẫu mới:
`<tên kit> — <ý chính 6–10 từ> | SoKinL Studio`, không còn chữ "video mẫu". Có test cho nhánh này.

### 7.8 Sổ não

Loop **được append** mục riêng `userLoopLessons[]` (ngày, kit, topic 6h, topic 17h, bản thắng, điểm)
— không sửa `dailyLessonsLearned` của Gemini, không sửa `writeProtocol` trừ khi anh cho phép (§12 câu 1).
Topic 6h/17h lưu trong `candidate_6h.topic` / `candidate_17h.topic` để chứng minh hai chủ đề khác nhau.

### 7.9 Báo tin

1 dòng `.agents/state/shift-runs.log` mỗi lần chạy; Telegram khi có việc thật hoặc lỗi.

## 8. Để builder tự quyết

- Selector DOM cụ thể (khám phá lúc làm, ghi trong `steps.mjs`).
- Số lần chụp ảnh, thời gian chờ, cách dò trạng thái render.
- Profile Chrome riêng trong `tmp/chrome-userloop/`.
- Có thử lại 1 lần với prompt khác khi AI trả kịch bản kém (tối đa 1).

## 9. Kiểm chứng trước khi bật lịch

1. Chạy tay 1 lần cho kit `tech` (kit ngày mai): phải ra MP4 mới.
2. `ffprobe` đúng aspect + audio theo hợp đồng kit; đọc 2 frame bằng `read_image`.
3. So với `out/g3-samples/tech/master-9x16.mp4`: nội dung phải khác, không phải bản cắt lại.
4. Chạy lại lần 2 cùng ngày: `skipped:"already-done"`, không dựng thêm, không tạo project mới.
5. Thử kit bị block (`profile-intro`): phải ghi `failedRenderKits` chứ không đăng bản 16:9.
6. Ảnh `tmp/eyes/userloop-*.png` + JSON tổng kết đưa vào báo cáo anh.
7. Chỉ sau đó mới cài LaunchAgent 06h/17h.

## 10. Rollback

- `launchctl bootout gui/$(id -u)/com.sokinl.user-shift-06h` (và `-17h`), xoá 2 plist.
- `rm -rf tools/youtube/user-loop/ tmp/chrome-userloop/`.
- Queue: khôi phục từ `tmp/queue.bak-<HHMM>.json` (loop tự sao lưu trước mỗi lần ghi).

## 11. Việc phải làm ngoài code (anh hoặc máy)

- Tắt 2 lịch 06:00/17:00 bên app Gemini (§12 câu 1).
- Khởi động lại Studio một lần sau khi cắm não mới.

## 12. Quyết định đã chốt (anh Long, 23:35 ngày 10/11)

1. **Lịch Gemini 06/17**: anh tắt hẳn 2 lịch bên app Gemini. DSH thành chủ `daily-publish-queue.json`
   cho 2 ca này (được ghi `candidate_6h`, `candidate_17h`, `selectedWinner`, `skippedDays`), và được
   sửa `writeProtocol` / `daily4ShiftCadence` trong ledger cho khớp sự thật mới.
   Hệ quả thiết kế: **không cần né giờ**, chỉ cần lock liên tiến trình để chống 2 tiến trình của
   chính mình chồng nhau (§7.4).
2. **Trượt cả ca**: ca 00h xoay sang kit kế và ghi `skippedDays` (không kẹt vô hạn). Lỗi của user-loop
   ghi `failedRenderKits` đúng shape để 00h xoay được.
3. **Phiên đăng nhập**: máy khoá màn hình nhưng không tắt máy. Khoá màn hình **không phải** đăng xuất:
   LaunchAgent `gui/$(id -u)` vẫn chạy (bằng chứng: ca 20h hôm nay đăng lúc 20:00 và ca chạy lại
   22:30 đều nổ khi máy đang khoá). Rủi ro còn lại chỉ là logout/reboot về màn hình login.

   Riêng Chrome, khoá màn hình có thể làm cửa sổ không được vẽ bình thường. Nên thiết kế chạy **2 lớp**:
   - Lớp 1: Chrome thật có cửa sổ (đúng "người dùng thật"), chụp ảnh từng bước.
   - Lớp 2: nếu ảnh chụp toàn đen/rỗng hoặc render không tiến triển sau 60 giây, tự chạy lại bằng
     `--headless=new` — vẫn là Chrome thật bấm đúng giao diện, chỉ không có cửa sổ hiện lên. Mọi lần
     rơi vào lớp 2 phải ghi rõ trong ảnh bằng chứng + dòng JSON + Telegram.
   - Nếu cả 2 lớp đều hỏng: báo Telegram "máy có thể đang ở màn hình login", không im lặng.

## 13. Sai lệch phát hiện khi thi công (11/11 00:20) — đã ghi nhận

1. **Không dùng ô "Tạo video →" ở trang chủ.** `/api/quickstart` không nhận kit, máy chủ đoán kit
   (farm bị đoán thành `comic`) và build chết `unknown scene type "hook"`. Đường đúng: bấm thẻ kit
   `button.vcard[data-open=<kit>]` → nút "🚀 Tạo Video & Đóng Gói Project Riêng" → auto-build ra MP4;
   resume bằng `#fjBtnRevise` ở trang Project. Vẫn là "người dùng thật", chỉ khác đường vào.
2. **Chủ đề đang quá chung.** `buildTopic()` chỉ ghép tên kit + subtitle, nên kịch bản nói "rau vừa
   hái" trong khi ảnh của kit là mít Thái. Cần bước **ground chủ đề bằng ảnh thật của kit** (vision:
   lấy 2–3 frame từ `out/g3-samples/<kit>/master-9x16.mp4`, nhờ model mô tả sản phẩm + 3 chi tiết,
   cache theo kit ở `.agents/state/user-loop-kit-subject.json`) trước khi viết chủ đề.
   Đây là điều kiện để bật lịch: video phải khớp ảnh, không chỉ đúng khuôn.

   **Đã làm (11/11 10:05):** `tools/youtube/user-loop/subject.mjs` + 9 test; gọi thật model vision
   nhận đúng "Mít Thái" từ 2 khung hình của kit farm trong 20 giây; runner đã chèn mô tả sản phẩm
   vào chủ đề hai ca và vào JSON tổng kết (`subject`). Thêm `readScriptTitle()` để tiêu đề đăng kênh
   lấy theo tiêu đề Studio viết, không lặp tên kit.
