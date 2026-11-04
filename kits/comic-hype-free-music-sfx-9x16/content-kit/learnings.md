# Learnings — comic hype 9:16 "9 KHO NHẠC & SFX MIỄN PHÍ" (2026-10-22)

1. **faster-whisper + script làm `initial_prompt` là bẫy trên take dài.** Với take 36 s của VieNeu, cả `small`
   và `medium` đều hallucination khi có prompt (chỉ nghe 43/120 từ, từ 22 s trở đi, lặp "Cảm ơn mọi người đã
   theo dõi"); bỏ prompt cho take dài thì đúng 120 từ, còn clip từng scene ngắn vẫn nên giữ prompt (giúp đúng
   tên riêng như "Pixabay, YouTube Audio Library"). Cách dùng lại: `AGENTVID_ASR_PROMPT=0` cho take,
   prompt cho scene; model `medium` (env `AGENTVID_WHISPER_MODEL=medium`) — match 92–100% mỗi scene.
   Nếu align tệ bất thường, **luôn nghe/kiểm tra độ dài + mật độ từ** trước khi kết luận audio sai.

2. **Pin `hyperframes@0.8.75` ở mọi script.** `snapshot-scenes.mjs`/`render-and-verify.mjs` pin sẵn, nhưng
   `review-ui.py` gọi `npx hyperframes` không pin → bản latest ghi snapshot vào
   `.hyperframes/artifacts/snapshots/<uuid>/` và gate B báo "0 frame found / stale snapshot". Patch project copy
   để pin cùng version; thêm nữa bản 0.8.75 tự thêm frame cuối timeline (40.87 s) ngoài 7 frame scene — xoá
   frame auto đó trước khi validate (hoặc dùng `--no-end`).

3. **Nhạc tự soạn: dùng BPM/beat0 "danh nghĩa" của generator (110.0 / 0.0), không dùng số `fit-beat-grid` in ra**
   (109.98 / 0.004) — grid thật sample-exact; sai số nhỏ nhưng làm drop lệch ~10 ms so với lưới hình. Với
   theme comic: đặt `anchors.s05.scene = {beat: 44}`, drops [44], kick [[44,68]] và copy nguyên bar
   (intro 0–28 ← 0, build 28–44 ← source 48, drop 44–68 ← source 64, outro 68–76 ← source 104) →
   verify-arrangement lag 0.0/−0.3/0.0/−0.1 ms, statement nổ đúng drop.

4. **Mix balance đo theo busy section, không đo cả bài.** Cả bài 1–34 s đọc 5.7 dB nhưng riêng drop chỉ 2.4 dB
   (nhạc lấn voice) vì intro của track vốn nhỏ; hạ `musicDb` −3 → −5.5 cho drop = 4.9 dB dưới voice (đúng
   target 4–6). Nếu chỉ nhìn số tổng sẽ tưởng mix ổn.

5. **Layout card `stamp`:** stamp đè dòng cuối là thiết kế template (gắn `data-layout-allow-overlap`), dòng chữ
   vẫn đọc được; nhưng nếu line bị wrap thành 2 dòng thì panel cao lên và stamp che chữ thật → giữ line ngắn
   (≤ ~24 ký tự) để mỗi line 1 hàng.
