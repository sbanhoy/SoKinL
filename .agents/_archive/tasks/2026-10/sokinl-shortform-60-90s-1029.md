# Task: Chuẩn short-form 60–90s + luật hook 30% cho simple-draft

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-29T12:45:00+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/tools/test-pipeline-upgrade.mjs
qc=cd sokinl-ai && npm test
qc=node sokinl-ai/calibration/2026-10-29/verify-shortform.mjs
-->

## Mục tiêu
`draftProject` hiện bỏ qua `runtime` và luôn kẹp 4–5 cảnh → mọi video chỉ ~20s. Sửa để:
khi `runtime >= 60` sinh kịch bản **60–90 giây** theo beat map chuẩn (hook mồi 30% → luận đề → 2 luận điểm → phản biện → khung quyết định → CTA), hook đạt luật "video mồi" (giữ người xem chỉ quan tâm ~30%), và fallback deterministic cũng tạo đủ số cảnh.
Chuẩn nội dung: `sokinl-ai/docs/CONTENT-STANDARD-SHORT-60-90S.md`.

## Input (đọc kỹ, KHÔNG sửa)
- `sokinl-ai/docs/CONTENT-STANDARD-SHORT-60-90S.md` — chuẩn beat/luật 30%.
- `sokinl-ai/calibration/2026-10-29/verify-shortform.mjs` — **ORACLE**: hợp đồng API/hành vi. Chạy nó, đọc lỗi, sửa code cho PASS. TUYỆT ĐỐI KHÔNG sửa oracle.
- `sokinl-ai/app/tools/simple-draft.mjs` — file chính cần sửa.
- `sokinl-ai/app/tools/preflight-sync-gate.mjs` — dùng `BANNED_HOOK_CLICHES`, `checkWordRate`, `checkTextOverflow` (đã export; không sửa file này).
- `sokinl-ai/app/tools/spoken-vietnamese.mjs` — `countWords`, `normalizeSpokenNumbers`.
- `sokinl-ai/app/tools/test-pipeline-upgrade.mjs` — 33 test cũ PHẢI pass.

## Hợp đồng API (đúng tên/chữ ký — oracle gọi trực tiếp)

Trong `simple-draft.mjs` export thêm:

1. `export const DRAFT_WPS = 2.6;` · `export const SHORTFORM_MIN_SEC = 60;` · `export const SHORTFORM_SCENE_SEC = 4.2;`
2. `export function planShortform(runtime)`:
   - `runtime < 60` → `null`.
   - Ngược lại → `{ format: "shortform", runtime, sceneCount, targetWords, wps, sceneSec, beats }`.
   - `sceneCount = Math.min(22, Math.max(14, Math.round(runtime / 4.2)))` → 60→14, 75→18, 90→21.
   - `targetWords = Math.round(runtime * 2.6)` → 60→156, 75→195, 90→234.
   - `beats` đúng 7 phần tử theo thứ tự id: `["hook","thesis","arg1","arg2","caveat","decision","cta"]`, mỗi beat `{id, label, fromSec, toSec, scenes}`; `fromSec` của hook = 0, `toSec` của cta = runtime, các mốc liên tục; trọng số thời lượng `[3,9,23,20,15,15,5]` (tổng 90 → giây = trọng số/90 × runtime).
   - Phân cảnh: hook = 1 cảnh, cta = 1 cảnh, `sceneCount-2` chia cho 5 beat giữa theo trọng số `[9,23,20,15,15]` (largest-remainder), mỗi beat ≥ 1, tổng = `sceneCount`.
3. `export function estimateDraftDuration(scenes)`:
   - `tổng countWords(normalizeSpokenNumbers(voiceover)) / 2.6`, làm tròn 1 chữ số thập phân.
   - **KHÔNG cộng thêm pause/fade** (oracle dựa đúng công thức này).
   - Scene lấy `sc.voiceover || sc.lines?.[0]?.text || ""`.
4. `export function validateHookBait(text)` → `{ ok: boolean, errors: string[] }`:
   - `""`/rỗng → ok false, error "rỗng".
   - Chứa bất kỳ `BANNED_HOOK_CLICHES` hoặc `/trong video này|video này|video dưới đây/i` → ok false.
   - `countWords(text)` (ĐẾM RAW, không bung số) > 12 → ok false.
   - Phải có ≥1 tín hiệu mồi trong danh sách sau (thiếu → ok false):
     `/\d/` · `/(sai|sai lầm|mất|tốn|chậm|hỏng|nứt|bong|đứt|phí|đừng|nhầm|kém)/i` · `/(thay vì|nhưng|không phải|so với|hay bị|hơn|kém)/i` · `/(hay|hoặc)\b[^.!?]*\?/i` · `/(bạn|anh|chị|em)\b[^.!?]*\?/i`.
   - Bắt buộc PASS 4 hook mẫu trong oracle và REJECT 6 hook xấu trong oracle.
5. `buildDraftUserPrompt({ kit, intent, sceneCount, prompt, feedback, mandatoryTokens, plan })`:
   - Khi có `plan`: thay dàn cảnh cũ bằng beat map 7 nhóm, mỗi nhóm ghi rõ số cảnh + mốc giây + mục tiêu nội dung; BẮT BUỘC chuỗi xuất hiện: `"HOOK MỒI"`, `"LUẬN ĐỀ"`, `"PHẢN BIỆN"`, `"CTA"`, `"30%"`, và dòng mở đầu vẫn chứa `"${sceneCount} cảnh"` (oracle kiểm "18"). Vẫn giữ luật mandatory_specs + feedback retry.
   - Không có `plan`: giữ nguyên hành vi cũ (33 test cũ dựa vào).
