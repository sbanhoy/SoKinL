# Task: Vá 9 lỗi Calibration + nâng cấp prompt Few-Shot + Multi-Tier LLM (sokinl-ai)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=lead
approved_at=2026-10-29T10:30:00+07:00
subagents=no
write_scope=sokinl-ai/app/tools/spoken-vietnamese.mjs
write_scope=sokinl-ai/app/tools/preflight-sync-gate.mjs
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/router.mjs
write_scope=sokinl-ai/app/tools/test-pipeline-upgrade.mjs
qc=cd sokinl-ai && npm test
qc=node sokinl-ai/calibration/2026-10-29/verify-fixes.mjs
-->

## Mục tiêu
Vá dứt điểm 9 lỗi trong `sokinl-ai/calibration/2026-10-29/CALIBRATION-REPORT.md` và oracle `sokinl-ai/calibration/2026-10-29/verify-fixes.mjs` phải PASS 100% + `npm test` PASS.

## Input (đọc trước, không sửa)
- `CALIBRATION-REPORT.md` (mục 4 — bảng lỗi).
- `sokinl-ai/calibration/2026-10-29/verify-fixes.mjs` — ORACLE: đọc kỹ, đây là hợp đồng API/hành vi. KHÔNG sửa file này.
- `sokinl-ai/app/kits.mjs` (voiceDefault, style), `test5-option-compare-9x16/data/storyboard.example.vi.json` (scene types kit).

## Việc phải làm
1. `spoken-vietnamese.mjs`
   - Xử lý số thập phân + đơn vị TRƯỚC regex đơn vị đơn lẻ: `0.02mm` → đúng `"không phẩy không hai mi-li-mét"` (không dính `không2mm`, không sót chữ số). Số thập phân phải khớp trọn cụm và bắt buộc biên `(?![\p{L}\p{N}])`.
   - UNIT_MAP đọc được: `W`→"oát", `mm/s`→"mi-li-mét trên giây", `mm`→"mi-li-mét", `cm`→"xen-ti-mét", `m`→"mét"; giữ map cũ (mg,g,kg,ml,l,lít). Alternation xếp dài trước (`mm\/s|mm|cm|m|mg|g|kg|ml|l|lít|W`).
   - Giữ nguyên hành vi cũ: phone, %, giá/đơn vị, `350k`, `300.000đ`, `1.5kg`, `15,7mg`, số lớn.
2. `preflight-sync-gate.mjs`
   - Export `extractMandatorySpecs(prompt)` → mảng `{raw, value, unit, kind:"price"|"measure"}` (dedupe). Bắt: giá (`350k`, `280k`, `300.000đ`, `nghìn/ngàn/đồng`) + thông số đo (`65W`, `300mm/s`, `0.02mm`, `1kg`, `10cm`, `m`, `%`). KHÔNG bắt số đếm trơn ("3 cổng").
   - `validateEditorialSchema(payload, opts = {})`: khi có `opts.mandatorySpecs`/`opts.prompt` → so khớp voiceover các cảnh theo GIÁ TRỊ số + loại đơn vị; thiếu >25% số spec → lỗi có chữ "thông số"; phát hiện số bịa ngoài prompt (vd "230 độ C", "gấp ba lần") → lỗi có chữ "bịa". Không truyền opts thì giữ nguyên hành vi cũ (test cũ vẫn pass).
   - `checkWordRate`: nới +2 từ (tối đa 14) khi câu chứa thông số kỹ thuật/giá (helper `hasSpecTokens`), áp cho cả violation và autoShorten.
   - `syncAudioDurations`: `requiredDuration = ceil(tổng sceneDuration sau sync + outroPadding 2.5)`; gán `tc.duration = requiredDuration` CẢ HAI CHIỀU (co được), `updatedTimeline` = có thay đổi. Giữ nguyên storyboard/anchors/return shape.
