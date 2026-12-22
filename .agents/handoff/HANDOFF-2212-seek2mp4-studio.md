# HANDOFF 22/12: đưa seek2mp4 vào Studio (anh Long duyệt «Đưa vào Studio», «Chờ khoá, chat mới» 21/12 ~22:00)

## Trạng thái
- Đã thử xong ở `tmp/seek2mp4-thu/` (đọc `KET-QUA.md`): 2 kit, nhanh ~2,3–2,4×, hình giống (SSIM 0,99), lỗi nháy khung 0 đã vá (`patch-media-seek-khung0.diff`, chỉ áp trong `tmp/seek2mp4-thu/run/`).
- Kế hoạch đưa vào Studio: `tmp/seek2mp4-thu/DUA-VAO-STUDIO.md` (chỗ móc `scripts/render-and-verify.mjs` dòng `hf("render", …)`, chọn engine, rơi về HyperFrames, nghiệm thu, rủi ro).
- CHƯA sửa mã nào. 22/12 ~05:45: khoá `sokinl-ai` do `session-cc-5c78eeda` giữ (6 h, «thay video mẫu kit review»); khoá `kits` của `session-cc-95e3e996` đã chết.
- Chat cũ (con, CRIT) không mở được chat mới (bị chặn khi anh dùng Remote Control) → anh mở chat mới trong app desktop, đưa file này.

## Việc cho chat mới
1. Chờ khoá: `bash tools/scope-claim.sh status | grep -E "^(sokinl-ai|kits) "`. Còn giữ (không «chết») thì đặt lệnh nền chờ (kiểm 2 phút/lần, tối đa 6 giờ); không lấy/gỡ khoá người khác. Trống thì `claim sokinl-ai`, `claim kits` + các `skills/*/scripts` sẽ sửa.
2. Làm theo `DUA-VAO-STUDIO.md`: cài seek2mp4 ghim 0.2.9 ở chỗ chung (vd `tools/seek2mp4/`), script vá chạy lại được; sửa bản mẫu `skills/*/scripts/render-and-verify.mjs` rồi chép ra 49 kit cùng md5 954c431… (bản lệch soát tay): seek2mp4 khi không có `<video` và `SOKINL_RENDER_ENGINE` != hyperframes; lỗi/sai số khung → dựng lại bằng HyperFrames; ghi engine vào log; giữ `hf("lint")`, `hf("check")`. Có test cho phần chọn engine.
3. Render qua phiếu DSH (`.agents/tasks/` + `run-task.sh`, `verify-task.sh`); không render song song (render-lock trống và không còn `hyperframes.*render` của Studio).
4. Nghiệm thu: `kit-kinetic-type`, `kit-mascot-3d` + 1 kit có `<video>` (phải rơi về HyperFrames): số khung, lưới 1 fps, SSIM ≥ 0,98, thời gian; mở Studio bằng trình duyệt (`node tools/browse.mjs`) bấm dựng thử 1 video (AGENTS §15).
5. Cập nhật `map/` + `python3 tools/map-lint.py map`, trả khoá, báo anh ≤ 12 dòng. Không commit/push khi anh chưa bảo.

## Lưu ý
- Sandbox DSH cần `env -u ELECTRON_RUN_AS_NODE` + `SEEK2MP4_CHROMIUM_ARGS="--no-sandbox"`; Studio chạy launchd thì thử trước không có cờ sandbox.
- seek2mp4 chạy trang ngoài sandbox Chromium: chỉ dựng kit của mình.
