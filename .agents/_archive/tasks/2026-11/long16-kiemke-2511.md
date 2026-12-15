# Task: Kiểm kê chỉ đọc để chuẩn bị engine long16 v0 (master 16:9)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=R1
approved_by=chi-huy (Claude Team, ke hoach v3 §11 tuan 0, anh duyet 24/11)
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-25T22:00+07:00
tier=4
video_id=
write_scope=work/2026-11-25-long16-kiemke/**
qc=test -f work/2026-11-25-long16-kiemke/BAO-CAO.md
qc=test $(wc -l < work/2026-11-25-long16-kiemke/BAO-CAO.md) -le 160
qc=test $(grep -c '^## ' work/2026-11-25-long16-kiemke/BAO-CAO.md) -ge 7
-->

## Mục tiêu
Một báo cáo ≤ 150 dòng `work/2026-11-25-long16-kiemke/BAO-CAO.md` để Claude chỉ huy viết bộ kiểm và đề bài cho `long16` v0 (engine dựng video dài 16:9 1920×1080 từ footage anh tự quay ngang). Việc này CHỈ ĐỌC + đo, không viết code engine.

## Bối cảnh (đọc nhanh)
- Bản đồ: `map/00-bat-dau.md` (vai DSH), `map/cong-cu/long16.md`, `map/cong-cu/engine-footage-f1.md`.
- F1 = `tools/vfx/footage/` (engine 9:16 hiện có). long16 sẽ CHÉP logic cắt từ F1, không sửa F1.

## Việc phải làm (mỗi mục = 1 tiêu đề `## ` trong báo cáo, ghi file:dòng làm căn cứ)
1. **prep_cut.py:** đầu vào/đầu ra (đường dẫn, định dạng); danh sách hàm + dòng; ngưỡng cắt lặng và chỗ giữ ngừng ngắn (nếu có); chỗ nào ép dọc/9:16/1080×1920 (grep, liệt kê dòng); phần nào dùng lại được cho 16:9 nguyên văn, phần nào phải bỏ.
2. **words.json / ASR:** file nào sinh ra (`prep_asr.py`?), schema (tên trường, đơn vị thời gian, ví dụ 3 phần tử thật), model ASR, ngôn ngữ, thời gian chạy đo được nếu log có.
3. **Âm thanh:** F1 chuẩn hoá loudness ở đâu (file:dòng, mức LUFS/true peak), trộn nhạc và mức nhạc so với giọng; bộ kiểm âm thanh/lệch tiếng có sẵn (`~/claude-bridge/checks/check-f1-*.py`, `check-mth-sync.py`, `tools/vfx/footage/` …): tên, đo gì, dùng lại cho 16:9 được không.
4. **Chuỗi F1:** `make.sh` gọi các bước theo thứ tự nào; mọi chỗ cứng 1080×1920 hoặc 9:16 trong `tools/vfx/footage/` (grep `1080`, `1920`, `9:16`, `vertical`, `portrait` — liệt kê file:dòng, tối đa 40 dòng).
5. **Footage để thử v0:** liệt kê video gốc trong `work/*/input/` và `ANH LONG` trên Mac (nếu có) bằng `ffprobe`: đường dẫn, rộng×cao, rotation, thời lượng, fps, codec, có HDR không (color_transfer). Đánh dấu file nào NGANG (rộng > cao sau rotation). Tối đa 20 file.
6. **Công cụ:** `ffmpeg -version` (dòng đầu); có filter `loudnorm`, `ebur128`, `subtitles`/`ass` không (`ffmpeg -filters`); font Bricolage Grotesque, Onest, Phudu có cài không (`fc-list | grep -i`, hoặc tìm trong `brand/`); `brand/sokinl/brand.json`: mã màu paper, navy, spark (chỉ màu + tên font).
7. **Ổ đĩa và ước lượng:** `df -h /System/Volumes/Data`; ước lượng dung lượng trung gian cho 10 phút 4K30 nếu đi theo kiểu F1 (dựa trên số đo thật của 1 job F1 cũ nếu có, ghi rõ job nào).
8. **Đề xuất (≤ 15 dòng):** cấu trúc thư mục `tools/vfx/long16/` tối thiểu cho v0 (cắt → ghép → phụ đề → lower-third → master), và 3 rủi ro lớn nhất.

## Ràng buộc
- CHỈ ĐỌC ngoài `write_scope`. Không sửa F1, không render, không tạo/xoá file ngoài `work/2026-11-25-long16-kiemke/`.
- KHÔNG đọc/đụng: `skills/minimal-talking-head/` (AGENTS.md §16), dữ liệu RM (`rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay-*`), `.env`, `*.yml` cấu hình có khoá, `auth.json`. Không in giá trị khoá.
- Lệnh nặng (ffprobe nhiều file) chạy tuần tự, mỗi lệnh `< /dev/null`.
- Không chắc thì ghi "chưa xác minh", không đoán.

## Acceptance
- [ ] `BAO-CAO.md` ≤ 150 dòng, đủ 8 mục, mỗi khẳng định có file:dòng hoặc lệnh đã chạy.
- [ ] Không file nào ngoài `write_scope` bị đổi (`git status` trước/sau ghi vào cuối báo cáo, chỉ số dòng).

## Lệch spec
- Ghi mọi chỗ làm khác spec, mỗi chỗ 1 dòng + lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
Tóm tắt 3 dòng; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
