# CHUẨN NỘI DUNG SHORT-FORM 60–90s (anh Long chốt 2026-10-29)

> Quan sát thực tế sau nhiều lần xem video: **Reel / TikTok / YouTube Short đều rơi vào 60–90 giây.**
> Người ta không lướt qua vì 3 giây đầu là **hook / hình ảnh / video mồi** đủ để giữ chân — rồi mới dẫn vào nội dung.
> Điểm mấu chốt: **hook chỉ cần đánh trúng người xem đang ở mức quan tâm ~30%**, không phải chờ họ quan tâm 70% mới xem.
> File này là chuẩn bắt buộc cho `simple-draft.mjs` khi `runtime ≥ 60s`. Chuẩn bài dài xem `CONTENT-STANDARD-GOLD.md`.

---

## 1. Luật 30% (luật hook)

Người lướt feed không quan tâm chủ đề. Hook phải bán được **sự tò mò/hình ảnh** trước khi bán nội dung:

- Hook KHÔNG được đòi người xem có kiến thức nền, không dùng thuật ngữ nội bộ, không hỏi lại đề bài.
- Hook phải đứng một mình vẫn hiểu: có **hình ảnh cụ thể** (con số, sai lầm, mất tiền, đối lập, cảnh quay) trong ≤ 3 giây.
- 4 kiểu mồi được phép (chọn 1, không trộn):
  1. **Mất mát/túi tiền**: "Chỉnh sai một chút là mất cả buổi in." · "Mua sai cục sạc, tốn thêm 300k."
  2. **Đối lập gây tò mò**: "Cùng 14 triệu, máy bé hơn lại dựng 4K mượt hơn."
  3. **Con số sốc có thật**: "90% người dùng sai cổng sạc này." (chỉ dùng số có trong đề/nguồn)
  4. **Câu hỏi lựa chọn**: "Đi công tác, anh mang một củ sạc hay hai cục?"
- CẤM mở đầu: "Bạn có biết", "Trong thời đại ngày nay", "Hôm nay chúng ta sẽ…", "Chào mừng các bạn", "Trong video này", "Xin chào mọi người".
- Hook hiểu trong 1 giây đầu (≤ 12 từ, ≤ 3s đọc). Chữ màn hình hook ≤ 5 từ, đọc được khi không bật tiếng.

## 2. Khung 60–90s (một luận đề, không nhồi cả bài)

| Mốc | Beat | Nội dung | Số cảnh (~4.2s/cảnh) |
|---|---|---|---|
| 0–3s | **Hook mồi** | Hình ảnh + câu mồi, mở vòng tò mò | 1 |
| 3–12s | **Luận đề** | Hứa hẹn cụ thể: "xem hết 60s biết chọn đúng" — 1 câu duy nhất | 2 |
| 12–35s | **Luận điểm 1 + bằng chứng** | Cơ chế/số liệu cụ thể, quy ra tiền/công/thời gian | 5 |
| 35–55s | **Luận điểm 2** | Góc đối lập/so sánh, vẫn 1 luận đề | 5 |
| 55–70s | **Phản biện/nuance** | "Không phải lúc nào cũng vậy…" — giữ niềm tin, chống cảm giác quảng cáo | 4 |
| 70–85s | **Khung quyết định** | "Nếu bạn X → chọn A; nếu Y → chọn B" | 3 |
| 85–90s | **CTA** | Câu hỏi mở + lưu video (knowledge) hoặc đặt hàng (sales) | 1 |

- **Chỉ 1 luận đề**: không nhồi 4 luận điểm của bài dài vào 60s. Bài dài đọc gần nguyên văn; short chỉ giữ 1 luận điểm cốt lõi.
- **Nhịp giữ chân**: cứ 7–10s phải có "re-hook" (con số mới, đối lập, câu hỏi tu từ, đổi hình). Không quá 10s một cảnh.
- **Ngân sách từ** (2.5–2.7 từ/giây, tiếng Việt nói tự nhiên): 60s ≈ 150–160 từ · 75s ≈ 190–200 từ · 90s ≈ 230–240 từ. Mỗi voiceover 8–12 từ.
- **Không tính thời gian chết**: không cảnh logo/intro, không "like và subscribe" trước 20s.

## 3. Hình ảnh mồi (visual bait)

- Cảnh 1 phải là hình ảnh mạnh nhất trong toàn bộ asset (cận cảnh lỗi, so sánh trước/sau, con số to trên màn hình), không phải logo/thẻ tiêu đề.
- Chữ màn hình cảnh 1 = mồi (≤ 5 từ), không trùng voiceover.
- Mỗi 2–3 cảnh đổi hình/đổi khung để mắt không mỏi.

## 4. Nghiệm thu cho pipeline (`simple-draft.mjs`)

Khi `runtime ≥ 60`:
1. `planShortform(runtime)` → `{sceneCount, targetWords, beats[]}`; `sceneCount = clamp(round(runtime/4.2), 14, 22)`; tổng từ mục tiêu = runtime × 2.6; beats đủ 7 nhóm `hook → thesis → arg1 → arg2 → caveat → decision → cta` (tổng cảnh = sceneCount, hook/cta = 1 cảnh).
2. `estimateDraftDuration(scenes)` = tổng số từ đọc / 2.6 phải nằm trong `[runtime×0.85, runtime×1.1]`, và với runtime 60/75/90 phải nằm trong **60–90s**.
3. `buildDraftUserPrompt` in beat map theo bảng mục 2; system prompt nhúng luật 30% mục 1.
4. Hook gate `validateHookBait(hook)`:
   - Từ chối nếu chứa câu mở đầu cấm hoặc > 12 từ hoặc không có tín hiệu mồi (số / mất mát / đối lập / câu hỏi lựa chọn).
   - Chấp nhận hook mẫu: "Đi công tác, anh mang một củ sạc hay hai cục?" · "In PETG ở 300mm/s hay bị kéo sợi, đứt."
5. Fallback regex cũng phải tạo đủ `sceneCount` cảnh theo beat map (không quay về 4–5 cảnh).
6. `runtime < 60` giữ hành vi cũ (4–5 cảnh, quảng cáo ngắn).

Verify: `node sokinl-ai/calibration/2026-10-29/verify-shortform.mjs` in `PASS: n/n` + `cd sokinl-ai && npm test` PASS (33 test cũ + case mới).
