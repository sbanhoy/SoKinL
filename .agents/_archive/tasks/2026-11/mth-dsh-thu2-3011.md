# Task: thử skill minimal talking-head bằng DSH (vòng 2) — CHỈ ĐỌC skill, viết mã 1 cảnh vào thư mục run; Claude Pro tự dựng + kiểm
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=R0
approved_by=anh-long-3011
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-30T14:50+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=.agents/runs/mth-dsh-thu2-3011/**
qc=test -s .agents/runs/mth-dsh-thu2-3011/DshCap12.tsx
qc=grep -q PRESET_CHU_V2 .agents/runs/mth-dsh-thu2-3011/DshCap12.tsx
qc=grep -q DshCap12Compositions .agents/runs/mth-dsh-thu2-3011/DshCap12.tsx
qc=test -s .agents/runs/mth-dsh-thu2-3011/Root.patch.txt
-->

**Tuân AGENTS.md §16 + `map/luat/vung-cam.md` §2.1:** trong `skills/minimal-talking-head/**` em CHỈ ĐỌC (cat, grep, ls, sed -n). Không ghi, không chạy npm/npx/tsc/render, không claim. Mọi file em viết nằm trong `.agents/runs/mth-dsh-thu2-3011/`. Claude Pro (người được §16 cho phép) sẽ chép mã của em vào skill, dựng và chấm. Vòng 1 (`mth-dsh-thu1-3011`) em đã dừng đúng luật — vòng này không cần ghi vào thư mục cấm.

Mục đích: đo xem model rẻ đọc tài liệu skill rồi viết đúng mã một cảnh tới đâu. **Làm đúng tài liệu, không sáng tác thêm.**

## Đọc trước (chỉ đọc, theo thứ tự)
1. `skills/minimal-talking-head/SKILL.md` — mục 0, 1, 2 và "P3 — Dựng hình" bước 2–3.
2. `skills/minimal-talking-head/skill_knowledge/Rule Book - bo sung luot2.md` — mục A (luật 1–6).
3. `skills/minimal-talking-head/remotion/src/gu/presetChuV2.ts`, `remotion/src/gu/Text.tsx` (props `<GuText>`), `remotion/src/gu/SpeechBlock.tsx` (`SpeechStack`).
4. Mẫu chạy được: `remotion/src/thu/Cap6Thu.tsx`. Cách lượt 1 tô cụm nhấn vàng (`GOLD`, prop `gold`) và đặt khối chữ cảnh trung: `remotion/src/luot1/Main.tsx` (tìm `GOLD`, `stackProps`, `MID_Y`, `CHIN_PAD`, `chinOf`, cảnh `'26'`).

## Viết `.agents/runs/mth-dsh-thu2-3011/DshCap12.tsx`
File này sẽ được đặt ở `remotion/src/thu/DshCap12.tsx` → import theo đường dẫn tương đối từ đó (`'../gu/Text'`, `'../gu/presetChuV2'`, …). Xuất `DshCap12Compositions` gồm `<Composition id="DshCap12" … durationInFrames={60} fps={30} width={1080} height={1920}>`:
- **Nền:** `<OffthreadVideo src={staticFile('thu/cap12_bare.mp4')} muted />` (đã có sẵn: bản hình lượt 1 KHÔNG chữ, từ khung 1826, 61 khung).
- **Khối chữ** cảnh trung (người nói khung vừa), 2 tầng, ngắt dòng theo luật A6 (không để "a" đứng lẻ đầu dòng):
  - tầng 1 (dẫn): `dopamine is a`
  - tầng 2 (nhấn, vàng chuyển sắc như lượt 1): `critical component`
- **Mốc từ** (khung trong composition = khung lượt 1 − 1826): dopamine 8 · is 32 · a 36 · critical 38 · component 49.
- **Preset chữ v2 bắt buộc:** import `PRESET_CHU_V2`; dòng dẫn nét `leadWeight`, cỡ `leadSize`; mỗi từ (dẫn lẫn nhấn) dùng `wordBlur`, `wordBlurMs`, `wordBlurEase`, `wordFadeEase`, độ rõ `wordFadeMs`. Cụm nhấn cỡ 96–120 px, rộng ≤ 864 px. Nếu `SpeechStack` không truyền được tham số preset xuống `<GuText>` thì dựng 2 tầng bằng `<GuText>` trực tiếp (như `Cap6Thu.tsx`) — KHÔNG sửa `gu/*`.
- **Vị trí:** như cảnh trung lượt 1 (tâm khối quanh `MID_Y`, né cằm như `stackProps` của lượt 1 cho cảnh `'26'`); không đè mặt; vùng an toàn 90 px trái/phải, đáy ≤ 1680 px.
- Tự đọc lại: mọi import có thật (kiểm bằng `grep -n "export" <file>` trong skill), tên prop đúng như `Text.tsx`.

## Viết `.agents/runs/mth-dsh-thu2-3011/Root.patch.txt`
Đúng 2 dòng cần THÊM vào `remotion/src/Root.tsx`: 1 dòng import, 1 dòng `<DshCap12Compositions />` (ghi rõ đặt sau dòng nào).

## RESULT.md (≤ 40 dòng)
status · file đã ghi · cỡ chữ dẫn/nhấn đã chọn và vì sao · centerY/chinY lấy từ đâu (dòng nào của `luot1/Main.tsx`) · dùng `SpeechStack` hay `GuText` và vì sao · kết quả từng qc · **chỗ tài liệu skill khó hiểu/thiếu** (quan trọng nhất).
