# Task: tập dựng 7 hiệu ứng B-roll/FS từ kho 50 hiệu ứng (nguồn Pexels)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=120
risk=R1
approved_by=anh-long
approved_at=2026-12-18T17:05+07:00
resource=render
depends_on=vid1214-skillcon-v3-font-1812
subagents=no
superpowers=off
constitution=
map_note=khong-doi: bai tap training, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-50hu-broll-tap/**
write_scope=work/2026-12-18-bylucus-kit/remotion/src/tap50/**
write_scope=work/2026-12-18-bylucus-kit/remotion/src/Root.tsx
write_scope=work/2026-12-18-bylucus-kit/remotion/public/tap50/**
write_scope=.claims/render/**
qc=bash -c 'n=0; for k in 04 17 19 20 32 33 34; do f="work/2026-12-18-50hu-broll-tap/out/hu$k.mp4"; test -f "$f" || exit 1; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$f"); test "$s" = "1080,1920" || exit 1; n=$((n+1)); done; test $n -eq 7'
qc=test -f "work/2026-12-18-50hu-broll-tap/out/tap-7-broll.mp4"
qc=test -f "work/2026-12-18-50hu-broll-tap/out/luoi-7.jpg"
qc=bash -c 'test $(grep -c "pexels.com/video/" "work/2026-12-18-50hu-broll-tap/SOURCES.md") -ge 8'
qc=bash -c 'test $(ls "work/2026-12-18-bylucus-kit/remotion/public/tap50/pexels/"*.mp4 | wc -l) -ge 8'
-->

## Mục tiêu
Bài tập training (không đăng): dựng 7 hiệu ứng **B-roll/FS toàn khung** đã phân loại trong `skills/minimal-talking-head/skill_knowledge/hieu-ung/b-roll/` (số 04, 17, 19, 20, 32, 33, 34), mỗi hiệu ứng 1 clip 3–4 s, 1080×1920, 30 khung/giây, rồi nối thành 1 video có lưới khung. Footage phụ tự tìm trên Pexels.

## Input (chỉ đọc)
- Câu lệnh nguyên văn từng hiệu ứng: `skills/minimal-talking-head/skill_knowledge/nguon/50-hieu-ung-nontechlamai.txt` (mục 04, 17, 19, 20, 32, 33, 34). **Làm đúng mô tả trong câu lệnh**, không thêm, không bớt.
- «Cảnh chính» (người đang nói): `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/public/aroll.mp4` (chép vào `work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll.mp4`).
- Dự án Remotion để code: `work/2026-12-18-bylucus-kit/remotion` (đã có node_modules). Code đặt trong `work/2026-12-18-bylucus-kit/remotion/src/tap50/`, mỗi hiệu ứng 1 file `Hu04.tsx`…; đăng ký composition `tap50-hu04`… và `tap50-noi` trong `work/2026-12-18-bylucus-kit/remotion/src/Root.tsx` (chỉ thêm dòng, không xoá composition có sẵn).
- Font: `assets/reusable/fonts/instrument-serif-vn/InstrumentSerifVN-*.ttf` (serif), Inter (`skills/minimal-talking-head/remotion/public/fonts/inter-var.ttf`); chép vào `work/2026-12-18-bylucus-kit/remotion/public/tap50/fonts/`. Mọi chữ tiếng Việt phải đủ dấu.
- Tên kênh dùng trên thẻ/báo: «SoKinL».

## Việc phải làm
1. **Tìm nguồn Pexels:** ≥ 8 clip dọc hoặc cắt được dọc (người làm việc, quay video, điện thoại, văn phòng, thành phố), Pexels License. Tải theo cách đã chạy được: `curl -L -A "Mozilla/5.0" https://www.pexels.com/download/video/<id>/` (đọc trang qua r.jina.ai nếu trang Pexels 403). Chuyển `libx264 -crf 18 -an`, dọc 1080×1920 (cắt giữa), ≤ 8 s mỗi clip → `work/2026-12-18-bylucus-kit/remotion/public/tap50/pexels/<id>.mp4`. Mỗi clip 1 dòng `work/2026-12-18-50hu-broll-tap/SOURCES.md`: file · URL trang `pexels.com/video/...` · Pexels License · tác giả · ngày.
2. **Dựng 7 hiệu ứng** theo câu lệnh: 04 Lao vào thẻ tiêu đề (lỗ chữ O nhìn thấy aroll, lao qua lỗ về aroll) · 17 Thẻ chữ chen giữa («Trong khi đó…») · 19 Tường bài đăng (3×3, ô giữa = aroll, phóng vào ô giữa) · 20 Trang nhất báo (tên báo tự đặt, tít «SoKinL», ảnh trắng đen lấy từ aroll) · 32 Thẻ tiêu đề («Thẻ / tiêu đề», dòng nhỏ «SoKinL») · 33 Lưới video đang chạy (2×3, một ô = aroll) · 34 Bảng tin Reels (khung điện thoại tự vẽ, cuộn 2 clip Pexels rồi dừng ở aroll, phóng ra toàn khung). Ô «clip cũ» dùng clip Pexels. Mỗi hiệu ứng có chuyển động ngay trong 3 khung đầu. Tiếng hiệu ứng: không bắt buộc (bài tập hình).
3. **Render** từng clip → `work/2026-12-18-50hu-broll-tap/out/hu04.mp4` … `hu34.mp4` và bản nối `work/2026-12-18-50hu-broll-tap/out/tap-7-broll.mp4`. Kiểm `bash tools/core/render-lock.sh status` trước, một render mỗi lúc; dọn `$TMPDIR/remotion-*` do mình tạo.
4. **Tự soi trước khi báo:** lưới 1 khung giữa mỗi hiệu ứng + khung 0,1 s và cuối, có in giây → `work/2026-12-18-50hu-broll-tap/out/luoi-7.jpg`. Tự mở lưới bằng `read_image`, ghi vào RESULT từng hiệu ứng: đúng câu lệnh chỗ nào, lệch chỗ nào (chữ thiếu dấu, ô trống, đen khung = lỗi phải sửa trước khi báo).
5. RESULT.md + RESULT.json: danh sách file, lệnh render, thời gian, bảng tự soi 7 dòng.

## Acceptance (đo được)
- [ ] 7 clip 1080×1920 + bản nối + lưới tồn tại; mọi `qc=` xanh.
- [ ] ≥ 8 clip Pexels có dòng nguồn đủ URL + tác giả.
- [ ] Không ghi ngoài `write_scope`; không sửa thư mục `skills/`.
- [ ] Lỗi lặp quá 2 lần ở một hiệu ứng → bỏ qua hiệu ứng đó, ghi lý do, làm tiếp cái khác; status ghi đúng sự thật.
