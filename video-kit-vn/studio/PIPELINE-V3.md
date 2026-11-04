# Pipeline v3 — từ lời nói đến video có nhịp

Cập nhật sau góp ý anh Long (2026-11-01). Mọi thứ dưới đây đã chạy thật, không phải đề xuất.

## Dây chuyền

```
footage ─┬─► whisper word_timestamps (words.json)  ─┐
         │                                          ├─► captions.py ──► caption 3–4 chữ/cụm
         └─► SRT sửa tay (chữ đúng) ───────────────┘        │
                                                            ▼
                     content_plan.py (đọc hiểu) ──► plan.json (beat + bump + gaps)
                                                            │
                                                            ▼
                     cut_segments (punch-in) + overlay.py (caption + bump) + compose (loudnorm)
                                                            │
                                                            ▼
                                              master.mp4 + captions.srt + plan.json
```

## 6 thay đổi cốt lõi

1. **Karaoke đúng tiếng** — `words.json` lấy từ `whisper --word_timestamps True`, không nội suy đều
   theo số chữ nữa. Chữ hiển thị lấy từ SRT sửa tay, mốc thời gian lấy từ whisper
   (`captions.align_srt_to_words`). Whisper nghe sai chữ thì không ảnh hưởng phần hiển thị.
2. **Giảm số chữ mỗi khung** — caption cửa sổ, tối đa 4 chữ/cụm (mặc định `--max-words 4`),
   trung bình ~3.4 chữ/cụm thay vì cả câu 15–20 chữ.
3. **Ẩn phần ê a** — `captions.clean_words` bỏ từ đệm, token máy nghe không chắc, âm kéo dài,
   mảnh vụn 1 chữ; chỉ hiện nội dung chính. Khi dùng SRT sửa tay thì TẮT lọc độ tin cậy
   (tránh mất chữ đúng như "3.8", tên riêng).
4. **Bum thông tin nổi** — `bumps.py`: stamp / card / stat (đếm số) / chip / kinetic / arrow /
   progress. Mọi chuyển động tính bằng JS trong `__seek(t)` để khớp từng khung khi render
   (không dùng CSS keyframes — sẽ lệch vì keyframe chạy theo giờ thật).
5. **Footage có chuyển động** — `cut_segments(zoom=True)` punch-in ~6% luân phiên vào/ra từng đoạn.
6. **Audio đúng chuẩn** — loudnorm 2 bước: đo LUFS thật → áp gain → đo lại bù sai số limiter.
   Kết quả thực tế: −14.1 LUFS, TP −1.4 dBTP (bản v2 single-pass ra −16.3).

## Một watermark duy nhất

`SoKinL AI` (logo-mark + chữ), góc trên phải. Nhãn kênh bịa `@videokit.vn` đã xoá khỏi
`overlay.py`, `compose.py`, `render_scene.py`, `styles/bang-kem.html`, `demo/scene.html`.

## Cổng chặn: thiếu nội dung thì không dựng

`content_plan.py` chấm plan và liệt kê `gaps` (thiếu hook / CTA / bằng chứng / số liệu / nơi xem).
`run.py` **dừng trước [4/6]** nếu còn gap, in ra danh sách cần quay/gửi thêm. Muốn dựng luôn thì `--force`.

## Lệnh chạy

```bash
cd video-kit-vn/studio

# Lần đầu với footage mới: lấy word-timestamp thật (medium, ~2-4 phút cho 3 phút footage)
python3 -c "
import sys,os; sys.path.insert(0,os.getcwd())
from transcribe import prepare_source, transcribe_to_words
from pathlib import Path
raw = prepare_source(Path('../../du-an-01/Quay'), Path('../out/du-an-01/work_src'))
transcribe_to_words(raw, Path('../out/du-an-01/words.json'), model='medium',
                    initial_prompt='...tên riêng, sản phẩm...')"

# Dựng (dừng nếu thiếu nội dung)
python3 run.py --src ../out/du-an-01/work_src/raw.mkv \
  --srt ../out/du-an-01/src-cut.srt --words ../out/du-an-01/words.json \
  --style bang-kem --out ../out/du-an-01-final

# Dựng với plan đã đọc hiểu tay + bỏ qua cổng gap
python3 run.py ... --plan ../out/du-an-01-final/plan.json --force
```

## File

| File | Việc |
|---|---|
| `captions.py` | lọc lời, ghép chữ SRT với nhịp whisper, chia cụm |
| `bumps.py` | engine bum + animation |
| `overlay.py` | HTML overlay (caption cửa sổ, watermark SoKinL AI) |
| `content_plan.py` | đọc hiểu → beat/bump/gaps, `remap_plan_to_timeline` |
| `compose.py` | cắt + punch-in, render overlay, loudnorm 2 bước |
| `transcribe.py` | SRT + `transcribe_to_words()` |

## Sửa lỗi 2026-11-01 (lần dựng thứ 2 — clip đánh vần)

1. **`captions.align_srt_to_words` ghép theo từng cue**, không ghép toàn chuỗi difflib. Lỗi cũ: 2 cue cùng
   câu (bé đọc lại) → difflib khớp sang lần lặp thứ 2, cue kia mất sạch caption (đo được 1,9s trống chữ).
2. **`bumps`: `dataset.disp`** thay cho `el.style.display='block'`. Lỗi cũ: inline `block` đè
   `.bump-card{display:flex}` → card xếp dọc (icon trên, chữ dưới), thẻ cao 212px, chữ tràn mép phải.
   Sau sửa: card 136px, chữ nằm cạnh icon, đúng thiết kế.
3. Quy ước mới: bump **phải có `w` ôm nội dung** (đo `measureText` + icon + padding), đừng để mặc định 900.
