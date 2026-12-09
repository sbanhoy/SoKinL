---
name: sokinl-kit-footage-bum
description: "Playbook làm video 9:16 từ footage tự quay 45–60 s bằng kit footage-bum (engine video-kit-vn/studio): bóc băng whisper word_timestamps, cắt bỏ đoạn thừa, phụ đề cửa sổ 3–4 chữ/cụm, bum thông tin nổi không che mặt, loudnorm 2 bước −14 LUFS, gate A/B/C và đóng gói out/. Dùng cho video talking-head, chia sẻ trải nghiệm, hướng dẫn thực tế."
metadata:
  version: 3.0.0
  kitId: footage-bum
  engine: video-kit-vn/studio
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 45–60 s"
  tags: footage-bum, talking-head, whisper, karaoke-caption, bumps, 9x16
---

# Footage Bum — Dựng video từ footage tự quay 9:16 (`footage-bum`)

> 1 video = 1 footage tự quay = 1 kit. Engine nằm trong repo: `<WORKSPACE>/video-kit-vn/studio/` (entrypoint `studio/run.py` và `studio/compose.py`).

## 1. Khi nào dùng — và khi nào KHÔNG
- **Dùng khi:** Người dùng đã có sẵn video footage tự quay (talking-head điện thoại, quay màn hình hướng dẫn) có giọng người thật; cần bóc băng word-timestamp từng chữ, cắt đoạn ậm ừ, thêm phụ đề 3–4 chữ/cụm và bum thông tin nổi.
- **KHÔNG dùng khi:** Video không có footage quay sẵn mà sinh hình từ template/prompt (→ dùng `tech-brief`, `explainer`, `comic-hype`); video BĐS cần bản đồ neon và số liệu dự án (→ dùng `property`, `review`); footage thiếu bằng chứng (→ dừng, yêu cầu quay thêm).

## 2. Input tối thiểu
- Footage thô: video quay dọc 1080×1920 @ 30fps (người từ ngực trở lên, đáy chừa 300px an toàn).
- Bóc băng (`words.json`): file mốc thời gian từng từ tạo từ `whisper --word_timestamps True`.
- File SRT sửa tay: file SRT hiệu đính chính xác chính tả tiếng Việt và thuật ngữ chuyên ngành.
- Style giao diện: chọn 1 trong 4 style: `bang-kem`, `studio-toi`, `bao-giay`, `avatar`.

## 3. Ngữ pháp hình & thời lượng
- Thời lượng: 45–60 giây (tối đa 75s). Khung hình: dọc 9:16 (1080×1920 @ 30fps).
- Safe-zone mặt: mặt chiếm 28–63% chiều cao (538–1210px).
- Neo thẻ bum: neo trên đầu (170–480px) hoặc dưới cằm (1220–1470px); cấm đặt ở giữa khung 830px (che mắt).
- Phụ đề nhịp điệu: cửa sổ 3–4 chữ/cụm (trung bình 3.44 chữ/cụm, tốc độ < 180 WPM), đặt tại ≥ 1590px.
- Chuyển động & âm thanh: punch-in zoom ~6% luân phiên; audio loudnorm 2 bước: −14.0 LUFS, TP ≤ −1.5 dBTP.

## 4. Pipeline
Chạy từ thư mục `video-kit-vn/studio` trong workspace repo:
```bash
python studio/transcribe.py --src work_src/raw.mkv --out out/words.json
python studio/run.py --src work_src/raw.mkv --srt src-cut.srt --words out/words.json --style bang-kem --out out/final
bash studio/selftest-src.sh
ffmpeg -i raw.mp4 -vf scale=1080:1920 -c:a copy work_src/raw.mkv
```
- Bước 1: Trích xuất âm thanh và bóc băng mốc thời gian chi tiết từng từ bằng Whisper.
- Bước 2: Chuẩn hoá độ phân giải video đầu vào và kiểm tra footage với ffmpeg.
- Bước 3: Dây chuyền xử lý content plan, cắt đoạn thừa, phủ overlay phụ đề và bum.
- Bước 4: Chạy kiểm tra tích hợp hệ thống kiểm thử tự động selftest.

## 5. Gate A/B/C
- **Gate A (Nội dung & Gaps):** `content_plan.detect_gaps()` tự quét kịch bản; nếu thiếu hook, CTA, số liệu dẫn chứng thì hệ thống dừng trước khi render (bỏ qua bằng `--force`).
- **Gate B (Bố cục):** Soi overlay; thẻ bum không che mặt người nói, thẻ co giãn ôm sát nội dung (`display: flex`), phụ đề không tràn mép.
- **Gate C (Kỹ thuật):** Master 1080×1920 @ 30fps, audio loudnorm 2 bước đạt −14 LUFS, TP ≤ −1.5 dBTP, khớp tiếng–hình.

## 6. Đóng gói out/
Thư mục thành phẩm `out/<id>/` bao gồm:
- `master.mp4`: Video hoàn thiện 9:16 có cắt cúp, phụ đề karaoke và thẻ bum.
- `captions.srt`: File phụ đề chuẩn hoá thời gian và chính tả.
- `plan.json`: Kịch bản phân đoạn beat và vị trí xuất hiện các thẻ bum.
- `edl.json` & `capcut/`: Danh sách điểm cắt nối và dự án CapCut xuất sang để sửa tay.

## 7. Lỗi hay gặp
1. Bum che mắt người nói: đặt bum tại giữa khung (~830px); phải chuyển lên trên đầu (<480px) hoặc dưới cằm (>1220px).
2. Card bum bị vỡ khung: inline `display: block` đè `display: flex`; phải dùng `dataset.disp` để giữ card ngang.
3. Mất phụ đề khi lặp từ: difflib toàn chuỗi bị nhầm; bắt buộc so khớp theo từng cue riêng biệt.
4. Whisper nghe nhầm từ chuyên ngành: nghe nhầm số hoặc từ tiếng Anh; bắt buộc đối soát với SRT sửa tay.
5. Hiệu ứng bị giật lệch khung: CSS keyframes chạy theo giờ thật; engine bắt buộc dùng hàm JS `window.__seek(t)`.

## 8. Cấu trúc thư mục
```
video-kit-vn/
├── kit.json                  # Định nghĩa năng lực kit v3.0.0
├── studio/                   # Engine Python (run.py, compose.py, overlay.py, bumps.py)
├── styles/                   # Mẫu giao diện (bang-kem, studio-toi, bao-giay, avatar)
└── out/<id>/                 # Video master.mp4, captions.srt, plan.json, capcut/
```

## 9. Brand & license
- Nhận diện thương hiệu: Duy nhất một watermark `SoKinL AI` ở góc trên phải; không chèn nhãn kênh giả lập.
- Bản quyền mã nguồn & font: MIT License cho pipeline; phông chữ SIL OFL 1.1; SFX sạch bản quyền.
