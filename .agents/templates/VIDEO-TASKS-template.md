# TASKS · <tên video>

<!--
Port từ tasks-template.md của github/spec-kit v1.3.0 (MIT).
Ánh xạ: Phase 1 = chuẩn bị; Phase 2 = khung xương chặn mọi thứ; Phase 3+ = từng beat;
Phase cuối = đóng gói. [P] = chạy song song được. [Bn] = beat nào.
Nguồn: spec ở <project>/spec.md, constitution ở .agents/state/CONSTITUTION-<project>.md.
Đặt file thật cạnh dự án: <project>/tasks.md.
Luật: mỗi task ghi đường dẫn file cụ thể. Task không nêu được đường dẫn thì chưa đủ rõ để giao.
-->

## Định dạng

`[ID] [P?] [Beat] Mô tả · đường/dẫn/file`

- `[P]`: chạy song song được (khác file, không phụ thuộc task khác).
- `[B1]`: thuộc beat 1. Task không thuộc beat nào thì ghi `[S]` cho hạ tầng dùng chung.
- Cuối mỗi task ghi lệnh kiểm nếu có: `→ qc: <lệnh>`.

## Phase 1 · Chuẩn bị

**Mục đích**: có đủ nguyên liệu và quyết định, không dựng bằng niềm tin.

- [ ] T001 Chốt spec + constitution cho dự án · `<project>/spec.md`
- [ ] T002 Ghi license từng asset vào bảng tài nguyên · `→ qc: grep -c "license" spec.md`
- [ ] T003 [P] Cắt footage nguồn thành các đoạn thô · `<project>/public/raw/`

## Phase 2 · Khung xương (chặn mọi thứ)

**Mục đích**: phần dùng chung phải xong trước khi làm bất kỳ beat nào.

- [ ] T010 Chốt script theo đúng lời có thật · `<project>/script.md`
- [ ] T011 [P] Tạo voice/timeline, đo lại độ dài thực · `out/audio.wav` `→ qc: ffprobe -show_entries format=duration`
- [ ] T012 [P] Dựng khung: khổ 1080×1920, fps, safe area cho phụ đề · `<project>/src/`
- [ ] T013 Chạy Constitution Check, fail dòng nào sửa dòng đó · `spec.md` mục 5

## Phase 3 · Beat 1 (P1, bản xem được)

- [ ] T020 Dựng beat 1 đủ để đứng một mình · `<project>/src/beat-1.*`
- [ ] T021 Render bản nháp beat 1 · `out/draft-b1.mp4` `→ qc: ffprobe 1080×1920`
- [ ] T022 Cắt riêng beat 1, xem một mình, ghi lại chỗ hiểu sai · `<project>/spec.md` mục 2

## Phase 4 · Beat 2 (P2)

- [ ] T030 [P] Dựng beat 2 · `<project>/src/beat-2.*`
- [ ] T031 [P] Phụ đề beat 2, khớp word-timestamp thật · `out/captions-b2.srt`
- [ ] T032 Nối beat 2 vào timeline, kiểm chuyển cảnh · `out/draft-b1b2.mp4`

## Phase N · Đóng gói

- [ ] T090 [P] Trộn audio: loudnorm −14 LUFS, nhạc −18 dB · `→ qc: ffmpeg loudnorm in ra I=-14`
- [ ] T091 [P] Chạy `qc-video.sh` · `out/qc-report.txt`
- [ ] T092 Archive bản cũ, render bản giao `<id>.vN-<nhãn>.mp4` · `out/history/`
- [ ] T093 Đóng gói: MP4 + poster + SRT + brief + spec + lệnh render

## Phụ thuộc và thứ tự chạy

- T001 → T002 → T010 → T011/T012 → T013 → T020 → T030 → T090 → T092 → T093
- `[P]` chỉ dùng khi hai task không ghi cùng file và không cùng đọc một asset đang bị sửa.
- Render luôn độc quyền: trước khi render phải giữ lock (AGENTS.md §9).

## Ví dụ chạy song song

```
T011 (voice)  ─┐
T012 (khung)  ─┴→ T013 → T020
T030 (beat 2) ─┐
T031 (phụ đề) ─┴→ T032 (nối)
```

## Cách kiểm từng phase

| Phase | Kiểm bằng | Fail thì |
|---|---|---|
| 1 | đủ dòng license, spec có mục 2 | không dựng |
| 2 | độ dài thật khớp spec ±2s | sửa script, không kéo hình |
| 3 | xem beat 1 một mình vẫn hiểu | quay lại T020 |
| N | `qc-report.txt` toàn pass | không giao |
