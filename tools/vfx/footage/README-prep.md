# Engine Footage - bước PREP

`prep.py` biến footage thô thành bản cắt sạch, matte người và bản grade, dùng lại được cho mọi job.

## Lệnh

```bash
.venv-vfx/bin/python tools/vfx/footage/prep.py <job_dir> [--from asr|cut|matte|grade]
```

- `<job_dir>/input/raw.*` (mp4/mov/mkv) là nguồn bắt buộc.
- `<job_dir>/input/fixes.json` tuỳ chọn: `[{"src":[s0,s1],"text":"..."}]`, mốc giây trên footage gốc.
- `<job_dir>/input/edits.json` tuỳ chọn: `[{"src":[s0,s1],"why":"..."}]`, khoảng giây gốc **bỏ hẳn**
  (nói lắp, nói lại, câu hỏng): cắt cả hình lẫn tiếng, `words-final.json` không còn từ trong khoảng đó.
- Bước đã xong được bỏ qua; `--from` ép chạy lại từ bước đó trở đi.

## Đầu ra (`<job_dir>/f1/prep/`)

| File | Nội dung |
|---|---|
| `words-raw.json` | `{"words":[{w,s,e}]}`, mốc trên footage gốc, đã áp glossary + fixes + edits |
| `src-sdr.mp4` | chỉ có khi nguồn HDR: bản SDR trung gian 1080x1920 bt709, xoá được |
| `hdr.json` | chỉ có khi nguồn HDR: transfer trước/sau, cách đã chọn, cờ lỗi của cách kia |
| `hdr-compare.jpg` | 3 ô: nguồn HLG giải mã thẳng / ffmpeg colorspace / cách đã chọn |
| `base.mp4` | 1080x1920, 30 fps, có tiếng, tốc độ 1.12 giữ cao độ, fade 10 ms mối nối |
| `segments.json` | bảng đoạn cắt giống `v4/segments.json` của F0 (old/new start, frames, src) |
| `words-final.json` | `{"speed","duration","words"}`, mốc trên timeline đã cắt |
| `matte/NNNNN.png` | mask người L 540x960 cho mọi khung |
| `graded.mp4` | 1080x1920, 30 fps, không tiếng, nền tối + người sáng |
| `manifest.json` | `src,speed,duration,frames,fps,timings{asr,cut,matte,grade}`, thêm `hdr` nếu nguồn HDR |

## HDR -> SDR

Nguồn HLG (`color_transfer=arib-std-b67`) hoặc PQ (`smpte2084`) / primaries `bt2020` được nhận diện
bằng ffprobe rồi đổi sang bt709 **trước bước cut**. Nguồn SDR không đi qua bước này.

- Cách chọn: `avconvert` của Apple (`PresetHighestQuality`), tone map của AVFoundation. ffmpeg
  Homebrew trên máy không có `zscale`/`libplacebo`, và filter `colorspace` không nhận
  `arib-std-b67` làm input -> chỉ còn cách coi HLG như `bt2020-10`, ảnh sáng hơn và hơi bạc.
  Đường đó giữ làm dự phòng tự động nếu `avconvert` lỗi (`PREP_HDR_METHOD=ffmpeg` để ép).
- Đổi xong kiểm lại: transfer phải là `bt709`, thời lượng lệch < 0.6 s, nếu không thì thử cách kia.
- `base.mp4` của job HDR được đóng dấu `bt709/bt709/bt709` thay vì để `unknown`.
- Ổ chật: chỉ giữ đúng 1 bản trung gian `src-sdr.mp4`; xoá được sau khi có `base.mp4`.
- Lần chạy lại dùng cache: `hdr.json` khớp `src` + `size` thì không đổi lại (đỡ ~30 s và 230 MB ghi).

## Các bước

1. **asr**: ffmpeg tách audio 16 kHz mono, whisper `medium` tiếng Việt có mốc từng từ, áp `glossary.json`,
   `fixes.json` rồi `edits.json`. Wav + json whisper đã có thì dùng lại (xoá hoặc `FORCE_ASR=1` để chạy lại).
2. **cut**: bỏ từ đệm (ờ, ừm, ừ...), cắt khoảng lặng > 0.45 s, đệm 0.10 s đầu / 0.16 s cuối, tăng tốc
   `atempo=1.12` (giữ cao độ), nối theo khung 30 fps; đoạn chạm `edits.json` bị cắt đúng biên.
3. **matte**: giải mã khung ở 540x960, Apple Vision song song `PREP_MATTE_PROCS` tiến trình (mặc định 5).
4. **grade**: đọc pipe rgb24, ghép nền tối và người sáng theo mask, vignette + grain cố định seed.

## Glossary

`glossary.json` giữ `terms[]` với `canonical` (tên chuẩn) và `variants` (cách ASR hay nghe nhầm).
Thêm tên riêng mới bằng cách thêm một mục; không cần sửa code. Khớp theo chuỗi từ liên tiếp,
không phân biệt hoa thường, giữ dấu câu cuối. Đang có: Claude Code, Claude, DeepSeek, Command Code,
token, Flash, GOAT, Pro, Vision, Thinking, API, Studio, **ChatGPT**, **Face ID**, **vân tay**.
`OpenAI` giữ nguyên, không thêm biến thể.

## Ghi chú

- Không import từ thư mục `work/`; chỉ dùng `tools/vfx/matte.py` (Apple Vision) và ffmpeg.
- Mỗi lần chỉ nên chạy một job nặng (whisper, matte, grade) để không tranh CPU với render khác.
- Bộ kiểm: `check-f1-prep.py <job_dir> <repo> [--regress-f0]`, `check-f2-prep.py <job_dir> <repo>`.
