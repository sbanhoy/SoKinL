# Task: Lấy 17 tên hiệu ứng từ video TikTok @neongo

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-07T20:00+07:00
map_note=khong-doi: chỉ thu thập dữ liệu tham khảo, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=work/2026-12-07-neongo-17-hieu-ung/**
qc=test -s work/2026-12-07-neongo-17-hieu-ung/hieu-ung.json
qc=python3 -c "import json;d=json.load(open('work/2026-12-07-neongo-17-hieu-ung/hieu-ung.json'));assert len(d['hieu_ung'])==17,len(d['hieu_ung']);assert all(x['ten'].strip() and x['nguon'] in ('chu-tren-man','loi-noi','ca-hai') for x in d['hieu_ung'])"
qc=python3 -c "import json,os;d=json.load(open('work/2026-12-07-neongo-17-hieu-ung/hieu-ung.json'));[os.path.getsize('work/2026-12-07-neongo-17-hieu-ung/'+x['khung']) for x in d['hieu_ung']]"
-->

## Mục tiêu
Từ video TikTok https://www.tiktok.com/@neongo/video/7716422810083642645 lấy đúng **17 tên hiệu ứng** mà video giới thiệu, mỗi tên kèm mốc giây và khung hình làm bằng chứng.

## Input
- Link: `https://www.tiktok.com/@neongo/video/7716422810083642645`
- Công cụ có sẵn: `yt-dlp`, `ffmpeg`, `whisper` (/opt/homebrew/bin), `swift` (macOS Vision OCR). Không có tesseract.

## Việc phải làm
1. `yt-dlp` tải video về `work/2026-12-07-neongo-17-hieu-ung/src.mp4`; lưu cả caption/mô tả bài (`--write-info-json`) — tên hiệu ứng có thể nằm trong mô tả.
2. Chép lời: `whisper src.mp4 --model small --output_format json` (ngôn ngữ tự nhận) → `loi.json`.
3. Trích khung 2 fps vào `frames/`; OCR bằng script Swift dùng `VNRecognizeTextRequest` (recognitionLevel accurate, languages en + vi) → `ocr.json` dạng `[{t, text}]`. Script đặt trong thư mục work.
4. Đối chiếu 3 nguồn (mô tả bài, lời nói, chữ trên màn) → chọn 17 tên hiệu ứng theo thứ tự xuất hiện. Giữ đúng chính tả gốc (tiếng Anh thì giữ tiếng Anh, ví dụ tên trong After Effects / CapCut).
5. Mỗi hiệu ứng chép 1 khung rõ nhất vào `bang-chung/NN.jpg`.
6. Ghi `hieu-ung.json`:
   `{"nguon_url": "...", "hieu_ung": [{"stt":1,"ten":"...","giay":12.5,"nguon":"chu-tren-man|loi-noi|ca-hai","khung":"bang-chung/01.jpg","ghi_chu":"..."}]}`
   và `hieu-ung.md` (bảng 17 dòng: stt · tên · giây · nguồn).

## Acceptance (đo được)
- [ ] `hieu-ung.json` đúng 17 mục, mỗi mục có tên không rỗng, `nguon` hợp lệ, file `khung` tồn tại.
- [ ] Tên lấy từ dữ liệu thật (OCR/lời/mô tả), **không bịa**. Không đọc ra được tên nào thì ghi `ten` = chữ OCR gần nhất + `ghi_chu: "chưa chắc"`, không đoán.
- [ ] Tất cả `qc=` pass. Không đụng file ngoài `write_scope`.

## Ràng buộc
- Không đăng, không gửi gì ra ngoài. Video tải về chỉ để tham khảo nội bộ.
- Tải thất bại (TikTok chặn) thì thử `yt-dlp --impersonate chrome` hoặc cookies trình duyệt Brave (`--cookies-from-browser brave`); vẫn hỏng thì `status=blocked`, ghi lỗi.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; tên nào "chưa chắc"; rủi ro.
