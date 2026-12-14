# Task: content-review — 2 lượt song song, mỗi lượt 75 s, lượt lỗi thử lại 1 lần, thiếu kết quả thì "skip"

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Sửa luôn" — duyệt nội dung hết giờ không được cho qua, 15/11/2026)
approved_at=2026-11-15T10:45+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/content-review.mjs
write_scope=sokinl-ai/app/tools/content-review.test.mjs
write_scope=.agents/runs/r1-review-parallel/**
qc=node tools/studio-ci/checks/check-review-avail.mjs --only=module
qc=node --test sokinl-ai/app/tools/content-review.test.mjs
qc=node tools/studio-ci/checks/check-content-review.mjs
qc=node tools/studio-ci/checks/check-review-strict.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Trong `content-review.mjs` chỉ đọc từ `const TOTAL_BUDGET_MS` (đầu file) và hàm `reviewDraft` (≈ dòng 358–454); các hàm khác giữ nguyên, không cần đọc. Nghĩ ngắn.

## Bối cảnh (đo 15/11, 250 lượt)
Bình thường mỗi lượt 5–22 s, chậm nhất đạt 75 s; 11 lượt hỏng dồn lúc máy bận. Hiện: lượt 1 (48 s) rồi lượt 2 (phần còn lại của 90 s, 20–45 s) NỐI TIẾP; lượt lỗi bị bỏ; còn 1 lượt có kết quả là "pass". Anh duyệt: hết giờ không được cho qua.

## Việc phải làm
1. Hằng số: thay `TOTAL_BUDGET_MS`, `PASS1_TIMEOUT_MS`, `PASS2_MIN_MS`, `PASS2_MAX_MS` bằng `const PASS_TIMEOUT_MS = 75000;` (xoá chỗ dùng cũ).
2. Trong `reviewDraft`, tách 2 lượt hiện có thành 2 hàm cục bộ (giữ NGUYÊN phần gọi `chat`, `buildMessages`/`buildStrictMessages`, parse, normalize, cách gom blocking của từng lượt):
   - `runClaims()` → `{ verdict: "pass"|"fail"|"skip", blocking: [], claims: [], minor: [], reason: "", ms }`
   - `runStrict()` → `{ verdict, blocking: [], reason: "", ms }`
   cả hai gọi `chat({ …, timeoutMs: PASS_TIMEOUT_MS, attempts: 2 })`.
3. Điều phối:
```
let [c, s] = await Promise.all([runClaims(), runStrict()]);       // runClaims gọi trước → chat lượt 1 được gọi trước
let ct = 1, st = 1;
const again = [];
if (c.verdict === "skip") again.push(runClaims().then((r) => { c = r; ct = 2; }));
if (s.verdict === "skip") again.push(runStrict().then((r) => { s = r; st = 2; }));
await Promise.all(again);                                          // 2 lần thử lại cũng song song
passes = [{ name: "claims", verdict: c.verdict, ms: c.ms, tries: ct }, { name: "phong-dai-them-that", verdict: s.verdict, ms: s.ms, tries: st }]
blocking = gộp c.blocking rồi s.blocking (bỏ trùng, như cũ); claims = c.claims; minor = c.minor
verdict = blocking.length ? "fail" : (c.verdict === "skip" || s.verdict === "skip") ? "skip" : "pass"
nếu "skip": reason = các phần [c skip → `lượt 1: ${c.reason || "LLM lỗi"} (đã thử lại)`, s skip → `lượt 2: ${s.reason || "LLM lỗi"} (đã thử lại)`] nối "; "
```
   Nhánh "chưa có kịch bản → skip, không gọi LLM" giữ nguyên. Dữ liệu trả về giữ đủ khoá cũ (`verdict, blocking, minor, claims, passes, ms`, `reason` khi skip).
4. `content-review.test.mjs`: CHỈ sửa 2 ca mã hoá luật cũ:
   - ca có `assert.equal(calls[0].timeoutMs, 48000)` → `75000`;
   - ca "lượt 2 lỗi hạ tầng nhưng lượt 1 ổn → vẫn dùng lượt 1 (pass, không skip oan)" → đổi tên thành "lượt 2 lỗi hạ tầng (kể cả thử lại), lượt 1 ổn → skip (thiếu nửa duyệt)", kỳ vọng `verdict === "skip"`, passes `[["claims","pass"],["phong-dai-them-that","skip"]]`.
   Các ca khác giữ nguyên; nếu ca nào khác hỏng thì sửa MÃ, không sửa ca test.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa prompt duyệt, `buildMessages`, `buildStrictMessages`, `factsBlock`, bộ kiểm, `server.mjs`. Không restart, không render.

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ≤ 4 dòng.
