# Task: Kit #10 kinetic-type — vòng polish thị giác (v0.1 → v0.2)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=anh
approved_at=2026-11-01T13:35+07:00
resource=normal
depends_on=kit10-kinetic-type
subagents=no
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/template/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/references/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/proof-10s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/proof-10s.mp4 | grep -q '^1080,1920,30/1$'
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/qa/*.jpg 2>/dev/null | wc -l | tr -d ' ')" -ge 5
qc=python3 tools/kit-gate/qc-frames.py --dir /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/qa --min-bbox 0.45 --min-std 28 --hook-min-bbox 0.55 --min-frames 5
qc=grep -q 'version: 0.2.0' /Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/references/cards/*.md | wc -l | tr -d ' ')" -ge 8
-->

## Bối cảnh (đọc trước, đừng bỏ)

v0.1 đã render được: `proof-10s.mp4` 1080×1920 @30fps, 10,05 s, 0 frame đen, 5 ảnh QA, signature outro đọc tốt, tiếng Việt đúng dấu 100%. **Nhưng soi ảnh (model vision) và đo bằng script cho cùng một kết luận: đây là slide tĩnh, không phải kinetic typography.**

Đo thật trên 5 ảnh QA v0.1 (bbox = vùng có nội dung so với khung; std = độ giàu tương phản):

| Ảnh | bbox cao | std |
|---|---|---|
| 01-hook | **12,5 %** | 24,0 |
| 02-quote | 21,0 % | 22,2 |
| 03-number | 29,8 % | 17,3 |
| 04-payoff | 20,4 % | 24,9 |
| 05-outro | 22,5 % | 21,9 |

Người xem điện thoại chỉ thấy một cụm chữ nhỏ giữa khung trống 75–80 %.

## Mục tiêu

Đưa bản render lên ngưỡng **chữ chiếm khung có chủ đích**: mỗi cảnh nội dung phủ **≥45% chiều cao khung** (hook ≥55%), độ giàu tương phản trung bình **std ≥28**, vẫn giữ safe box TikTok (top 360 / bottom 300 / right 180) và không cắt chữ. **Không đổi kết cấu 5 cảnh, không đổi data contract, không thêm voice.**

## Việc phải làm

1. **Thang chữ mới cho 9:16** (đặt trong `template/src/theme.ts`, không hardcode rải rác): hook word ≥ 240 px, số liệu ≥ 300 px, quote body ≥ 76 px, label ≥ 40 px, signature ≥ 56 px. Áp cho cả 3 style (`ink-editorial`, `neon-signal`, `kinetic-brutal`).
2. **Lấp khung có chủ đích, không phóng to mù quáng**: mỗi cảnh phải có 2 lớp — lớp chữ chính + lớp nền có cấu trúc (grid mảnh, noise hạt nhẹ, đường path SVG, khối màu lớn lệch trục). Vẫn phải giữ khoảng thở: không chữ nào chạm mép, không chồng lên signature.
3. **Sửa đúng 3 lỗi vision chỉ ra**:
   - hook và số liệu quá nhỏ → tăng 2–3× như trên.
   - frame 2 (number) hộp thẻ xám nhạt chìm vào nền → bỏ hộp nhạt, dùng tương phản cao (chữ sáng trên nền tối, hoặc thẻ viền nét dứt khoát).
   - thiếu phân cấp: mỗi cảnh chỉ 1 điểm nhấn lớn nhất, phần còn lại nhỏ hơn rõ rệt (tỷ lệ ≥2,5×).
4. **Nhịp**: giữ đúng luật shotcraft R1/R3 — mỗi cảnh có ít nhất 1 nhịp "vào" và 1 hold ≥0,5 s; không phần tử nào chạy đều đều.
5. **Render lại** `out/proof-10s.mp4` (cùng 10 s) + ghi đè 5 ảnh `out/qa/01..05.jpg` từ chính bản mới (không dùng ảnh cũ).
6. **Nâng playbook** `sokinl-kit-kinetic-type/SKILL.md`: `version: 0.2.0`, thêm mục ngắn "Ngưỡng thị giác" ghi 3 con số gate (bbox 45%, hook 55%, std 28) để lần sau ai dựng cũng biết chuẩn.
7. Ghi 3 dòng vào `references/cards/<card>.md` liên quan nếu đổi thông số (vd card word-relay đổi 30–35f → số mới).

## Acceptance (đo được)

- [ ] `out/proof-10s.mp4` vẫn 1080×1920 @30fps, 9–12 s, không frame đen đầu/cuối.
- [ ] 5 ảnh `out/qa/*.jpg` render từ bản mới; **mỗi ảnh bbox ≥45%** chiều cao, riêng `01-hook` ≥55%.
- [ ] **std trung bình ≥28** trên 5 ảnh.
- [ ] Signature SoKinL AI ở outro vẫn đọc được, không bị chữ khác đè.
- [ ] Không chữ nào vượt safe box: mép trên ≥360 px, mép dưới ≤1620 px, phải ≤900 px (đo bằng mắt trên ảnh QA + ghi lại toạ độ trong RESULT).
- [ ] `version: 0.2.0` trong playbook + mục "Ngưỡng thị giác".
- [ ] `data/script.json` giữ nguyên schema (không phá hợp đồng dữ liệu).
- [ ] Không sửa ngoài `write_scope`; **không** đụng `sokinl-video/SKILL.md`.
- [ ] `RESULT.md` ≤ 40 dòng: bảng bbox/std trước–sau (5 dòng), ảnh hưởng tới 3 style, rủi ro.

## Ràng buộc

- Music-only, không voice, không đổi độ dài đáng kể (10 ± 2 s).
- Không thêm dependency mới ngoài những gì `template/` đang có (đã có `node_modules`).
- Không xoá card đã vendor; chỉ được thêm/sửa.
- 45 phút; QC fail 2 lần → dừng, ghi rõ ảnh nào không đạt và số đo.

## Gợi ý kỹ thuật (worker được tự do hơn)

- Đo trước khi render: dựng 1 script `scripts/check-layout.py` (đọc ảnh QA, in bảng bbox/std) để tự lặp nhanh, đừng mò bằng mắt.
- `transform: scale()` cả cụm chữ là cách nhanh nhưng dễ vỡ font metrics; ưu tiên đổi `fontSize` + `letterSpacing` + `lineHeight` rồi re-layout.
- Lớp nền gợi ý: SVG grid 24 px opacity 0.06, noise `feTurbulence` opacity 0.05, 1 khối màu accent lệch 30% khung.
- Hook nên 1 từ tiếng Việt viết hoa, có thể xuống 2 dòng nếu từ dài — vẫn phải ≥55% bbox chiều cao.

## Báo cáo cần có

- Bảng trước/sau (bbox + std từng ảnh); 3 style có bị lệch nhau không; ảnh nào khó nhất; nếu không đạt ngưỡng thì số đo cụ thể.
