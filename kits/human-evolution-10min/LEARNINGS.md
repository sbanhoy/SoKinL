# LEARNINGS — human-evolution-10min (2026-10-27)

1. **VieNeu TTS local rất nhanh khi đã có model**: 527 s lời chỉ 144 s máy (0,27× realtime). 1 take duy nhất
   giữ timbre ổn định; cắt segment tại gap "para" 0,70 s cho ranh giới chính xác (2,98–3,18 âm tiết/s).
2. **faster-whisper medium: KHÔNG truyền initial_prompt dài** — prompt dài làm decoder lệch (hallucination, ngôn ngữ
   lẫn lộn). Không prompt = đúng 100% trên clip 30 s. Số viết bằng chữ phải canonical hoá sang dạng số trước khi
   match với ASR (whisper viết "11.000", "0,2").
3. **Kiểm chứng sync độc lập bằng ASR trên master mix** nhanh hơn đọc log: cắt 6 s quanh thời điểm caption →
   transcribe có word_timestamps → so với captions; phát hiện sớm lỗi lệch card 1,4 s.
4. **Remotion + kinetic mask per-char cắt dấu tiếng Việt** (sừng của Ư/Ừ/Ứ/Ử/Ữ/Ự) → thêm padding ngang cho span
   `overflow:hidden` (0,14em) và verify bằng still crop-zoom trước khi render-all.
5. **Pre-bake grade + resize ảnh bằng ffmpeg** trước khi vào Remotion (thay CSS filter) giúp render 1080p nhanh
   (~13,5 fps với 6 concurrency trên M4) và màu ổn định hơn.
6. Repo `lemo-opuscar` có 61 style tài liệu (archive-lighttable, newsreel, kino-montage…) rất hợp phim tài liệu —
   nên port thêm style thành component Remotion thay vì dùng renderer gốc (thiếu deps).
7. **QC script dùng `execFileSync` chỉ bắt stdout → ffmpeg in log filter ra stderr**: loudnorm JSON và blackdetect
   bị nuốt → QC báo `I=NaN` và gate blackdetect **false-PASS**. Fix: `spawnSync` gộp stdout+stderr, thêm `-nostats`,
   và `ffprobe -show_entries` phải xin cả `sample_rate` (thiếu → "audio undefined" dù file đúng 48k).
8. **Credits roll: label tĩnh nằm ngoài vùng gradient mask thì chữ cuộn chạy xuyên qua label** (chồng chữ). Fix:
   mask phủ vùng label (gradient solid-stop 62%/45%) + vẽ label **sau** mask; re-render riêng segment credits chỉ 15 s.
9. **Blackdetect false-positive trên nền tối**: credits bg `#050707` + chữ thưa (<2% pixel) bị tính là "black" cả
   vùng; ngược lại dip 0,3–0,6 s tại ranh giới chương là fade chủ đích (`Video.jsx` crossfade). Gate đúng:
   bất thường = run > 0,6 s trong 20–555 s; vùng credits kiểm bằng stills, không bằng blackdetect.
10. **True peak hụt gate 0,1 dB thì trim nhẹ trong assemble** (`AUDIO_TRIM=-0.25dB`) thay vì re-mix audio:
   I=-16,02 → -16,27 LUFS, TP=-1,40 → -1,72 dBTP, đạt cả 2 gate, mux lại chỉ 7 s (`-c:v copy`).
