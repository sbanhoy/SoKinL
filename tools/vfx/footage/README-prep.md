# Engine Footage - bước PREP

`prep.py` biến footage thô thành bản cắt sạch, matte người và bản grade, dùng lại được cho mọi job.

## Lệnh

```bash
.venv-vfx/bin/python tools/vfx/footage/prep.py <job_dir> [--from asr|cut|matte|grade]
```

- `<job_dir>/input/raw.*` (mp4/mov/mkv) là nguồn bắt buộc.
- `<job_dir>/input/fixes.json` tuỳ chọn: `[{"src":[s0,s1],"text":"..."}]`, mốc giây trên footage gốc.
- Bước đã xong được bỏ qua; `--from` ép chạy lại từ bước đó trở đi.

## Đầu ra (`<job_dir>/f1/prep/`)

| File | Nội dung |
|---|---|
| `words-raw.json` | `{"words":[{w,s,e}]}`, mốc trên footage gốc, đã áp glossary + fixes |
| `base.mp4` | 1080x1920, 30 fps, có tiếng, tốc độ 1.12 giữ cao độ, fade 10 ms mối nối |
| `segments.json` | bảng đoạn cắt giống `v4/segments.json` của F0 (old/new start, frames, src) |
| `words-final.json` | `{"speed","duration","words"}`, mốc trên timeline đã cắt |
| `matte/NNNNN.png` | mask người L 540x960 cho mọi khung |
| `graded.mp4` | 1080x1920, 30 fps, không tiếng, nền tối + người sáng |
| `manifest.json` | `src,speed,duration,frames,fps,timings{asr,cut,matte,grade}` đo thật |

## Các bước

1. **asr**: ffmpeg tách audio 16 kHz mono, whisper `medium` tiếng Việt có mốc từng từ, áp `glossary.json` rồi `fixes.json`.
2. **cut**: bỏ từ đệm (ờ, ừm, ừ...), cắt khoảng lặng > 0.45 s, đệm 0.10 s đầu / 0.16 s cuối, tăng tốc `atempo=1.12` (giữ cao độ), nối theo khung 30 fps.
3. **matte**: giải mã khung ở 540x960, Apple Vision song song `PREP_MATTE_PROCS` tiến trình (mặc định 5).
4. **grade**: đọc pipe rgb24, ghép nền tối và người sáng theo mask, vignette + grain cố định seed.

## Glossary

`glossary.json` giữ `terms[]` với `canonical` (tên chuẩn) và `variants` (cách ASR hay nghe nhầm).
Thêm tên riêng mới bằng cách thêm một mục; không cần sửa code. Khớp theo chuỗi từ liên tiếp,
không phân biệt hoa thường, giữ dấu câu cuối.

## Ghi chú

- Không import từ thư mục `work/`; chỉ dùng `tools/vfx/matte.py` (Apple Vision) và ffmpeg.
- Mỗi lần chỉ nên chạy một job nặng (whisper, matte, grade) để không tranh CPU với render khác.
- Bộ kiểm: `check-f1-prep.py <job_dir> <repo> --regress-f0`.