3. `simple-draft.mjs`
   - `defaultDraftVoice(kit)` export, lấy `KITS[kit].voiceDefault` (fallback tech/Hải Đăng, còn lại Ngọc Huyền). draftProject dùng nó thay hardcode.
   - `optionCompareStoryboard(ids, voLines, ostLines, title, intent)` export: scene types đúng kit `stack → option… → pick` (không hook/label/tips của farm); field tối thiểu `id,type,voiceover,on_screen_text`, bám mẫu `storyboard.example.vi.json`.
   - `draftProject`: sceneCount = kẹp 4–5 cảnh (mạch nhân quả); `const specs = extractMandatorySpecs(prompt)`; truyền `mandatoryTokens` vào `buildDraftUserPrompt`; validator nhận `{prompt, mandatorySpecs}`; retry feedback nêu spec thiếu; storyboard: tech→tech, option-compare→optionCompareStoryboard, còn lại farm.
   - `cleanSpokenLine`: bỏ từ đệm trước (rất, vô cùng, thực sự, khá, hơi, đang, sẽ, nhé, đấy, ạ, thì, mà…); nếu vẫn >12: câu CÓ spec cho phép ≤14; câu không spec cắt ở ranh giới mệnh đề (dấu phẩy) hoặc 12 từ, không cụt đuôi, không treo từ nối.
   - System prompt: cấm văn dịch máy/trừu tượng với ví dụ cấm ("tối ưu hóa", "lực căng ổn định", "trải nghiệm tuyệt vời", "giải pháp toàn diện"); cấu trúc 4–5 cảnh nhân quả (Hook nỗi đau/túi tiền → nguyên nhân/khác biệt + thông số → bằng chứng/giá trị quy đổi → kết luận/CTA); quy tắc `mandatory_specs` (đủ ≥75% giá + thông số, cấm bịa số); nhúng 2 few-shot example 10/10 (1 so sánh quảng cáo, 1 giải thích kỹ thuật) văn nói tiếng Việt tự nhiên.
   - `buildDraftUserPrompt`: nhận `mandatoryTokens` (optional), in `mandatory_tokens: [...]` + luật dùng ≥75%.
   - Multi-tier LLM: hằng `CLOUD_LLM_PROVIDER`/`CLOUD_LLM_API_KEY`/`CLOUD_LLM_MODEL` (+ `CLOUD_LLM_BASE_URL` optional); `callCloudLlm(system,user,{timeoutMs})` không throw (trả null khi thiếu key/lỗi), chuẩn OpenAI-compatible (openai/openrouter/openai-compatible), Anthropic (`/v1/messages`, x-api-key, anthropic-version), Google Gemini (`generativelanguage.googleapis.com/v1beta/models/<model>:generateContent`). Thứ tự draft: cloud → agy → ollama → fallback-regex; engine label `cloud-llm` / `agy-llm` / `ollama-llm` / `fallback-regex`.
4. `router.mjs`: nhận `giá <số>k` / `<số>k một` là tín hiệu sales (+3 điểm, để P1 "so sánh" 4 điểm vẫn thắng — oracle kiểm); khi intent sales + `hasFiles:false`, `reason` phải nêu lý do khóa ảnh (chứa "không tải lên ảnh" hoặc text `prefilter.rejected.farm`).
5. `test-pipeline-upgrade.mjs`: thêm case cho `0.02mm`, `65W`, `300mm/s`, `mm/cm/m`, sync co ngắn timeline, mandatory_specs (giữ đủ/thiếu/bịa), router P2→sales+comic, `defaultDraftVoice`, `optionCompareStoryboard`. Giữ 16 test cũ PASS.

## Acceptance
- [ ] `cd sokinl-ai && npm test` PASS toàn bộ (16 test cũ + case mới).
- [ ] `node sokinl-ai/calibration/2026-10-29/verify-fixes.mjs` in `PASS: n/n`.
- [ ] Không sửa file ngoài `write_scope`; không sửa oracle/`calibration/**`.
- [ ] Báo cáo: file đã sửa + output 2 lệnh qc + ghi chú thiết kế multi-tier.

## Ràng buộc
- Node ESM thuần, không thêm dependency. Code phải chạy được khi KHÔNG có cloud key (mặc định ollama như hiện tại).
- Giữ export cũ (không phá API). Comment tiếng Việt/Anh ngắn gọn, không lan man.
