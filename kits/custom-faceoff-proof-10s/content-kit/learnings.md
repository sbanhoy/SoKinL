# Learnings — custom format 03B

1. **Remotion 4 + font local:** dùng `@remotion/fonts` `loadFont` ở module fonts dùng chung; tránh load trùng trong nhiều file.
2. **QC frame đúng:** khi kiểm video, dùng `ffmpeg -vf "select='eq(n,<frame>)'"` (hoặc `-ss` sau `-i`) — `-ss` trước `-i` với H.264 có thể trả frame lệch, dễ kết luận sai thứ tự cảnh.
3. **Loudness:** render Remotion thường ra −19…−20 LUFS; luôn `loudnorm=I=-14:TP=-1.5` rồi remux (copy video) trước QC.
4. **Bitrate:** nội dung tĩnh nhiều, CRF18 cho bitrate <1 Mbps → QC WARN; dùng `--video-bitrate=2M` (không dùng đồng thời `--crf`).
5. **Caption:** cắt theo dấu câu rồi cap ≤7 từ/cụm; caption dài 2 dòng vẫn đọc được nhưng cụm ngắn giữ nhịp tốt hơn; SRT sinh từ cùng thuật toán.
6. **Voice:** VieNeu `Hải Đăng`; mỗi dòng 1 wav; đặt bằng `Sequence from=...` tính từ frame; bed CC0 tự soạn bằng numpy (an toàn license).
7. **Facts:** chỉ dùng claim có nguồn; 20 Gbps ghi rõ là *yêu cầu* IMT-2020; không hứa mốc thương mại 6G.
