# Task: hedge.mjs phần 3/3 — hedgeProblems

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=12
risk=normal
approved_by=anh Long ("Sửa khâu viết" — 15/11/2026)
approved_at=2026-11-15T09:30+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/hedge.mjs
write_scope=.agents/runs/h1c-hedge-prob/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=unit
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN: thuật toán cho sẵn. 5 hàm kia đã xong và đã kiểm — dùng lại, không sửa. Chỉ 1 Edit: thay thân `hedgeProblems`.

## Việc phải làm — thân `hedgeProblems(facts, units)` trong `sokinl-ai/app/tools/hedge.mjs`
```
out = []; seen = new Set()
với mỗi f trong (mảng facts hoặc []): bỏ nếu f?.text không phải chuỗi khác rỗng
  với mỗi F trong hedgedNumbers(f.text):
    nếu seen.has(F.num) → bỏ qua
    big = F.num có "." hoặc Number(F.num) >= 10
    tìm trong mỗi u của (mảng units hoặc []), mỗi S trong numbersIn(u):
      same = F.num === S.num && (F.unit && S.unit ? F.unit === S.unit : big)
      nếu !same → tiếp
      a = (vị trí cuối khớp /[.;!?]\s/ trong u.slice(0, S.start)) + 2, không có thì 0
      b = vị trí khớp đầu tiên của /[.;!?](\s|$)/ trong u từ S.end trở đi, không có thì u.length
      before = u.slice(a, S.start).trim().split(/\s+/).slice(-12).join(" ")
      after  = u.slice(S.start, b).trim().split(/\s+/).slice(0, 4).join(" ")   // token đầu là token chứa số
      sym    = u.slice(max(0, S.start - 2), S.start)
      nếu hasHedge(before) || hasHedge(after) || HEDGE_SYMBOLS có ký hiệu nằm trong sym → tiếp (đã giữ giới hạn)
      ngược lại: out.push(`giữ từ giới hạn "${F.hedge}" khi nói ${F.raw} (nguồn: "${f.text.trim().slice(0, 120)}")`);
                 seen.add(F.num); dừng tìm cho F này
    nếu out.length >= 6 → trả out
trả out
```
`hasHedge` dùng danh sách mặc định HEDGES (kịch bản được dùng cả "đến", "tới").

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, 5 hàm đã xong, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass (dòng cuối `check-hedge: PASS`). RESULT.md ≤ 3 dòng.
