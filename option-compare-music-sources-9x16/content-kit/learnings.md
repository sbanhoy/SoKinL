# Learnings — option compare 9:16 "Pixabay, Mixkit, YT Audio hay Freesound?" (2026-10-22)

1. **Tên license có gạch nối (CC-BY, CC-BY-NC) làm hỏng ASR match.** faster-whisper tách "CC-BY" thành "CC" + "-BY"
   và "CC-BY-NC" thành "CC" + "-NC", nên align scene s05 tụt còn **83%** (<85%) dù audio đúng. Cách chữa rẻ nhất:
   **nói khái niệm bằng tiếng Việt trong voice** ("có file phải ghi công, có file không dùng thương mại") và để
   **chip/bullet trên hình** hiện CC-BY / CC-BY-NC. Nếu bắt buộc nói acronym thì phải thêm `say` + chấp nhận rủi ro
   recogniser nghe "xê"/"sê" khác nhau.

2. **Tiểu từ cuối câu ("nhé") bị ASR nghe thành "nha"/"nhau".** Scene outro 4–5 từ có "nhé" → match 80–81%.
   Với scene quá ngắn, tỉ lệ này tụt ngay dưới 85%; bỏ tiểu từ ("Lưu lại để dùng.") là đủ 100%. Tương tự, đừng
   để một scan tên riêng dài quyết định cả scene ngắn.

3. **2 patch của video A vẫn cần cho kit mới:** (a) take dài nhận dạng **không** `initial_prompt` (prompt làm
   misspell tên riêng: "Picsabay", "e-audio" → match 81%), clip scene vẫn dùng prompt (`AGENTVID_ASR_PROMPT=0`);
   (b) `review-ui.py` phải pin `hyperframes@0.8.75`, bản latest ghi snapshot vào `.hyperframes/artifacts/` nên gate B
   báo "0 frame found".

4. **Hai bộ snapshot cho hai mục đích khác nhau.** `snapshot-scenes --at=0.93` là ảnh để *người* soi chip/bullet muộn;
   `review-ui.py --capture` (motion) lại chụp ở **85%** nên 2 scene option cuối bị bắt đúng lúc chip 3 đang reveal.
   Muốn có cả hai mà không làm bẩn `snapshots/`: copy `snapshots/` ra tmp → chạy snapshot-scenes → `rm -rf snapshots`
   → copy lại (giữ `-p` để mtime mới hơn input), rồi chạy lại `review-ui.py` (không `--capture`) để report khớp.

5. **Frame auto cuối timeline:** hyperframes 0.8.75 thêm 1 frame ở ~97% duration; gate B chấp nhận nếu nằm trong
   ±0.3 s quanh `duration*0.97` (video A 41.45 s lệch 0.66 s → lỗi "unexpected snapshot", video C 50.17 s lệch 0.065 s
   → pass). Nếu gặp lỗi, chỉ cần xoá frame auto đó rồi chạy lại gate (không `--capture`).

6. **Đo mix ở busy section, không đo cả bài:** musicDb theme default −1 cho busy (28–46 s) chỉ 3.8 dB dưới voice;
   hạ còn **−2** thì busy 4.8 dB, whole 5.8 dB — đúng target 4–6. Whole-body một mình dễ đánh lừa vì intro bed nhỏ.

7. **Opener black ngắn là hợp lệ:** theme CRT mở bằng flash/glitch nên blackdetect d=0.1 bắt interval 0–0.1 s;
   `interiorBlackIntervals` lọc đầu/cuối, d=0.2 không thấy gì — không phải lỗi, chỉ cần ghi rõ trong báo cáo.
