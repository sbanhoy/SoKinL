# Định dạng file pha P4 (âm thanh) — để `check-mth-p4.py` đọc được

Viết 17/11/2026 (Opus 5.5). Người dựng theo đúng định dạng này; bộ kiểm không đọc được thì coi như FAIL.

## Stem: `work/audio/{voice,music,sfx}.wav`

Ba file WAV, cùng trục thời gian với master (0 = khung 0 của video), xuất trước khi trộn:
- `voice.wav` — giọng đã chuẩn hoá (đích −14 LUFS tích phân, đỉnh thật ≤ −1 dBTP).
- `music.wav` — nhạc nền đúng mức đã trộn vào master (cả đoạn nâng lên −16 dB khi chỉ có hình).
- `sfx.wav` — toàn bộ SFX đúng mức đã trộn.
Bộ kiểm so nhạc với giọng bằng độ to tức thời (ebur128 `M`, cửa sổ 400 ms, bước 100 ms): ở mọi cửa sổ có lời,
nhạc ≤ giọng − 25 dB. "Có lời" lấy từ `work/transcript_ms.json` (≥ 60 % cửa sổ nằm trong các từ).

## `work/sfx_cues.json`

```json
{
  "music": [
    {"file": "audio/src/music_02_ambient.mp3", "bpm": 100}
  ],
  "cues": [
    {"t_ms": 0,     "row": 1, "event": "mo-video",  "file": "audio/src/sfx_wind_soft.wav", "db": -17},
    {"t_ms": 233,   "row": 1, "event": "the-ten",   "file": "audio/src/sfx_pluck.wav",     "db": -14},
    {"t_ms": 9000,  "row": 4, "event": "vao-broll", "file": "audio/src/sfx_whoosh.wav",    "db": -11},
    {"t_ms": 4200,  "row": 2, "event": "cao-trao",  "file": "audio/src/sfx_impact.wav",    "db": -10}
  ]
}
```

- `music`: các file nhạc dùng trong master (chuỗi đường dẫn, hoặc object có `file`). Ít nhất 1 file.
- `cues`: mảng, được rỗng (Gu "ít mà chất"). Mỗi cue:
  - `t_ms` — mốc trên trục master (ms, số nguyên), nằm trong `[t0 − 0,3 s, t1 + 0,3 s]` của dòng.
  - `row` — số dòng (`#`) trong bảng cảnh `work/planning_document.md`.
  - `event` — đúng 1 trong 8 loại của bảng SKILL.md P4.3, và loại đó phải CÓ THẬT ở dòng:

    | `event` | Sự kiện hình | Dòng phải có | Mức bản gốc |
    |---|---|---|---|
    | `mo-video` | 0,00 s mở video | dòng 1, `t_ms` ≤ 300 | −17 dB |
    | `the-ten` | thẻ tên vào | mã `SPK` hoặc Bố cục ghi `thẻ tên` | −14 dB |
    | `tu-khoa` | từ khoá / hộp từ khoá hiện | cột Chữ có `**…**` | −12 … −13 dB |
    | `doi-nguoi` | cắt cứng giữa 2 người nói | cột Người khác dòng trước | −19 dB |
    | `vao-broll` | vào B-roll / chuỗi ảnh | mã `BR1–BR4`, `IMG1`, `IMG2` | −11 dB |
    | `khung-chon` | khung chọn / ảnh bật | mã `BR3`, `IMG1`, `IMG2` hoặc Bố cục ghi `khung chọn` | −9 dB |
    | `vat-bat` | nút / vật bật trong cảnh toàn màn hình | mã `FS1–FS4` | −13 dB |
    | `cao-trao` | cao trào / số cán đích | mã `FS2` hoặc Chuyển động ghi `cán đích` / `cao trào` | −10 dB |

  - `file` — file SFX (đường dẫn tính từ `work/`).
  - `db` — (tuỳ) mức đặt; lệch bảng trên > 3 dB thì bộ kiểm chỉ in INFO (anh nghe quyết).
- Mỗi cặp (`row`, `event`) chỉ 1 cue. Không có trường từ (`word`, `w`, `word_index`, `words`).
  Tổng số cue ≤ số dòng + 1.

## `SOURCES.md` (ở thư mục lượt hoặc `work/`)

Mỗi file nhạc / SFX một dòng có **tên file** + ít nhất 3 trường ngăn bằng `·` hoặc `|` + **ngày lấy**, ví dụ:
`- sfx_whoosh.wav · audio-cc0/whoosh_03.wav · CC0 · tác giả: … · 2026-11-18`

## Master và bản khoá

- Master: `output/final_master_1080x1920.vN.mp4` (bộ kiểm lấy N lớn nhất; `--master` để chỉ rõ). Hình 1080×1920,
  tiếng AAC 48 kHz ≥ 300 kbps (SKILL.md: 320 kbps). Hình chép nguyên luồng từ bản khoá (`-c:v copy`), không mã hoá lại.
- Bản khoá: bản hình anh khoá ở D5. Mặc định `work/visual_render_1080p.vN.mp4` có N lớn nhất; anh khoá bản cũ hơn thì
  truyền `--locked <file>`.

## Cờ v5 (26/11, lời anh 25/11)

- `--nhac D`: A4 = trung vị chênh giọng − nhạc (M 400 ms) trong [D − 3, D + 3]; mọi cửa sổ có lời giọng 3 s (S) − nhạc ≥ D − 6; nhạc đều p90 − p10 ≤ 6 dB. Không có cờ = luật cũ 25 dB.
- `--sfx-nghe`: A8 = mỗi cue: đỉnh mẫu sfx.wav trong [t, t + 0,5 s] = mức bảng ± 3 dBFS; dải 200–4000 Hz của SFX vượt nhạc ≥ 3 dB. 0 cue = FAIL.
- `row` của cue khớp theo NHÃN cột # (số hoặc chuỗi như `"14b"`).

## Lệnh

```
python check-mth-p4.py --job <thư mục lượt> [--master <file>] [--locked <file>]
```