6. `getDraftSystemPrompt(kit = "farm", intent = "knowledge", opts = {})`:
   - Khi `opts.shortform === true`: chèn section `LUẬT HOOK 30% (video mồi)` chứa đúng 2 chuỗi `"video mồi"` và `"30%"` + 4 kiểu mồi + cấm mở đầu sáo rỗng + cấu trúc 60–90s. Giữ nguyên toàn bộ prompt cũ khi opts rỗng.
7. Env `DRAFT_LLM_DISABLE=1` → `draftProject` **bỏ qua hoàn toàn** cloud/agy/ollama, đi thẳng `deterministicRegexDraft` (oracle E2E dùng cờ này; không được gọi mạng/model).
8. `draftProject({ dir, kit, prompt, runtime, timeoutMs })`:
   - `const plan = runtime >= 60 ? planShortform(runtime) : null;`
   - `sceneCount = plan ? plan.sceneCount : Math.min(5, Math.max(4, userClauses.length + 2));`
   - Truyền `plan` vào `buildDraftUserPrompt`; gọi `getDraftSystemPrompt(kit, intent, { shortform: !!plan })`.
   - Hook gate: sau khi parse, lọc `hook_candidates` bằng `validateHookBait`, chọn candidate hợp lệ đầu tiên; nếu cả 3 fail và còn lượt retry → feedback `hook chưa đạt luật 30% video mồi` và retry.
   - Fallback `deterministicRegexDraft(prompt, kit, sceneCount, intent, plan)` (tham số thứ 5 optional, giữ chữ ký cũ khi không truyền):
     - Tạo **đúng `sceneCount` cảnh**, KHÔNG voiceover rỗng, mỗi cảnh ≤ 12 từ (câu có spec ≤ 14 như luật cũ), cảnh cuối là CTA.
     - Hook fallback phải PASS `validateHookBait` (sửa template hook fallback cho đủ tín hiệu mồi: "sai/đừng/nhầm", số, đối lập; giữ ≤ 12 từ).
     - Khi có `plan`: tổng từ đọc phải đạt `≥ plan.targetWords × 0.9` (thiếu thì nới/ghép cụm từ clause + câu dẫn theo beat, vẫn tự nhiên, không bịa số; thừa thì cắt) để `estimateDraftDuration` nằm trong `[runtime×0.85, runtime×1.1]`. Cách gợi ý: phân bổ `plan.targetWords` cho từng cảnh (hook 1 cảnh, thân chia theo beat, CTA 1 cảnh), mỗi cảnh 8–12 từ; clause lấy từ `extractClauses(prompt)`, thiếu thì xoay vòng clause + câu dẫn ngắn (vd "Cụ thể là…", "Điều này ảnh hưởng tới chi phí."), không chèn câu đệm vô nghĩa.
   - Storyboard vẫn dựng từ `scenes` như cũ (farm/tech/optionCompare đã hỗ trợ số cảnh bất kỳ).

## Việc phải làm
1. Sửa `sokinl-ai/app/tools/simple-draft.mjs` theo đúng 8 mục hợp đồng trên.
2. Thêm ≥ 8 test vào `sokinl-ai/app/tools/test-pipeline-upgrade.mjs` (giữ 33 test cũ PASS): planShortform 45/60/75/90, estimateDraftDuration, validateHookBait tốt/xấu, prompt shortform chứa beat, E2E `DRAFT_LLM_DISABLE=1` runtime 75 ra 14–22 cảnh/60–90s, fallback hook PASS gate.
3. Chạy `node sokinl-ai/calibration/2026-10-29/verify-shortform.mjs` tới khi `PASS: n/n`; chạy `cd sokinl-ai && npm test` PASS.
4. Không sửa oracle, `calibration/**`, docs, `preflight-sync-gate.mjs`, `router.mjs`, `kits.mjs`.

## Acceptance (đo được)
- [ ] `node sokinl-ai/calibration/2026-10-29/verify-shortform.mjs` → `PASS: n/n`, exit 0.
- [ ] `cd sokinl-ai && npm test` → PASS toàn bộ (33 cũ + ≥8 mới), exit 0.
- [ ] runtime=75 fallback: 14–22 cảnh, `estimateDraftDuration` ∈ 60–90s, mọi voiceover không rỗng, hook fallback PASS `validateHookBait`.
- [ ] runtime=30 vẫn 4–5 cảnh, < 60s (không phá hành vi cũ).
- [ ] Không ghi file ngoài `write_scope`.

## Ràng buộc
- Node ESM thuần, không thêm dependency; code chạy offline (`DRAFT_LLM_DISABLE=1` không gọi mạng).
- Không bịa số liệu/giá; giữ đúng brand/kit; prompt tiếng Việt.
- Giữ export cũ và hành vi cũ khi `runtime < 60` / `opts` rỗng.

## Báo cáo cần có
- Tóm tắt thay đổi; file đã ghi; output 2 lệnh qc; hook fallback đã dùng; rủi ro; việc tiếp theo. Trả đúng 1 JSON theo schema của cầu.

## Kết quả (2026-10-29 13:00, DSH tự làm — anh Long duyệt do 2 account Gemini hết credit)
- status: done. `node sokinl-ai/calibration/2026-10-29/verify-shortform.mjs` → PASS 19/19; `cd sokinl-ai && npm test` → 42/42 (33 cũ + 9 mới).
- File sửa: `sokinl-ai/app/tools/simple-draft.mjs`, `sokinl-ai/app/tools/test-pipeline-upgrade.mjs`. Không đụng oracle/docs/router/kits.
- CLI smoke: `--runtime 75` (kit tech) → 18 cảnh, engine fallback-regex, hook "Đừng mua Mac Mini M4 khi chưa rõ giá." (đạt luật 30%).
