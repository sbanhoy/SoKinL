# CC0 audio — `make-cc0-music.py`

File: `scripts/make-cc0-music.py` (numpy/scipy, deterministic).

- Tự soạn 100% từ synthesis: Karplus-Strong/pluck-ish layers, additive pad/brass, shaped-noise percussion, 808 sub, scratches, vinyl, synthetic convolution reverb. **Không** sample, loop, preset, hay dịch vụ AI âm nhạc; không vocal/lyrics.
- Output:
  - `music/bgm-raw.mp3`: 110.0 BPM, 4/4, beat0 = 0.000 s, 30 bars = **65.4545 s**, drop bar 17 = t=**34.909 s** (beat 64); −16.4 LUFS, sample peak −7.16 dBFS, true peak −6.1 dBFS.
  - `sfx/`: 9 file — scratch 0.7, punch 0.6, boom 1.8, page 0.6, glitch 1.0, swing 0.8, shimmer 1.4, pop 0.5, stamp 0.5 (giây).
- Cách chạy:
  ```bash
  $HOME/.agentvid/py/bin/python3 make-cc0-music.py            # music + all sfx
  $HOME/.agentvid/py/bin/python3 make-cc0-music.py --only music
  $HOME/.agentvid/py/bin/python3 make-cc0-music.py --only sfx
  ```
- Tác giả (chủ dự án) phát hành phần audio tạo bởi script này theo **CC0 1.0 Universal** — dùng cá nhân/thương mại, không cần attribution, được sửa. Không bán lại file âm thanh như sản phẩm độc lập.
- Nếu dùng trong video: thêm dòng license vào `README.md`/`MUSIC-LICENSE.md` của project (audio tự soạn, CC0, không sample/AI service).
- Script có `--bars 40` cho bản dài 87.27 s (intro/build/drop/outro cùng tỉ lệ).
