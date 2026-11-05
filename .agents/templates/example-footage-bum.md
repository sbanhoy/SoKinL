# Ví dụ đã điền · "Con tập đánh vần" (footage-bum-danh-van-9x16)

<!--
Mục đích: cho thấy spec + tasks điền thật thì khác brief.md hiện tại ở đâu.
Mọi dữ kiện lấy từ brief.md của dự án, không thêm số nào.
Đây là bản mẫu để so, không phải bản giao.
-->

## Phần A. SPEC (rút gọn)

### 1. Mục tiêu

Cho phụ huynh thấy một đứa trẻ học đánh vần bằng cách lặp lại lời người lớn, trong 24 giây, không lời bình.

### 2. Beat khán giả

**Beat 1 · Cấu trúc bài học (P1)**
Mở bằng bốn bước chữ → vần → dấu → từ, mỗi bước một khung chữ to.
Vì sao P1: đây là thứ giữ người xem ở 3 giây đầu; không có nó thì video chỉ là clip trẻ con nói.
Kiểm độc lập: cắt giây 0-8, đăng một mình vẫn hiểu "bé đang được dạy đánh vần".
Kịch bản kiểm:
1. Cho trước khung hình bàn đá, khi giây 0-1, thì chữ "chữ" hiện lower-third và giọng người lớn đọc mẫu.
2. Cho trước giây 5-6, khi từ "đá" được đọc, thì chữ "đá" hiện kèm dấu sắc tách riêng.

**Beat 2 · Bốn từ thật (P2)**
đá (đờ + a + sắc) · bố (bờ + o + sắc) · bé (bờ + e + sắc) · cá (cờ + a + sắc).
Vì sao P2: biến bài học thành bằng chứng; bỏ đi thì beat 1 chỉ là lời dạy suông.
Kiểm độc lập: cắt giây 8-20, đăng một mình vẫn đứng vì mỗi từ là một ví dụ trọn vẹn.

**Beat 3 · Câu chốt thật (P3)**
"Bé có cá. Giỏi!" lấy nguyên từ footage.
Vì sao P3: kết bằng lời có thật thay cho CTA không tồn tại.

### 3. Yêu cầu bắt buộc

- **R-001**: Mọi chữ trên màn hình PHẢI lấy từ audio đã nghe lại, không suy từ ngữ cảnh.
- **R-002**: Độ dài PHẢI 24 ±1 giây, không kéo dài bằng đoạn nghe không chắc chữ.
- **R-003**: Không CTA, không địa chỉ, không kênh, vì footage không có.
- **R-004**: Audio PHẢI loudnorm −14 LUFS, TP ≤ −1 dBTP; nhạc −18 dB.
- **R-005**: Phụ đề 3-4 từ mỗi cụm, karaoke theo word-timestamp thật.
- **R-006**: PHẢI có consent phụ huynh trước khi đăng công khai [CẦN LÀM RÕ: ngày và kênh xin phép, anh Long xác nhận].

### 4. Tài nguyên

| Tài nguyên | Vai trò | License / nguồn |
|---|---|---|
| `footage-in/source.mp4` (88,07s, 720×1280) | nguồn hình | Drive `1Njt78tcd4fBWrl4XbehyvKIujwoBtDgk` |
| kit `footage-bum` v3.0.0 | khung dựng | research `KIT-footage-bum-2026-11-01.md` |
| `music-lib/moods/explainer-ambient.mp3` | nhạc nền | CC0 |
| whisper medium | word-timestamp | local |

### 5. Tiêu chí đạt

- **SC-001**: 1080×1920, 30fps, dài 23-25s. `→ ffprobe`
- **SC-002**: I = −14 ±0.5 LUFS, TP ≤ −1 dBTP. `→ loudnorm`
- **SC-003**: 0 câu thoại không có trong audio gốc.
- **SC-004**: 6 bum (card ×2, chip ×2, stat ×1, stamp ×1), watermark "SoKinL AI" đúng 1 lần.
- **SC-005**: không đo được chỉ số giữ chân ở máy local, bỏ trống thay vì bịa.

### 6. Giả định và lỗ hổng

- Giả định: 20 giây lời dùng được là đủ; nếu thiếu thì cắt beat, không chèn đoạn nghe không chắc.
- Lỗ hổng: dưới khung 45-60s của kit, đã biết và chấp nhận.

## Phần B. TASKS (rút gọn)

- [ ] T001 Chốt spec + constitution · `footage-bum-danh-van-9x16/spec.md`
- [ ] T010 Chốt script theo lời có thật · `script.md`
- [ ] T011 [P] Whisper ra word-timestamp · `out/words.json` `→ qc: jq length`
- [ ] T012 [P] Dựng khung 1080×1920 + safe area · `src/`
- [ ] T020 Dựng beat 1 (0-8s, cấu trúc bài học) · `src/beat-1.tsx`
- [ ] T021 Render nháp beat 1 · `out/draft-b1.mp4` `→ qc: ffprobe 1080,1920`
- [ ] T030 [P] Dựng beat 2 (8-20s, bốn từ) · `src/beat-2.tsx`
- [ ] T031 [P] Phụ đề beat 2 khớp word-timestamp · `out/captions-b2.srt`
- [ ] T040 Beat 3 (20-24s, câu chốt) · `src/beat-3.tsx`
- [ ] T090 [P] Trộn audio, nhạc −18 dB · `out/mix.m4a` `→ qc: loudnorm I=-14`
- [ ] T091 [P] Chạy `qc-video.sh` · `out/qc-report.txt`
- [ ] T092 Archive bản cũ rồi render `<id>.v2-bum6.mp4` · `out/history/`
- [ ] T093 Đóng gói 6 file · `out/`

Phụ thuộc: T001 → T010 → T011/T012 → T020 → T030 → T040 → T090 → T092 → T093.
Song song được: T011 với T012; T030 với T031; T090 với T091 (khác file).

## Phần C. Khác gì so với `brief.md` hiện tại

| Điểm | brief.md | spec + tasks |
|---|---|---|
| Đơn vị công việc | đoạn văn mô tả câu chuyện | beat có P1/P2/P3, mỗi beat kiểm độc lập được |
| Tiêu chí đạt | thông số kỹ thuật | thêm SC đo được, có lệnh kiểm |
| Chỗ chưa biết | ghi ở mục Gaps | ghi ngay trong yêu cầu bằng `[CẦN LÀM RÕ: ...]`, không lẫn với quyết định |
| Việc phải làm | không có | 13 task có ID, đường dẫn, thứ tự, chỗ chạy song song |
| Giao worker | phải viết lại task spec | copy task ID + đường dẫn là giao được |
