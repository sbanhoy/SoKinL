# HANDOFF — nâng cấp "tạo sinh nội dung" theo chuẩn vàng (2026-10-29)

- **Việc đang dở:** pipeline `sokinl-ai/app/tools/simple-draft.mjs` bỏ qua `runtime`, luôn ra 4–5 cảnh (~20s). Anh Long chốt: Reel/TikTok/Shorts thực tế **60–90 giây**, và hook/video mồi chỉ cần đánh trúng người xem **quan tâm ~30%** (không cần 70%) rồi mới dẫn vào nội dung.
- **Chuẩn mới:** `sokinl-ai/docs/CONTENT-STANDARD-SHORT-60-90S.md` (luật 30%, beat 0–3s hook mồi → luận đề → 2 luận điểm → phản biện → quyết định → CTA). Chuẩn bài dài: `sokinl-ai/docs/CONTENT-STANDARD-GOLD.md`.
- **Đã xong (13:00, DSH tự code — anh duyệt vì 2 account Gemini hết credit):** task `.agents/tasks/sokinl-shortform-60-90s-1029.md` — `planShortform`/`estimateDraftDuration`/`validateHookBait` + `draftProject` theo `runtime`, fallback deterministic đủ 60–90s. Oracle `sokinl-ai/calibration/2026-10-29/verify-shortform.mjs` PASS 19/19; `cd sokinl-ai && npm test` PASS 42/42. Dùng: `node sokinl-ai/app/tools/simple-draft.mjs --project <dir> --kit tech --runtime 75 ...` → 18 cảnh (~75s).
- **Next step:** (1) generator `longform` 800–1500 từ (thesis → 3–4 luận điểm → caveat → decision → CTA, few-shot = file gold); (2) benchmark rubric thêm "spine/coherence" (40%); (3) nâng `outputLength` farm/comic/option-compare lên 60–90s — CHỜ anh duyệt vì ảnh hưởng gate render; (4) chạy thử 1 video thật qua LLM khi Gemini free có quota lại (2 account đang hết credit).
- **Engine:** Gemini free qua `gem-task` (2 account); Gemma local backup; Command Code hết credit.
- **Verify tổng:** `cd sokinl-ai && npm test` (33 cũ + case mới), so D3/D4 với file gold.

## Phiên 14:0x 29/10 — studio v2 (giao diện "show, don't tell")
- Anh Long chốt 5 điều: (1) theme = đổi da **+ bố cục riêng từng loại**; (2) màn đầu = **lưới 8 video mẫu**; (3) thao tác = chạm/kéo thả/chip **+ ô chat**; (4) riêng tư = "Máy này thôi" mặc định **+ chế độ che khi demo**; (5) bước tiếp = **áp vào studio thật**.
- Đã có: `sokinl-ai/web/studio-v2.html` (chạy được, tĩnh), mockup `sokinl-ai/templates/theme-morph/` + `shots/*.png`, phân tích `sokinl-ai/docs/UX-JOURNEY-NGUOI-MOI-2026-10-29.md`.
- Chưa: 8 clip mẫu thật thay minh hoạ CSS; nối "Xem nháp ngay" → `/api/quickstart`; bước Dựng + Xuất bản.
- Verify: `open sokinl-ai/web/studio-v2.html` (hoặc `cd sokinl-ai && npm start` → `/studio-v2.html`).
