# Nhiệm vụ A: research G1 + playbook cho kit `{{ID}}` — {{NAME}}

Kit slot **#{{SLOT}}**, câu hứa trên mặt tiền: "{{PROMISE}}". Họ engine: {{FAMILY}}.

Chỉ làm 2 file, không dựng video. Xong trong ~15 phút, ghi file ngay khi xong từng phần, đừng gom tới cuối.

## 1. `sokinl-ai/docs/research/KIT-{{IDU}}.md`

Đọc `sokinl-ai/docs/research/KIT-UNBOXING.md` để bám đúng khuôn mục. Nội dung phải có:

- **Kit này giải quyết việc gì, cho ai** (2–3 câu).
- **Khuôn nội dung**: số cảnh, thời lượng từng cảnh, nhịp, câu mở, câu chốt.
- **≥3 nguồn URL thật**: mỗi URL phải `web_fetch` kiểm trả về nội dung đúng chủ đề. Ghi ngay cạnh URL: nguồn đó dùng để chốt điều gì. Không bịa URL, không trích nguồn không mở được.
- **Claim cấm**: những câu/khẳng định kit này không được nói (số liệu không nguồn, cam kết kết quả, chứng thực giả…).
- **`## Luật tách`**: kit này khác kit gần nhất ở đâu, khi nào thì dùng kit khác. Phải nêu tên ít nhất 2 kit đang live để so.
- **Lỗi thường gặp** khi làm kiểu video này (3–5 dòng).

## 2. `kits/kit-{{ID}}/PLAYBOOK.md`

- Khi nào dùng / khi nào không (chỉ sang kit khác).
- Input tối thiểu dạng bảng: trường | bắt buộc | ghi chú.
- 4 nhịp dựng: mở 3 giây → thân → chốt → CTA/kết.
- 3 lỗi hay gặp + cách tránh.
- Gate kiểm: QC máy (9:16, 1080×1920, 30fps, −14 LUFS, 0 khung đen/đứng) và gate nội dung.


## Không quy trình hoá

Đây là thi công theo spec đã duyệt (`.agents/state/GOAL-15-11.md`). KHÔNG gọi skill brainstorming/writing-plans, KHÔNG viết design doc, KHÔNG hỏi lại. Vào việc ngay, ghi file sớm.

## Luật cứng

- Tiếng Việt đúng dấu, câu ngắn, không sáo.
- Không sửa file nào khác ngoài 2 đường dẫn trên.
- Không bịa số liệu hay nguồn. Nguồn không mở được thì bỏ, tìm nguồn khác.

## Báo xong

Ghi `.agents/runs/kit-{{ID}}/RESEARCH-RESULT.md` ≤ 15 dòng: 2 file đã ghi, danh sách URL kèm trạng thái fetch, luật tách tóm 1 câu.
