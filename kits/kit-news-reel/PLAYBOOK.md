# PLAYBOOK — kit-news-reel (Bản tin ảnh dọc, tin nóng)

Slot #18 · 9:16 1080×1920 · 40–55 giây · ảnh báo chí + tiêu đề cố định + TTS Việt + phụ đề cháy máy.
Research G1: `sokinl-ai/docs/research/KIT-NEWS-REEL.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có một tin nóng (hoặc cụm 2–3 tin cùng chủ đề) với **diễn biến rõ**: cái gì, ở đâu, khi nào, mốc thời gian, số liệu có nguồn.
- Có 5–10 ảnh báo chí **có quyền dùng** + credit từng ảnh. Không có footage, không có người lên hình.

**Không dùng — sang kit khác:**
- Tin cần giải thích cơ chế "vì sao / hoạt động thế nào" → `tech-brief`.
- Có clip/footage động thật của sự kiện → `footage-bum`.
- Chỉ có chữ, quote, trích dẫn chạy theo nhạc → `kinetic-type`.
- So sánh để chọn giữa 3–4 phương án → `option-compare`.
- Tin cần footage trực quan mới tải được (thể thao, hiện trường) mà không có footage → **không làm**, không thay footage bằng ảnh AI.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `topic` | Có | 1 dòng: tin gì, xảy ra khi nào, ở đâu |
| `facts[]` | Có | 3–5 mốc diễn biến, mỗi mốc kèm URL nguồn; số liệu phải nằm trong nguồn |
| `photos[]` | Có | 5–10 ảnh, có quyền dùng; mỗi ảnh kèm `credit` (tác giả/hãng ảnh); ưu tiên ảnh dọc |
| `vo_text` | Không | Không có thì sinh từ `facts[]`, giọng tin tức, câu ngắn; mặc định TTS Việt |
| `headline_bar` | Không | Chữ thanh tiêu đề cố định; mặc định rút từ `topic`, ≤ 8 từ |
| `brand` | Không | Logo, màu kênh cho khung kết; mặc định brand SoKinL AI |
| `music` | Không | Nhạc nền tin tức không lời, có license; mặc định không nhạc |

## 3. Bốn nhịp dựng

1. **Mở — 0–3s:** ảnh mạnh nhất + headline đầy đủ trên thanh cố định. Câu mở là chính tin ("Cái gì, ở đâu, khi nào"), không chào hỏi. 3 giây đầu là headline — mất là mất người xem.
2. **Thân — 3–35s:** 3–5 mốc diễn biến theo thời gian hoặc nhân–quả. Mỗi mốc 1–2 ảnh, mỗi ảnh 2,5–4s theo độ dài câu đọc (ảnh nhiều chữ: 4–6s). Ken Burns nhẹ 1,05–1,08x, crossfade ≤0,5s, không hiệu ứng 3D. Góc mỗi ảnh một dòng nguồn nhỏ. Chỉ đọc số đắt nhất mỗi mốc.
3. **Chốt — 35–48s:** hệ quả hoặc "điều gì tiếp theo". Tin chưa xác nhận thì đọc đúng trạng thái ("theo đưa tin ban đầu", "chưa có xác nhận chính thức").
4. **CTA/kết — 48–55s:** khung tĩnh giữ 2–3s, logo + 1 câu mời theo dõi. Một CTA duy nhất.

## 4. Ba lỗi hay gặp + cách tránh

1. **Ảnh không khớp lời** (đọc địa điểm A, hiện ảnh B) → trước khi render, in bảng ghép đôi câu thoại ↔ ảnh và rà bằng tay từng cặp; QC nội dung chặn, không tin lời worker.
2. **Ảnh ngang crop 9:16 vỡ bố cục, mất chủ thể** → chọn ảnh dọc từ đầu; ảnh ngang phải khai `focus point` để crop quanh chủ thể; xem lại 3 khung đầu–giữa–cuối mỗi ảnh.
3. **Thiếu credit nguồn trên ảnh, trông như tin giả** → `credit` là trường bắt buộc của mọi ảnh trong input; render tự in dòng nguồn lên góc ảnh, thiếu credit là fail gate nội dung, không có ngoại lệ.

## 5. Gate kiểm

**QC máy (script, bắt buộc PASS trước khi giao):**
- Container MP4, 9:16, đúng **1080×1920**, **30fps**.
- Loudness tích hợp **−14 LUFS** (dung sai ±1), true peak ≤ −1 dBTP.
- **0 khung đen**, **0 khung đứng** (freeze) quá 1s ngoài khung kết chủ đích; chạy `~/.claude/skills/ds-tao-video/scripts/qc-video.sh`.
- Thời lượng nằm trong 40–55s.
- Phụ đề tồn tại (SRT) và khớp audio bằng align (lệch từ ≤ 2 khung).

**Gate nội dung (người duyệt, không giao worker tự kết luận):**
- Mỗi fact trên hình trace được về 1 URL nguồn; số trên chữ khớp số giọng đọc.
- Mỗi ảnh có dòng nguồn/credit; không ảnh stock/AI trá hình ảnh sự kiện (nếu minh hoạ phải gắn nhãn "ảnh minh hoạ").
- Câu mở nằm trong 3s đầu; không chào hỏi, không dạo đầu.
- Không claim cấm: không "chắc chắn/đã xác nhận" khi nguồn chưa nói; không đoán tương lai như sự thật; không kết luận pháp lý/y tế/tài chính; không tít giật bẩn; cáo buộc phải viết "bị cáo buộc".
- Tiêu đề cố định không che mặt nhân vật, không đè UI TikTok (chừa 120px trên, 220px dưới).
