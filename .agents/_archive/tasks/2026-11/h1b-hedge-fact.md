# Task: hedge.mjs phần 2/3 — hedgedNumbers, textUnits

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
write_scope=.agents/runs/h1b-hedge-fact/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=num,fact,units
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN: thuật toán cho sẵn bên dưới. `normNum`, `numbersIn`, `hasHedge` đã xong và đã kiểm — dùng lại, không sửa. Mỗi Edit thay đúng 1 hàm. KHÔNG đụng `hedgeProblems` (vẫn để `throw`).

## Việc phải làm — thay thân 2 hàm trong `sokinl-ai/app/tools/hedge.mjs`
Hàm phụ nội bộ (không export) nên có: `norm(s)` = `" " + s.normalize("NFC").toLowerCase()` thay ,.;:!?()"'“” bằng " ", gộp khoảng trắng, trim + `" "` (giống hasHedge).

**hedgedNumbers(factText)**
```
text = String(factText || ""); nums = numbersIn(text); out = []
với mỗi nums[i] = n:
  sentStart = (vị trí cuối cùng khớp /[.;!?]\s/ trong text.slice(0, n.start)) + 2, không có thì 0
  from = max(sentStart, i > 0 ? nums[i-1].end : 0)
  win = text.slice(from, n.start)
  sym = ký hiệu đầu tiên trong HEDGE_SYMBOLS có trong text.slice(max(0, n.start-2), n.start)
  hedge = sym, nếu không có thì cụm GẦN NHẤT trong FACT_HEDGES nằm trong norm(win):
          với mỗi p: idx = norm(win).lastIndexOf(" " + p + " "); nếu idx >= 0 thì điểm = idx + p.length;
          lấy p có điểm LỚN NHẤT; bằng điểm thì lấy p DÀI hơn ("lên đến" thắng "đến")
  nếu có hedge → out.push({ raw: n.raw, num: n.num, unit: n.unit, hedge })
trả out
```
Ví dụ: "Tốc độ tối đa của Wi-Fi 6 khoảng 9,6 Gbps, còn Wi-Fi 7 lên đến 46 Gbps." → numbersIn bỏ 6 và 7 (tên) → 9,6: win "Tốc độ tối đa của Wi-Fi 6 khoảng " → "khoảng"; 46: win " Gbps, còn Wi-Fi 7 lên đến " → "lên đến".

**textUnits(script, storyboard = null)**
```
out = []; add(s): nếu s là string → t = s gộp khoảng trắng + trim; t khác rỗng và chưa có trong out → push
add(script?.title)
scenes = mảng script.scenes, hoặc Object.values nếu là object, hoặc []
mỗi sc: add(sc[k]) cho k trong ["voiceover","on_screen_text","title","text","caption","headline"];
        add(l.text) cho mỗi l trong sc.lines (nếu là mảng); nếu sc.board có → walk(sc.board)
mỗi sc trong storyboard?.scenes (nếu là mảng) → walk(sc)
walk(v): mảng → walk từng phần tử; object thuần →
   s = các cặp [k, x] của Object.entries(v) mà !UNIT_SKIP.has(k) và x là string|number → String(x), nối bằng " "
   nếu /\d/.test(s) → add(s); rồi walk mọi giá trị là object/mảng
trả out
```
Ví dụ: `{label:"Tối đa", num:46, suffix:" Gbps", at:"chạm", tone:"red"}` → "Tối đa 46 Gbps".

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, 3 hàm đã xong, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass. RESULT.md ≤ 3 dòng.
