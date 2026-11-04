# auto-edit

Gọt footage dài (talk, livestream) thành một bản dài đã cắt: bỏ khoảng lặng, từ đệm, câu nói lại,
câu bỏ dở, từ lặp; ghép được đoạn quay lại (`--patch`). Giữ nguyên fps và khung hình gốc.

```bash
bash tools/auto-edit.sh run <video> --out out/auto-edit/<id>/          # phân tích + render + qc
bash tools/auto-edit.sh run <video> --out <dir> --dry-run              # chỉ in EDL
bash tools/auto-edit.sh run <video> --out <dir> --patch fix1.mp4       # thay đoạn quay lại
bash tools/auto-edit.sh edl <dir>                                      # xem EDL
bash tools/auto-edit.sh render <dir> [--cuts dissolve] [--encoder vt]  # render lại
bash tools/auto-edit.sh qc <dir>                                       # soát bản đã render
```

Đầu ra trong `<dir>`: `edl.json` (nguồn sự thật, sửa được), `edl.md` (bản đọc), `long.mp4`,
`qc.json`, `words.json`, `sentences.json`, `audio-16k.wav`.

Chạy test: `python3 -m unittest discover -s tools/auto-edit/tests -v`

Phụ thuộc: Python 3.9 stdlib, `ffmpeg`/`ffprobe`, `whisper` CLI (model `medium`). Không cài thêm gì.

Lưu ý:
- Render giữ `agentvid-kits-2026-10/.claims/render` (1 render/lúc toàn máy).
- `qc` fail khi: thời lượng lệch > 0.05s, fps lệch, mốc cắt nằm trong một từ, đoạn giữ < 1.19s,
  loudness ngoài [-16,-12] LUFS hoặc true peak > -0.5 dB.
- P1 chưa có short, judge LLM, caption, reframe. Xem spec `docs/superpowers/specs/2026-11-02-auto-edit-long-cut-design.md`.
