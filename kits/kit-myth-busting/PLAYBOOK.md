# PLAYBOOK — kit-myth-busting (Gỡ hiểu lầm)

Slot #26 · 9:16 1080×1920 · 25–35 giây · chữ + đồ hoạ, không footage, không người lên hình · TTS Việt + phụ đề cháy máy.
Research G1: `sokinl-ai/docs/research/KIT-MYTH-BUSTING.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có **1 tin sai cụ thể đang lưu hành** và **1 sự thật thay thế** kèm ≥ 2 bằng chứng có URL nguồn kiểm được (mở được, đúng chủ đề).
- Kênh muốn xây uy tín chuyên môn bằng nội dung đính chính (sức khoẻ, tài chính, tiêu dùng, kỹ thuật…).

**Không dùng — sang kit khác:**
- Chỉ muốn nói sự thật/quan điểm theo nhạc, không có tin sai để bẻ → `kinetic-type`.
- Giải thích cái mới hoạt động thế nào → `tech-brief` hoặc `explainer`.
- Kể chuyện vấn đề đời sống 6 nhịp → `life-problem`.
- So sánh chọn giữa 3–4 phương án → `option-compare`.
- Tin nóng có diễn biến, mốc thời gian → `news-reel`.
- Không tìm được nguồn kiểm được cho sự thật thay thế → **không làm**, không bẻ bằng ý kiến cá nhân.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `myth` | Có | 1 câu ≤ 15 từ: tin sai đang lưu hành; chỉ hiện/đọc đúng 1 lần trong video |
| `truth` | Có | 1 câu khẳng định thuận ≤ 12 từ: sự thật thay thế; dùng làm hook và câu chốt |
| `evidence[]` | Có | 2–3 mảnh bằng chứng; mỗi mảnh kèm `source_url` mở được + `source_name` hiện trên hình |
| `claim_scope` | Có | Giới hạn phát ngôn: "theo bằng chứng hiện tại", chủ thể nguồn (cơ quan y tế/tổ chức nào) |
| `vo_text` | Không | Không có thì sinh từ các trường trên; giọng người trong nghề, không dạy đời; mặc định TTS Việt |
| `brand` | Không | Logo, màu kênh cho khung kết; mặc định brand SoKinL AI |
| `music` | Không | Nhạc nền không lời, có license; mặc định không nhạc |

## 3. Bốn nhịp dựng

1. **Mở — 0–3s:** hook sự thật, khuôn "Sự thật về X: [phủ định ngắn]" ≤ 10 từ, chữ to nhất video. Không mở bằng tin sai, không chào hỏi.
2. **Thân — 3–20s:** (a) 3–8s thẻ "LỜI ĐỒN" chữ nhỏ hơn sự thật, nhãn "SAI" dán trên thẻ, nêu `myth` đúng 1 lần, không nguyên văn chi tiết giật gân; (b) 8–20s mỗi mảnh `evidence[]` một cảnh đồ hoạ: số/trích dẫn/cơ chế ngắn viết khẳng định thuận, tên nguồn hiện cạnh bằng chứng.
3. **Chốt — 20–28s:** nhắc lại đúng câu hook (sự thật xuất hiện ≥ 2 lần), kèm dòng nguồn mạnh nhất.
4. **CTA/kết — 28–33s:** khung tĩnh 2–3s, logo + 1 câu mời theo dõi. Một CTA duy nhất.

## 4. Ba lỗi hay gặp + cách tránh

1. **Lặp tin sai quá kỹ** → người xem nhớ lời đồn hơn sự thật. `myth` chỉ được hiện 1 lần, ≤ 1 câu, chữ nhỏ hơn chữ sự thật; QC nội dung đếm số lần xuất hiện, quá 1 là fail.
2. **Viết phủ định "X không gây Y"** → não giữ lại cặp "X + gây Y". Mọi câu bằng chứng viết khẳng định thuận ("X hoạt động thế này"); rà script trước khi render, câu nào có "không + động từ gây hại" thì viết lại.
3. **Bằng chứng không trace được nguồn** → thành video opinion, mất đúng lời hứa của kit. Mỗi `evidence` bắt buộc `source_url` + `source_name`; fetch từng URL trước khi duyệt script, nguồn không mở được thì bỏ, không thay bằng nguồn bịa.

## 5. Gate kiểm

**QC máy (script, bắt buộc PASS trước khi giao):**
- Container MP4, 9:16, đúng **1080×1920**, **30fps**.
- Loudness tích hợp **−14 LUFS** (dung sai ±1), true peak ≤ −1 dBTP.
- **0 khung đen**, **0 khung đứng** (freeze) quá 1s ngoài khung kết chủ đích; chạy `~/.claude/skills/ds-tao-video/scripts/qc-video.sh`.
- Thời lượng nằm trong 25–35s.
- Phụ đề tồn tại (SRT) và khớp audio bằng align (lệch từ ≤ 2 khung).

**Gate nội dung (người duyệt, không giao worker tự kết luận):**
- Mỗi bằng chứng trên hình trace về 1 URL mở được; tên nguồn hiện cạnh bằng chứng; số trên chữ khớp số giọng đọc.
- `myth` xuất hiện đúng 1 lần, chữ nhỏ hơn chữ sự thật; sự thật xuất hiện ≥ 2 lần (hook + chốt).
- Không claim cấm: không "chắc chắn 100%"; không kết luận y tế/tài chính/pháp lý thay chuyên gia; không trích "chuyên gia" không nêu được tên/tổ chức; cáo buộc pháp lý phải viết "bị cáo buộc"; ảnh minh hoạ gắn nhãn.
- Giọng đính chính việc, không tấn công người tin; không chế giễu.
- Câu mở nằm trong 3s đầu; không chào hỏi, không dạo đầu.
- Chữ không đè UI TikTok (chừa 120px trên, 220px dưới).
