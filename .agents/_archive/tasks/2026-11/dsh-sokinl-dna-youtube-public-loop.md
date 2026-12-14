# Task: Thực thi Quyết định Chốt của Anh Long (19:03 09/11) — DSH Tạo Schedule 20h & 0h, Đo Điểm Chu Kỳ 41 Ngày & Đổi Tên Asset `framejam-*`

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=high
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-09T19:03+07:00
write_scope=sokinl-ai/web/**
write_scope=sokinl-ai/app/**
write_scope=tools/youtube/**
write_scope=tools/studio-launchd.sh
write_scope=.agents/state/**
qc=node --test tools/youtube/upload.test.mjs tools/youtube/metrics.test.mjs sokinl-ai/app/tools/intelligence-ledger.test.mjs
qc=test -f tools/youtube/run-shift.mjs
-->

## 1. Bốn Quyết định Đã Chốt Từ Anh Long (Không hỏi lại, áp dụng ngay)

1. **Thang điểm chuẩn duy nhất (10.0 điểm)**:
   - **60% Nội lực AI (6.0đ)**: `scriptInspirationAndPersuasion` (**2.0đ**) + `simplicityAndClarity` (**1.5đ**) + `visualAudioPacing` (**1.5đ**) + `sokinlDnaPurity` (**1.0đ**).
   - **40% Thực chiến YouTube Public (4.0đ)**: `views` (**1.5đ**) + `likes` (**0.75đ**) + `comments` (**0.75đ**) + `retention` (**1.0đ**).
2. **Kênh YouTube đăng Public**: Dùng chính thức kênh **"Robert Kin" (`@sbanhoy`, ID `UCpVaN-tmWvO5_PoINuVVAYg`)**.
3. **Cờ `madeForKids`**: Luôn đặt **`madeForKids: false`** cho toàn bộ các Kit (bao gồm cả `english-learning` và `kids-story` trong `sokinl-ai/data/kit-videos.json` và `tools/youtube/upload.mjs`) để không bị YouTube khóa bình luận và Playlist.
4. **Cửa sổ đo điểm YouTube Public (40%) = Trọn 1 chu kỳ vòng lặp $N$ ngày (hiện tại 41 ngày cho 41 Kit)**:
   - Vì mỗi vòng lặp chạy qua toàn bộ $N$ Kit (hiện tại 41 Kit = 41 ngày mới quay lại đúng Kit đó ở Vòng 2), điểm YouTube Public của mỗi video được tích lũy xuyên suốt **41 ngày** (cập nhật định kỳ mỗi tối 20h cho toàn bộ các video Public đã đăng trong vòng lặp, và chốt điểm chính thức của Kit đó ở ngày thứ 41 ngay trước khi Kit đó bước vào Vòng 2).
5. **Phân quyền Schedule**:
   - Gemini đã xóa 2 lịch "đóng vai DSH" bên phía Gemini và chỉ giữ 2 lịch kiểm thử người dùng lúc **06:00** và **17:00**.
   - **DSH trực tiếp tạo và sở hữu schedule 20:00 tối và 00:00 đêm**.

## 2. Danh sách Việc & Lệnh Cụ Thể DSH Cần Làm Ngay

1. **Viết `tools/youtube/run-shift.mjs` + `tools/youtube/run-shift.test.mjs`**:
   - `--shift 20h`:
     - Đọc `.agents/state/daily-publish-queue.json`.
     - Nếu `selectedWinner.status === "READY_FOR_20H_UPLOAD"`: chạy `upload.mjs --only <kitId> --public --playlist "SoKinL AI · <kitTitle>" --source <selectedWinner.videoPath>` (với `madeForKids: false` trên kênh Robert Kin), sau đó cập nhật `selectedWinner.status = "UPLOADED_PUBLIC"` và `youtubeId` vào queue + `sokinl-ai/data/kit-videos.json`.
     - Nếu `selectedWinner.status === "ALREADY_UPLOADED_EXCEPTION"` (như Ngày 1 hôm nay): bỏ qua bước upload.
     - Luôn chạy `tools/youtube/metrics.mjs` để cập nhật bảng điểm YouTube tích lũy (chu kỳ $N=41$ ngày) cho các Kit đã đăng Public trong vòng lặp vào `.agents/state/sokinl-intelligence-ledger.json` (tuân thủ `writeProtocol`).
   - `--shift 00h`:
     - Đọc mảng `failedRenderKits` trong `.agents/state/daily-publish-queue.json` và nhật ký lỗi trong ngày.
     - Nếu có Kit lỗi không render được: tự động chẩn đoán, sửa lỗi và chạy `smoke-render` nghiệm thu.
     - Chuyển `nextDay` trong `.agents/state/daily-publish-queue.json` lên làm ngày hiện tại (`currentDate`, `dayIndex`, `kitId`, `kitTitle`) và tính `nextDay` kế tiếp theo mảng `kitOrder` trong `.agents/state/sokinl-intelligence-ledger.json` (để 06:00 sáng mai chạy Kit #2 `farm`).
2. **Tạo Schedule tự động cho Ca 20:00 và Ca 00:00 (cả LaunchAgent lẫn DSH Schedule)**:
   - Cài 2 LaunchAgent plist trong `~/Library/LaunchAgents/`:
     - `com.sokinl.shift-20h.plist` (`StartCalendarInterval`: `Hour=20, Minute=0`, chạy `/opt/homebrew/bin/node tools/youtube/run-shift.mjs --shift 20h`)
     - `com.sokinl.shift-00h.plist` (`StartCalendarInterval`: `Hour=0, Minute=0`, chạy `/opt/homebrew/bin/node tools/youtube/run-shift.mjs --shift 00h`)
   - Đồng thời tạo schedule trong DSH (với `target: "new_once"`) nếu cần giám sát qua phiên chat DSH lúc 00:00 đêm khi có Kit lỗi phức tạp cần AI can thiệp sửa code.
3. **Cập nhật `madeForKids: false` & Cửa sổ 41 ngày**:
   - Đảm bảo trong `sokinl-ai/data/kit-videos.json` (kể cả `kids-story`) và `tools/youtube/upload.mjs` mặc định `madeForKids: false`.
4. **Đổi tên các file tĩnh `framejam-*` trong `sokinl-ai/web/` sang `sokinl-*`**:
   - Đổi `framejam-clone.css`, `framejam-skin.css`, `framejam-skin.js`, `framejam-mobile.css`, `framejam-mobile.js` và thư mục `framejam-dist/` sang tiền tố `sokinl-*`, cập nhật các đường dẫn trong `sokinl-ai/web/*.html` và `sokinl-ai/app/server.mjs` (nếu có), sau đó chạy `node tools/browse.mjs` kiểm nghiệm trên Chrome thật để nâng điểm `sokinlDnaPurity` lên tuyệt đối **1.0 / 1.0**.
