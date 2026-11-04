# Prompt AI: Tự Động Cắt Thô (Auto-Cut / EDL Generator)

## Mục đích
Chuyển transcript hoặc kịch bản quay thô (nhiều tệp quay dài 30–45 phút, chứa nhiều câu vấp, lặp từ, ậm ừ, ho, khoảng lặng vô nghĩa) thành **danh sách cắt chính xác (EDL / JSON)** chỉ còn 5–7 phút cô đọng nhất để nhập thẳng vào CapCut / Premiere / DaVinci Resolve.

---

## 1. Prompt Master (Copy & Paste vào ChatGPT / Claude / Gemini)

```markdown
Bạn là chuyên gia dựng phim kỳ cựu chuyên tối ưu video ngắn TikTok, Reels và YouTube Shorts.
Tôi sẽ cung cấp bên dưới transcript (kèm timestamp) của buổi quay thô dài. 

NHIỆM VỤ CỦA BẠN:
1. Loại bỏ toàn bộ:
   - Các đoạn thử giọng, ậm ừ ("ờ", "à", "thì là mà", khoảng lặng >1.2s).
   - Các câu nói vấp, nói sai phải quay lại (chỉ giữ lại TAKE TỐT NHẤT cuối cùng của mỗi ý).
   - Các đoạn giải thích rườm rà, lặp ý không đóng góp cho thông điệp chính.
2. Giữ lại mạch nội dung cốt lõi:
   - 0:00 - 0:03: Câu Hook mạnh nhất gây chú ý.
   - Thân bài: Các luận điểm sắc bén, nói dứt khoát, năng lượng cao.
   - Kết bài: Call to action (CTA) dứt khoát, không kéo dài.
3. Xuất kết quả theo định dạng JSON chuẩn bên dưới (không thêm lời dẫn dắt ngoài JSON):

```json
{
  "project_name": "Ten_Du_An",
  "original_duration_sec": 2400,
  "final_duration_sec": 360,
  "reduction_percent": "85%",
  "cuts": [
    {
      "cut_id": 1,
      "source_file": "raw_01.mp4",
      "start_time": "00:01:24.500",
      "end_time": "00:01:31.200",
      "duration_sec": 6.7,
      "content": "Câu thoại được giữ lại...",
      "role": "HOOK",
      "pacing": "FAST"
    },
    {
      "cut_id": 2,
      "source_file": "raw_01.mp4",
      "start_time": "00:02:15.000",
      "end_time": "00:02:26.800",
      "duration_sec": 11.8,
      "content": "Luận điểm 1 được giữ lại...",
      "role": "BODY_POINT_1",
      "pacing": "NORMAL"
    }
  ]
}
```

Dưới đây là transcript cần xử lý:
[DÁN TRANSCRIPT KÈM TIMECODE VÀO ĐÂY]
```

---

## 2. Cách Chuyển Đổi Sang CapCut / Premiere

- **Với CapCut:** 
  1. Dùng tính năng *Transcript-based editing* (Cắt theo văn bản).
  2. Dán danh sách các câu được giữ lại từ JSON. CapCut sẽ tự bôi đen và xoá các câu bị loại bỏ.
- **Với Premiere / DaVinci:**
  1. Tạo sequence thô.
  2. Cắt ripple delete theo các mốc `start_time` và `end_time` trong JSON.
  3. Áp dụng quy tắc "J-Cut" và "L-Cut" ngắn (3-5 frame) tại điểm nối để âm thanh không bị giật.

---

## 3. Tiêu Chí Nghiệm Thu (Acceptance Checklist)
- [ ] Không còn bất kỳ từ "ờ", "à" nào ở đầu câu.
- [ ] Nhịp thoại giữa 2 câu nối nhau không quá 0.3s (tạo cảm giác dồn dập, giữ nhịp xem).
- [ ] Độ dài sau cắt giảm từ 70% đến 85% so với file thô ban đầu.
