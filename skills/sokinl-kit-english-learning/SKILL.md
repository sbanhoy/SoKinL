---
name: sokinl-kit-english-learning
description: "Playbook làm video dạy tiếng Anh 60–90 s bằng kit english-learning (engine explainer-english-learning-voice): 2–3 lỗi sai phổ biến người Việt hay gặp, câu đúng, phiên âm IPA kèm trọng âm, hội thoại mẫu, quiz 3 lựa chọn, phong cách sticky-doodle mascot vẹt xanh, gate A/B/C và đóng gói out/. Dùng cho video học từ vựng, phát âm, sửa lỗi ngữ pháp."
metadata:
  version: 1.3.0
  kitId: english-learning
  engine: explainer-english-learning-voice
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 60–90 s"
  tags: english-learning, education, sticky-doodle, ipa, quiz, 9x16
---

# English Lesson — Bài học tiếng Anh ngắn 9:16 (`english-learning`)

> 1 video = 2–3 lỗi sai cụ thể = 1 kit. Engine nằm tại: `$HOME/.claude/skills/explainer-english-learning-voice/`.

## 1. Khi nào dùng — và khi nào KHÔNG
- **Dùng khi:** Cần sản xuất video giáo dục dạy tiếng Anh ngắn 60–90 giây giải quyết 2–3 lỗi sai điển hình người Việt hay mắc (phát âm, dùng từ, ngữ pháp); có cấu trúc: câu sai bị gạch đỏ → câu đúng → IPA chuẩn có trọng âm → đối thoại → quiz tương tác; hợp cả bản voice song ngữ lẫn music-only.
- **KHÔNG dùng khi:** Khoá học ngữ pháp dài, bài giảng lý thuyết hàn lâm; các quy tắc hoặc từ vựng chưa tra cứu từ điển chuẩn; video quảng cáo bán khoá học không có giá trị bài học.

## 2. Input tối thiểu
- Lỗi sai & câu sửa: 2–3 lỗi cụ thể; câu sai kèm câu sửa chuẩn xác.
- Phiên âm & trọng âm: ký tự IPA chuẩn có ký hiệu trọng âm chính (`ˈ`), tra cứu tại Cambridge hoặc Oxford Learner's.
- Cấu hình `script.json`: 5–7 cảnh (`hook`, `mistake_1`, `mistake_2`, `flashcard`, `chat`, `quiz`, `outro`).
- Dẫn nguồn từ điển: ghi rõ tên từ điển tra cứu tại `outro.credit` để đảm bảo tính học thuật.

## 3. Ngữ pháp hình & thời lượng
- Thời lượng: 60–90 giây (5–7 phân cảnh). Khung hình: dọc 9:16 (1080×1920 @ 30fps).
- Phong cách visual: `sticky-doodle` (giấy nhớ pastel ấm, nét vẽ tay, mascot vẹt xanh thông thái).
- Hệ thống widget: phối hợp ≥ 4 widget: `card` (câu sai/đúng), `ipa` (phiên âm có chấm nhảy), `flashcard` (lật thẻ từ vựng), `chat` (bong bóng hội thoại), `quiz` (3 đáp án kèm đếm ngược 2s).

## 4. Pipeline
Chạy từ thư mục dự án (sử dụng engine `explainer-english-learning-voice`):
```bash
python $HOME/.claude/skills/explainer-english-learning-voice/scripts/validate-script.py --project . --music-only
python $HOME/.claude/skills/explainer-english-learning-voice/scripts/review-script.py --project .
python $HOME/.claude/skills/explainer-english-learning-voice/scripts/sync-narration.py --project . --music-only
python $HOME/.claude/skills/explainer-english-learning-voice/scripts/review-ui.py --project . --capture
python $HOME/.claude/skills/explainer-english-learning-voice/scripts/review-gate.py render --project . --output renders/master-9x16.mp4
```
- Bước 1: Kiểm định cú pháp `script.json`, thời lượng mục tiêu và sự đa dạng widget.
- Bước 2: Chạy thẩm định Gate A nội dung học thuật và kiểm duyệt an toàn từ ngữ.
- Bước 3: Đồng bộ nhịp điệu hiển thị cảnh quay khớp với nhạc nền lo-fi bundled.
- Bước 4: Chụp ảnh toàn bộ các khung hình để kiểm tra trực quan giao diện.
- Bước 5: Render video hoàn thiện và kiểm tra nghiệm thu tổng thể.

## 5. Gate A/B/C
- **Gate A (Nội dung & Tính chuẩn xác):** Mọi câu sửa và IPA được đối soát từ điển thật; câu tự nhiên; an toàn từ ngữ.
- **Gate B (Thị giác & Ký tự IPA):** Soi `snapshots/contact-sheet.jpg`; đảm bảo IPA không bị lỗi font ô vuông; câu đúng/sai ngắt dòng thẩm mỹ; mascot không che chữ.
- **Gate C (Kỹ thuật xuất bản):** Master MP4 đạt chuẩn 1080×1920 @ 30fps, âm thanh lo-fi cân bằng −14 LUFS, không nhấp nháy đen.

## 6. Đóng gói out/
Thư mục thành phẩm bao gồm:
- `master-9x16.mp4`: Video bài học tiếng Anh hoàn chỉnh 1080×1920.
- `cover.png` & `<name>-cover.mp4`: Ảnh bìa thumbnail và video nhúng sẵn bìa ở 2 khung đầu.
- `poster.jpg`: Ảnh chụp đại diện cho video.
- `qc.json`: Kết quả thẩm định kỹ thuật âm thanh và hình ảnh.

## 7. Lỗi hay gặp
1. Lỗi font ký tự IPA (Tofu): ký tự phiên âm biến thành ô vuông; phải cài đặt và dùng font Noto Sans bản địa.
2. Quy tắc ngữ pháp không có căn cứ: dạy quy tắc sai; bắt buộc tra từ điển Cambridge/Oxford Learner's.
3. Quên ngoặc `{}` cho từ tiếng Anh: làm giọng đọc phát âm sai; phải bọc từ tiếng Anh trong `{braces}`.
4. Trùng lặp widget giữa các cảnh liên tiếp: bắt buộc đổi mới widget và layout giữa các cảnh.
5. Chữ tràn khung giấy nhớ: câu ví dụ quá dài; giới hạn mỗi dòng dưới 34 ký tự.

## 8. Cấu trúc thư mục
```
<project>/
├── script.json               # Kịch bản bài học, danh sách lỗi, IPA, quiz
├── theme.json                # Định dạng phong cách sticky-doodle và mascot
├── assets/ (mascot, props, audio/)
├── snapshots/ (contact-sheet*.jpg)
└── renders/ (video master-9x16.mp4, cover.png, qc.json)
```

## 9. Brand & license
- Phong cách hình ảnh: Nhận diện độc quyền SoKinL AI với mascot vẹt xanh Polly thân thiện.
- Bản quyền phông chữ & nhạc: SIL OFL 1.1 (Pangolin, Nunito, Noto Sans); nhạc lo-fi CC0 sạch.
- Dẫn nguồn học thuật: Bắt buộc ghi nhận tên từ điển chuẩn (Cambridge hoặc Oxford) tại khung kết.
