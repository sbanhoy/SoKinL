# Task: thử skill minimal talking-head bằng DSH — dựng 1 khối chữ cảnh kết (cặp 12 lượt 1) theo SKILL.md bản 2 + preset chữ v2
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=40
risk=R1
approved_by=anh-long-3011
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-30T14:30+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=skills/minimal-talking-head/remotion/src/thu/DshCap12.tsx
write_scope=skills/minimal-talking-head/remotion/src/Root.tsx
write_scope=skills/minimal-talking-head/remotion/out/thu/DshCap12*
write_scope=.agents/runs/mth-dsh-thu1-3011/**
qc=test -s "skills/minimal-talking-head/remotion/out/thu/DshCap12.mp4"
qc=grep -q PRESET_CHU_V2 "skills/minimal-talking-head/remotion/src/thu/DshCap12.tsx"
qc=grep -q DshCap12 "skills/minimal-talking-head/remotion/src/Root.tsx"
qc=test "$(/opt/homebrew/bin/ffprobe -v error -select_streams v -count_frames -show_entries stream=nb_read_frames -of csv=p=0 skills/minimal-talking-head/remotion/out/thu/DshCap12.mp4)" = "60"
qc=test ! -d /tmp/mth-render.lock
-->

Anh Long cho phép 30/11: Claude dùng DSH để thử skill vừa đóng gói. Mục đích: đo xem model rẻ làm theo tài liệu skill được tới đâu. **Làm đúng tài liệu, không sáng tác thêm.**

## Đọc trước (theo thứ tự, chỉ những file này)
1. `skills/minimal-talking-head/SKILL.md` — mục 0, 1, 2 và "P3 — Dựng hình" bước 2–3.
2. `skills/minimal-talking-head/skill_knowledge/Rule Book - bo sung luot2.md` — mục A (preset chữ v2, luật 1–6).
3. `skills/minimal-talking-head/remotion/src/gu/presetChuV2.ts` và `remotion/src/gu/Text.tsx` (props của `<GuText>`), `remotion/src/gu/SpeechBlock.tsx` (`SpeechStack`).
4. Mẫu đã chạy được: `remotion/src/thu/Cap6Thu.tsx` (nền clip + chữ preset v2). Cách lượt 1 tô cụm nhấn vàng (`GOLD`, prop `gold`) và đặt khối chữ cảnh trung: `remotion/src/luot1/Main.tsx` (tìm `GOLD`, `stackProps`, `MID_Y`, cảnh `'26'`).

## Việc
Tạo `remotion/src/thu/DshCap12.tsx` (đường dẫn tính từ `skills/minimal-talking-head/`), xuất `DshCap12Compositions` gồm `<Composition id="DshCap12" … durationInFrames={60} fps={30} width={1080} height={1920}>`:
- **Nền:** `<OffthreadVideo src={staticFile('thu/cap12_bare.mp4')} muted />` (Claude đã cắt sẵn, 2,0 s, bản hình lượt 1 KHÔNG chữ từ khung 1826).
- **Khối chữ** cảnh trung (người nói khung vừa), 2 tầng, ngắt dòng theo luật A6 (không để chữ "a" đứng lẻ đầu dòng):
  - tầng 1 (dẫn): `dopamine is a`
  - tầng 2 (nhấn, vàng chuyển sắc như lượt 1): `critical component`
- **Mốc từ** (khung TRONG composition này = khung lượt 1 − 1826): dopamine 8 · is 32 · a 36 · critical 38 · component 49.
- **Preset chữ v2 bắt buộc:** import `PRESET_CHU_V2` từ `../gu/presetChuV2`; dòng dẫn nét `leadWeight`, cỡ `leadSize` (cảnh trung); mỗi từ (cả dẫn lẫn nhấn) dùng `wordBlur`, `wordBlurMs`, `wordBlurEase`, `wordFadeEase`, độ rõ `wordFadeMs` của preset. Cụm nhấn: cỡ trong 96–120 px, rộng ≤ 864 px.
- **Vị trí:** như cảnh trung lượt 1 (tâm khối quanh `MID_Y` của `luot1/Main.tsx`, né cằm); chữ không đè mặt, trong vùng an toàn (90 px trái/phải, đáy ≤ 1680 px).
- **Root.tsx:** chỉ THÊM 1 dòng import `DshCap12Compositions` và 1 dòng `<DshCap12Compositions />` (đặt cạnh `<Cap6ThuCompositions />`). Không sửa dòng khác.
- Không sửa bất kỳ file nào khác (đặc biệt `gu/*`, `thu/Cap6Thu.tsx`, `luot1/*`, `luot2/*`).

## Render (một render mỗi lúc)
Thư mục `skills/minimal-talking-head` đang được Claude claim (phiên `pc-mth-pack-3011`) cho chính việc này: KHÔNG claim/release; nếu cần xem thì `DSH_SESSION_ID=pc-mth-pack-3011 bash tools/scope-claim.sh status`.
```
mkdir /tmp/mth-render.lock || { echo "khoa dang giu -> dung, ghi blocked"; exit; }
cd "skills/minimal-talking-head/remotion" && perl -e 'alarm 600; exec @ARGV' npx remotion render src/index.ts DshCap12 out/thu/DshCap12.mp4 --codec=h264 --crf=16 < /dev/null > out/thu/DshCap12.log 2>&1; rmdir /tmp/mth-render.lock
```
Lỗi biên dịch → đọc `out/thu/DshCap12.log`, sửa `DshCap12.tsx`, render lại (tối đa 2 vòng). Luôn `rmdir /tmp/mth-render.lock` sau mỗi lần render, kể cả khi lỗi.

## Tự soi (DSH xem được ảnh)
Trích 4 khung bằng ffmpeg: `ffmpeg -v error -y -i out/thu/DshCap12.mp4 -vf "select='eq(n\,10)+eq(n\,36)+eq(n\,52)+eq(n\,58)'" -vsync 0 out/thu/DshCap12_k%d.png`. Mở 4 ảnh bằng đường dẫn tuyệt đối, ghi vào RESULT: chữ có đè mặt/cằm không, "a" có đứng lẻ không, cụm nhấn có vàng chuyển sắc không, từ "component" ở khung 52 có còn nhoè không (phải còn nhoè: mới hiện 3 khung).

## RESULT.md (≤ 40 dòng)
status · file đã ghi · cỡ chữ dẫn/nhấn đã chọn và vì sao · centerY/chinY đã dùng lấy từ đâu · kết quả từng qc · nhận xét 4 khung · chỗ tài liệu skill khó hiểu/thiếu (quan trọng nhất cho lần đóng gói sau).
