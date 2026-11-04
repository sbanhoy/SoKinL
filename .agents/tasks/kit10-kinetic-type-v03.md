# Task: Kit #10 kinetic-type — v0.3 sửa 3 lỗi thị giác còn lại

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=anh
approved_at=2026-11-01T13:50+07:00
resource=normal
depends_on=kit10-kinetic-type-polish
subagents=no
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/template/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/proof-10s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/proof-10s.mp4 | grep -q '^1080,1920,30/1$'
qc=! grep -rn "SCENE \[" /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/template/src
qc=python3 tools/kit-gate/qc-frames.py --dir /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/qa --min-bbox 0.40 --min-std 30 --hook-min-bbox 0.50 --min-frames 5
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/qa/VISION-REVIEW.md
qc=grep -qi "self-check\|tự chấm" /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/qa/VISION-REVIEW.md
qc=grep -q 'version: 0.3.0' /Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
-->

## Bối cảnh

v0.2 đã đạt gate số (bbox ≥45 %, std 47,4) nhưng **soi ảnh bằng model vision chỉ cho 6/10** và chỉ ra 3 lỗi thật. Gate số không bắt được 3 lỗi này — vì vậy task này sửa theo **nhận xét vision**, không phải theo số.

Nguyên văn nhận xét (model `gemini-3.8-flash-high`, 3 frame hook/số liệu/outro):
1. *"Tiêu đề cam ở góc trên bị đè chữ trực tiếp lên dòng text kỹ thuật `SCENE [...]`"* — đây là **bug thật**: `template/src/fixtures/KineticBackground.tsx:124` đang render `SCENE [${sceneIndex}] // 9:16` vào **thành phẩm**.
2. *"Khung layout bị co cụm quá mức ở giữa, để lộ khoảng trống thừa lớn viền ngoài"*.
3. *"Khối đen lớn ở frame số liệu tạo cảm giác đứt gãy phong cách, thiếu đồng bộ với nền sáng của frame 1 và 3"*.

## Mục tiêu

Ra v0.3: **không còn chữ debug trong thành phẩm**, 5 cảnh dùng **cùng một nền** (cùng palette/texture/thang sáng, chỉ đổi accent), nội dung **phủ đều khung** (mỗi cảnh có ≥1 phần tử chạm ≥85 % bề rộng vùng an toàn), và ghi lại **biên bản soi ảnh** để lần sau không phải đoán.

## Việc phải làm

1. **Xoá chữ debug khỏi render**: bỏ dòng `SCENE [${sceneIndex}] // 9:16` (hoặc đưa vào cờ `DEBUG_HUD` mặc định `false`, và **không** scene nào bật). Kiểm bằng `grep -rn "SCENE \[" template/src` → phải rỗng.
2. **Đồng bộ nền 5 cảnh**: `KineticBackground` nhận `variant` nhưng **base giống hệt**: cùng màu nền, cùng texture noise, cùng grid; chỉ accent đổi theo style (`ink-editorial` / `neon-signal` / `kinetic-brutal`). Tuyệt đối không có cảnh nào nền tối đột ngột giữa loạt nền sáng (lỗi 3).
3. **Lấp khung**: hook word và số liệu phải chạm ≥85 % bề rộng vùng an toàn (88–952 px = 864 px) và chiếm ≥55 % chiều cao nội dung (368–1608 px). Quote/payoff: ≥1 dòng chạm 85 % bề rộng. Outro: logo + wordmark + domain xếp dọc, thoáng nhưng không lọt thỏm.
4. **Chống đè chữ**: mọi lớp HUD/label phải nằm **ngoài** vùng chữ chính; nếu vẫn muốn HUD thì đặt ở dải trên cùng (y 368–430) hoặc dưới cùng (y 1540–1608), không chồng lên tiêu đề.
5. **Render lại** `out/proof-10s.mp4` + ghi đè 5 ảnh `out/qa/0*.jpg` từ bản mới.
6. **Viết `out/qa/VISION-REVIEW.md`** (≤30 dòng): ai/cái gì soi (model, ngày), 3 frame nào, **điểm số**, danh sách lỗi đã sửa kèm cách sửa, phần **tự chấm (self-check)** trung thực: chỗ nào còn yếu nếu bị soi lại.
7. **Playbook** → `version: 0.3.0`, thêm 1 dòng luật: "render không được chứa chữ debug/HUD kỹ thuật; mọi label HUD phải nằm ngoài vùng chữ chính".

## Acceptance (đo được)

- [ ] `grep -rn "SCENE \[" template/src` → **rỗng**.
- [ ] `out/proof-10s.mp4` 1080×1920 @30fps, 9–12 s, không frame đen đầu/cuối.
- [ ] 5 ảnh QA render từ bản mới; gate `qc-frames.py --min-bbox 0.40 --min-std 30 --hook-min-bbox 0.50` **pass**.
- [ ] 3 style vẫn render được (ít nhất render still 1 frame mỗi style vào `out/qa/style-*.jpg`).
- [ ] `out/qa/VISION-REVIEW.md` tồn tại, có điểm + self-check.
- [ ] Signature outro đọc được; chữ không chạm mép (trên ≥360, dưới ≤1620, phải ≤900).
- [ ] `version: 0.3.0` trong playbook.
- [ ] Không sửa ngoài `write_scope`; **không** đụng `sokinl-video/SKILL.md`.
- [ ] `RESULT.md` ≤ 40 dòng.

## Ràng buộc

- Không đổi 5 cảnh, không đổi `data/script.json`, không thêm dependency, không voice.
- Không "sửa cho pass số": nếu mâu thuẫn giữa số và nhận xét vision thì **theo vision**, ghi rõ trong RESULT.
- 40 phút; QC fail 2 lần → dừng và ghi số đo + ảnh còn lỗi.

## Gợi ý kỹ thuật (worker được tự do hơn)

- HUD nếu cần giữ: chuyển sang component `HudStrip` riêng, chỉ render khi `process.env.KINETIC_DEBUG === "1"`.
- Nền chung: `KineticBackground` nhận `accent` + `density`, **không** nhận `dark/light` — độ sáng nền lấy từ theme, mọi scene trong cùng style dùng chung.
- Muốn chắc chắn "chạm 85 % bề rộng": đặt wrapper `width: 864px` và để chữ `fontSize` lớn + `textAlign: center`, kiểm bằng ảnh chứ không đoán.

## Báo cáo cần có

- Xác nhận xoá debug (grep rỗng); bảng bbox/std mới; điểm vision tự chấm; ảnh nào mạnh nhất/yếu nhất; việc tiếp theo.
