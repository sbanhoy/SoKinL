# Task: lg-thu2 v2 (lần 2): B-roll VẼ BẰNG REMOTION + đồ hoạ gu-kit, bảng cảnh Team đã chốt sẵn (footage Kin, nhánh `minimal-long-ghep`)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=120
risk=R1
approved_by=anh-long-0412
resource=heavy
depends_on=lg-thu2
subagents=no
constitution=
approved_at=2026-12-04T18:10+07:00
map_note=map/cong-cu/dsh-talking-head.md
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-01-minimal-long-ghep/thu2/**
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; test -s "$T/work/motion-plan.v2.md" && grep -qiE "disney|anticipation|follow.through|overshoot" "$T/work/motion-plan.v2.md" && test -s "$T/work/RESULT_thu2.v2.md" && test -s "$T/qc/luoi_1s.v2.jpg" && test -s "$T/qc/luoi_cat.v2.jpg" && test -s "$T/qc/luoi_broll.v2.jpg" && test -s "$T/output/kin_longghep.v2-gukit.mp4" && test -s "$T/output/kin_longghep.v1-catthang.mp4" && test -s "$T/remotion/src/thu2lg_v2/broll/LichTick.tsx" && test -s "$T/remotion/src/thu2lg_v2/broll/QuetThe.tsx" && test -s "$T/remotion/src/thu2lg_v2/broll/CatThe.tsx"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" ti-le --planning "$T/work/planning_document.md"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" cat --plan "$T/work/p3/plan.json" --transcript "$T/work/transcript_ms.json" --planning "$T/work/planning_document.md" --cong
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" ti-le --planning "$T/work/planning_document.md" | python3 -I -c "import sys,re; l=[x for x in sys.stdin if x.startswith('CHUOI_A')][0]; v=[float(a) for a in re.findall(r'[\d.]+', l.split(':')[1].split('|')[0])]; print('CHUOI_A max', max(v)); sys.exit(0 if max(v)<=14.5 else 1)"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" chu-day --manifest "$T/work/scene_manifest.json"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; grep -cE "from ['\"].*gu/(FSNumber|FSObject|FSNodes|FSTwo|Footage|SpeechBlock|CtaCard|Overlays)['\"]" -r "$T/remotion/src/thu2lg_v2" | awk -F: '{s+=$2} END {print "import gu-kit:", s; exit (s>=4?0:1)}'
-->

**Anh Long 04/12, nguyên văn:** "Màu sắc ổn, âm thanh ổn, B - roll cẩu thả chưa đạt, remotion có nhiều template đẹp nhưng chưa biết tận dụng. Yêu cầu ra lại v2" · "Hoặc vẽ trên remotion cũng ok mà em".

**Lần trước (`lg-thu2b`) hết giờ 45 phút vì DSH tự xếp lại bảng cảnh.** Lần này bảng cảnh đã CHỐT bên dưới: KHÔNG xếp lại, KHÔNG thêm/bớt cảnh ngoài bảng. Bắt đầu dựng ngay. Không có clip ngoài, không tải mạng, không dùng 3 clip Pexels.

## Giữ nguyên từ v1 (anh khen)
Màu, look, tiếng mux, cắt thẳng hai chiều, mọi dòng A-roll không nêu dưới đây. `output/kin_longghep.v1-catthang.mp4` giữ nguyên; bản mới `output/kin_longghep.v2-gukit.mp4`.

## Bảng cảnh chốt (dòng theo `work/planning_document.md` v1; lưu bản cũ `planning_document.v1.md` trước khi sửa)
| Dòng | Giây v1 | Loại mới | Dựng |
|---|---|---|---|
| 03 | 5,93-7,93 | FS-T B-roll | `broll/LichTick.tsx`: lịch 12 ô tháng, dấu ✓ vàng bật lần lượt từng ô (stagger 4-6 khung, spring) |
| 06 | 12,53-18,07 | FS-T | `FSObject` (gu-kit) với thẻ sao kê dựng bằng mã, số 30.000.000đ → 1.500.000đ đếm lên; nhãn "minh hoạ" |
| 12 | 26,40-27,87 | FS-T B-roll | `broll/QuetThe.tsx`: thẻ tín dụng trượt vào máy POS, 3 vòng sóng chạm lan ra, đèn máy xanh |
| 15 | 32,87-35,93 | FS-T | `FSNumber` value "20–30 %" label "một năm" |
| 21 | 46,47-51,60 | FS-T | `FSChart kind='bars'`: nợ gốc 30 triệu vs tiền lãi hơn 20 triệu, cột mọc lần lượt; dòng chú thích giữ như v1 |
| 29 | 65,73-68,47 | FS-T B-roll | `broll/CatThe.tsx`: kéo khép cắt đôi thẻ, hai nửa rơi xoay nhẹ |
| còn lại | | như v1 | |

- Mọi cảnh FS-T: đồ hoạ ở vùng trên (y < 1395), thẻ người nói 900×500 ở đáy như v1. Dòng 03/12/29 ghi ô Bố cục có `thẻ người nói`, mã FS3.
- Mốc cắt: dời mỗi ranh giới tới khe lời thật ≥ 120 ms gần nhất (lệnh `cat --cong` phải PASS), dời cả chữ/đồ hoạ theo. Dòng 29 tách chuỗi A-roll 21,47 s → mọi chuỗi ≤ 14,5 s.

## Skill vẽ chuyển động BẮT BUỘC đọc trước khi code (anh nhắc 04/12: "em có cả mớ skill vẽ đẹp")
`~/.claude/skills/motion-design/`: `SKILL.md` (checklist 8 bước), `director/disney-principles.md`, `director/choreography.md`, `patterns/entrance-exit.md`, `patterns/multi-element.md`, `reference/timing-easing-tables.md`, `reference/quality-checklist.md`.
- Trước khi code, viết `work/motion-plan.v2.md` (≤ 40 dòng): cảm xúc đích, tính cách chuyển động (gợi ý: Premium/điềm tĩnh, hợp màu kem), và cho TỪNG cảnh trong 6 cảnh: vào/ra, easing (tên + tham số spring), thời lượng, stagger, nguyên lý Disney dùng (anticipation, follow-through, overshoot, squash & stretch, arcs...), điểm nhìn chính.
- Xong mỗi cảnh: tự soát theo `reference/quality-checklist.md`, ghi kết quả từng mục vào cuối `motion-plan.v2.md`.

## Cách vẽ B-roll (đẹp, không cẩu thả)
- SVG/div trong Remotion, chuyển động bằng `spring()` + `interpolate()` theo `useCurrentFrame()`; màu, font, bóng lấy từ `gu/tokens.ts`; nền kem như v1. Vật to, chiếm ≥ 55 % bề ngang vùng trên; một vật, một hành động, nhận ra trong 1 giây.
- Có chiều sâu: bóng đổ mềm, highlight nhẹ, chuyển động có quán tính (overshoot nhỏ), không vật nào đứng im quá 0,5 s.
- Không chữ trong hình vẽ ngoài số trên lịch/thẻ; chữ theo lời dùng `SpeechBlock`, cách mép trên thẻ ≥ 32 px.
- Tham khảo cách làm: skill `remotion-video-creation`, gu-kit `gu/README.md` §2.

## Sửa thẻ người nói
Bỏ dải tối mép phải thẻ: cột 20 px sát mép phải có độ sáng TB chênh ≤ 15 % so với cột giữa thẻ (ghi số vào RESULT).

## Trình tự (để không hết giờ)
1. Đọc skill motion-design + viết `motion-plan.v2.md` (≤ 15 phút). Viết 3 file `broll/*.tsx` + lắp 3 cảnh gu-kit → `stills.mjs` 2 mốc/cảnh → ghép `qc/luoi_broll.v2.jpg`. Mốc 50 phút: phải có lưới này.
2. Sửa mốc cắt + planning, chạy lệnh qc 2-4.
3. Kiểm `bash tools/core/render-lock.sh status` trống → render → `qc/luoi_1s.v2.jpg`, `qc/luoi_cat.v2.jpg` → `work/RESULT_thu2.v2.md` ≤ 40 dòng (tỉ lệ, mốc cắt mới, số đo mép thẻ, khác v1). Không tự chấm gu.

## Dừng khi
import gu-kit không bundle được sau 2 lần sửa (thì vẽ cảnh đó bằng mã riêng, ghi lý do, không sửa gu-kit); qc FAIL sau 3 vòng (không nới ngưỡng, không sửa bộ kiểm); render-lock bận quá 30 phút; ổ < 10 GB.

## Không làm
Không ghi `skills/**`, không tải mạng, không gflow, không đụng job luồng 1/2, không commit.
