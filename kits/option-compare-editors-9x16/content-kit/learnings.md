# Learnings — option compare 9:16 "CapCut, Premiere, After Effects hay AI agent?" (2026-10-23)

1. **Poster của theme CRT phải chụp SAU khi shuffle màu của stack settle.** Alert stamp land ở từ "nhầm"
   (t=3.89 s trong video này); theme shuffle màu 4 label 3 lần (ta+0.04/0.14/0.24) rồi mới trả về đúng màu option
   ở ta+0.4 ≈ 4.29 s, scene kết thúc 4.66 s. Frame 4.2 s vẫn còn sai màu (CapCut hiện màu cam của AI agent…);
   **4.55 s** cho poster đúng: đủ 4 label + stamp + màu index chuẩn. Tương tự, snapshot 93% của stack cũng nên ≥ 4.45 s.

2. **Tên tiếng Anh dày không cần `say` nếu giữ prompt cho từng scene clip:** CapCut / Premiere / After Effects /
   AI agent + Adobe / template / timeline → align **100% cả 9 scene**, caption giữ đúng chính tả tên. Công thức đã
   thành chuẩn cho series: take dài **không** initial_prompt (tránh hallucination), scene clip **có** prompt.

3. **Option-compare nội dung nhạy cảm (so sánh công cụ thương mại):** giữ đúng 3 quy tắc trong FACTS để reviewer
   không chặn — (a) không giá cụ thể trên hình (19.99 USD chỉ nằm ở facts.md), (b) chỉ chữ tên, không logo,
   (c) câu AI agent phải nói điều kiện ("không sửa từng khung như editor", "chất lượng theo mẫu") thay vì
   "thay thế editor". Claim "Free đủ cơ bản; Pro thêm template, AI" phải nói rõ bản Free chứ **không** "miễn phí hoàn toàn".

4. **`package.sh` copy từ project trước có thể còn nhãn echo cũ** (poster "1.2 s" trong khi lệnh ffmpeg đã là 4.2 s):
   luôn `grep` cả nhãn lẫn lệnh khi tái dùng script đóng gói; số đo trong `qc.sh` (last word, scene busy range) cũng
   phải cập nhật theo project — dễ lọt số của video trước vào QC report.

5. **Quy trình lặp lại đã ổn định** (video C→D: tổng ~15 phút): new-project → facts/script/storyboard/cues → gate A →
   voice+align (patch ASR) → arrangement 1 segment + verify → timeline dry/stems → mix musicDb đo busy →
   snapshot 93% → gate B capture (pinned hyperframes) → render --require-review → package copy nguyên byte.
