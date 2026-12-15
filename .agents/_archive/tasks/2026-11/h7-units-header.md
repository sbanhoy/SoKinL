# Task: hedge.mjs — textUnits mang tiêu đề bảng làm tiền tố cho mục bảng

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
write_scope=.agents/runs/h7-units-header/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=unit,draft,cli,cap
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN. Đúng 1 Edit: thay thân `textUnits`. Không đụng hàm khác.

## Bối cảnh (1 dòng)
Dựng thật 15/11: thanh "9,6 Gbps" nằm dưới tiêu đề "Thông lượng tối đa" bị báo thiếu "tối đa" vì mục bảng bị soát tách khỏi tiêu đề. Claude đã thêm đặc tả "TIÊU ĐỀ BẢNG" vào comment của `textUnits` và thêm khoá `header`, `audioDuration`… vào `UNIT_SKIP`.

## Việc phải làm — thân `textUnits(script, storyboard = null)`
Giữ nguyên hành vi cũ, đổi `walk(v)` thành `walk(v, ctx = "")`:
```
headerText(v) = typeof v?.header === "string" ? v.header : (typeof v?.header?.text === "string" ? v.header.text : "")
walk(v, ctx):
  mảng → walk từng phần tử với ctx
  object thuần:
    h = headerText(v).replace(/\s+/g, " ").trim()
    nếu h → add(h); ctx = h
    s = các giá trị string|number trực tiếp có khoá !UNIT_SKIP.has(k), nối " "   (UNIT_SKIP đã có "header")
    nếu /\d/.test(s) → add(ctx ? `${ctx} · ${s}` : s)
    với mỗi [k, x] mà x là object/mảng và k !== "header" → walk(x, ctx)
script scenes: … như cũ …; nếu sc.board → walk(sc.board, typeof sc.on_screen_text === "string" ? sc.on_screen_text.replace(/\s+/g, " ").trim() : "")
storyboard scenes: walk(sc, "")
```
(`add` vẫn gộp khoảng trắng, trim, bỏ trùng như cũ.)

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, các hàm khác, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass. RESULT.md ≤ 3 dòng.
