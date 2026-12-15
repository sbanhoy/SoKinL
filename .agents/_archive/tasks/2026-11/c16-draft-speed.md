# Task: Viết kịch bản nhanh (≤ 2 lần gọi LLM) mà vẫn đủ dài, đúng khuôn (Đợt 2A, tiếp c16-length)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026)
approved_at=2026-11-14T15:35+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/tools/simple-draft-length.test.mjs
write_scope=sokinl-ai/app/tools/simple-draft-speed.test.mjs
write_scope=.agents/runs/c16-draft-speed/**
qc=node --check sokinl-ai/app/tools/simple-draft.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
qc=node tools/studio-ci/checks/check-length.mjs && node tools/studio-ci/checks/check-draft.mjs
qc=node tools/studio-ci/checks/check-draft-speed.mjs
-->

## Bối cảnh (Claude đã đo 14/11 sau c16-length)
Mỗi kịch bản gọi LLM **3–4 lần**, mỗi lần 30–105 s (phần suy nghĩ 4.000–8.000 token; 1 lần chạm trần `maxTokens` 8000 → rỗng). Log thật của 1 lần viết (comic 35 s):
- `Retry 1/2 do: Cảnh s01 đọc thành 23 từ (tối đa 20 từ); … s06 24 từ (tối đa 20 từ); Điểm viral 6/10 — Hook mồi: 23 từ (> 12)…`
- `Retry 2/2 do: Điểm viral 6/10 — Hook mồi: 18 từ (> 12); Nguyên nhân: cảnh 2 chưa nói TẠI SAO…; Lợi ích: chưa nói rõ người xem được gì`
- Kết quả cuối vẫn viral 6/10 → 2 lần viết lại phí ~1,5 phút. Không có sự thật nguồn thì khung "vấn đề → nguyên nhân → lợi ích" còn đẩy LLM bịa góc ("Cất Hesman sai chỗ, ba tháng sau bìa gợn sóng").
Gốc: (1) giới hạn từ/cảnh của cổng tốc độ đọc (20) thấp hơn `draftBudget.wordsPerScene[1]` (~21) — hai luật mâu thuẫn; (2) cổng viral ≥ 8/10 ép khung bán hàng/giải thích cho mọi chủ đề và được viết lại tới 2 lần.

## Việc phải làm (không tái cấu trúc phần khác)
1. **Tối đa 2 lần gọi LLM cho một kịch bản** (1 lần đầu + tối đa 1 lần viết lại). Lần viết lại chỉ khi có lỗi **cứng**: sai khuôn kit, tổng từ ngoài 0,8–1,25 × ngân sách, cảnh vượt mạnh giới hạn từ, hook > 14 từ. Điểm viral thấp CHỈ là lỗi mềm: ghi vào `data/quality.json`, không tự gây viết lại. Lần 2 vẫn có lỗi mềm → nhận bản tốt hơn trong 2 bản (theo số lỗi cứng), không gọi lần 3.
2. **Một nguồn luật độ dài:** giới hạn từ/cảnh của cổng tốc độ đọc lấy từ `draftBudget` (`max = ceil(wordsPerScene[1] × 1.2)`), không còn số cứng 20.
3. **Nói rõ ngay lần đầu** trong prompt để lần đầu đạt: tổng từ, khoảng từ mỗi cảnh, câu hook ≤ 12 từ, mỗi câu ≤ 15 từ.
4. **Khung nhịp theo loại chủ đề:** bán hàng / giải thích / so sánh giữ khung hiện có; chủ đề **kể chuyện/hoài niệm/nhân vật/con người** (kit `comic`, `kids-story` hoặc `detectIntent` không phải sales/knowledge) dùng nhịp kể: hook → bối cảnh → chi tiết bất ngờ (từ sự thật có nguồn) → cảm xúc/kết. Không ép "nguyên nhân/lợi ích" lên các chủ đề này.
5. `maxTokens` cho lời gọi viết kịch bản = 12000 (phần suy nghĩ đang dùng 4–8k).
6. `simple-draft-speed.test.mjs` (không gọi mạng, `callGemmaChat`/LLM giả): lần đầu đạt → 1 lần gọi; lỗi cứng → đúng 2 lần; chỉ lỗi mềm → 1 lần; không bao giờ > 2.

## Cấm
- Chỉ ghi trong `write_scope`. File này đang chạy cho job thật (tiến trình con): viết ra file tạm, `node --check` đạt rồi mới thay file thật MỘT lần. Không restart. Gọi LLM thật ≤ 30 lần. Ca tự động 17:00 hôm nay dùng file này — **thay file trước 16:45 hoặc sau 17:45**.

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ≤ 30 dòng: bảng 3 ca (lần gọi · giây · từ · hook).
