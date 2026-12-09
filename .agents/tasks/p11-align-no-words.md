# Task: P11 — align-voiceover không chết cứng khi máy nghe 0 chữ mà audio có tiếng

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long ("Giao đợt 2" — sửa lỗi DSH đợt 2, 24/11/2026)
approved_at=2026-11-24T19:00+07:00
resource=light
subagents=no
write_scope=sokinl-core/pipeline/scripts/lib/no-words-policy.mjs
write_scope=sokinl-core/pipeline/scripts/align-voiceover.mjs
write_scope=.agents/runs/p11-align-no-words/**
qc=bash tools/night/checks/check-no-words-policy.sh
qc=node --check sokinl-core/pipeline/scripts/lib/no-words-policy.mjs
qc=test "$(git diff --numstat sokinl-core/pipeline/scripts/align-voiceover.mjs | awk '{print $1+$2}')" -le 20
-->

## Bối cảnh
`sokinl-core/pipeline/scripts/align-voiceover.mjs` (vòng `for (const s of script.scenes)`) đang `throw` "the aligner heard no words" khi ASR trả 0 chữ, làm hỏng cả job dựng video (lỗi P11). Nhưng `matchScene(s, [], clipEnd)` trong `lib/match-script-words.mjs` đã tự chia đều mốc giờ khi không có chữ nào (đã thử: 2 dòng trong 4s → [0,2] và [2,4], matched 0). Lệnh throw vẫn có ích khi audio thật sự im lặng/hỏng, nên chỉ được bỏ khi audio có tiếng.

## LUẬT LÀM VIỆC
- KHÔNG sửa `tools/night/checks/check-no-words-policy.sh` — chỉ chạy, đọc dòng `FAIL`.
- Code này chạy trong dây chuyền dựng video của studio: sửa tối thiểu, không đổi hành vi của ca bình thường (có chữ). Không đổi file nào khác trong `sokinl-core`.
- Không chạy dựng video, không render, không gọi TTS/ASR.

## Việc phải làm
1. Tạo `sokinl-core/pipeline/scripts/lib/no-words-policy.mjs`, export hàm thuần `noWordsAction(durationSec, silenceRanges)`:
   - `silenceRanges` là mảng `[start, end]` (giây) như `silences()` trong `lib/audio-probe.mjs` trả về.
   - Thời lượng có tiếng = `durationSec` − tổng độ dài các đoạn im (kẹp trong [0, durationSec], không âm).
   - Trả `"estimate"` khi thời lượng có tiếng ≥ max(0,5 giây, 10% × durationSec); ngược lại `"fail"`. `durationSec` ≤ 0 → `"fail"`.
   - Có JSDoc ngắn 2–3 dòng.
2. Sửa `align-voiceover.mjs`, đúng chỗ `if (!words.length) throw …`:
   - Gọi `noWordsAction(mediaSeconds(wav), silences(wav))` (import `silences` từ `./lib/audio-probe.mjs`, `noWordsAction` từ `./lib/no-words-policy.mjs`).
   - `"fail"` → vẫn `throw` với thông điệp cũ có chữ `heard no words` (thêm "audio gần như im lặng" cho rõ).
   - `"estimate"` → `console.warn` một dòng nói rõ scene nào không nghe được chữ nào nên mốc giờ được chia đều; chạy tiếp `matchScene` như thường; và ghi `result[s.id] = { matched, lines, estimated: true }` (ca bình thường giữ nguyên, không thêm khoá).
   - Diff của file này ≤ 20 dòng.
3. Chạy đủ các `qc=`. Fail thì sửa tối đa 2 vòng.

## Cấm
Chỉ ghi trong `write_scope`. Không restart studio, không render, không commit.

## Acceptance (đo được)
- [ ] `check-no-words-policy.sh` → `KẾT LUẬN: PASS 6/6`
- [ ] Diff `align-voiceover.mjs` ≤ 20 dòng, ca có chữ không đổi
- [ ] RESULT.md có mục `Lệch spec`; RESULT.md + RESULT.json ở `.agents/runs/p11-align-no-words/`
