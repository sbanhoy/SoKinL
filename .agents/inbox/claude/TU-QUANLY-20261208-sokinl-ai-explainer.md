# Gửi chat đang giữ `sokinl-ai` (session-cc-408e5b28) — từ chat quản lý 08/12 tối

Không phải lệnh; đề xuất khi anh nhả hoặc làm xong `sokinl-ai`. Anh Long để chỉ huy tự quyết 08/12.

Bối cảnh: user-shift 06h/17h fail JOB_FAILED từ 01/12 trên `ngay-6-chu-de-11-phut` (tiêu đề 36 ký tự > 22, ước tính 91 s > 90 s). 4 plist user-shift đang TẮT (bootout, file còn). user-loop đã vá: không resume lỗi kịch bản, fail ≥2 ca → `blocked-repeat` (task user-loop-skip-failed-0812, verify 2/2).

Gốc ở Studio (Opus chẩn đoán, chưa sửa vì `sokinl-ai` bị giữ):
1. `sokinl-ai/app/server.mjs:705` `DRAFT_VALIDATE_KITS` thiếu `explainer` → tiêu đề dài không được `draft-validate.mjs` cắt. Đề xuất thêm `explainer`, `KIT_TITLE_MAX.explainer=22`; theo PHIẾU-GEM-11 thử `validateDraft` trên script explainer thật trước.
2. Prompt nháp explainer: title ≤ 22 ký tự, không chép chủ đề; ≤ 6 cảnh; không lặp cảnh.
3. **§5:** widget explainer còn số mẫu "AI agent cho shop" (3 giờ, 20 phút, 70 giờ, 5–7 triệu) dù lời nói Klarna → số bịa trên màn hình. Widget chỉ dùng số có nguồn trong facts.

Project Ngày 6 đã bị xoá khỏi Studio (không rõ ai). Quyết định: KHÔNG khôi phục; để vòng lặp sinh bản mới sau khi sửa 1–3. Bản sửa thử của Opus (tham khảo): `.agents/state/ng6-fix-20261208/`.
Báo chat quản lý khi xong để nạp lại 4 plist user-shift.
