# Task: Đóng gói THƯ VIỆN COMPONENT HYPIT cho kit (nâng cấp kit — giai đoạn 1)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=80
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=allow
approved_at=2026-10-30T16:15+07:00
write_scope=scratch/hypit-lib/**
qc=test -f scratch/hypit-lib/README.md
qc=test -f scratch/hypit-lib/bin/generate.mjs
qc=test -f scratch/hypit-lib/bin/qc.mjs
qc=test -f scratch/hypit-lib/demo/output/demo.mp4
qc=ls scratch/hypit-lib/packages | wc -l | awk '{exit !($1>=10)}'
-->

## Mục tiêu

Anh Long đã chốt: **dùng Hypit để NÂNG CẤP kit** (không thay kit, không dừng). Giai đoạn 1 = biến 7 component viết tay ở `scratch/hypit-full/packages/` thành **thư viện dùng lại được** cho mọi video tech-brief/option-compare, kèm **generator** (SRT/word-timing → SVML) và **QC tự động**.

Chưa cần ra video 86s hoàn chỉnh (đó là giai đoạn 2, task sau).

## Nguồn (chỉ đọc)

- 7 component đã chạy được: `scratch/hypit-full/packages/{hook,bar-compare,qam-grid,proof-card,three-cards,big-number,karaoke}` — có `src/` + `dist/`, animation theo `t`/`progress`.
- Project Hypit chạy được: `scratch/hypit-full/` (deps, runtime, browser đã có; **copy** sang `scratch/hypit-lib/demo/`).
- Brand: `sokinl-brand/brand.default.json` (primary `#52d6a4`, secondary `#264a40`, accent `#ffc21a`).
- Bố cục kit tech-brief (10 cảnh để biết cần component gì): `tech-brief-wifi7-9x16/shotlist.md`.
- Mẫu component chuẩn của Hypit: `scratch/hypit-src/examples/semantic-composition/packages/chat-scene/`.
- Bẫy đã biết: **không dùng `typo:Stroke`/`typo:Shadow`** (phủ đen kín chữ) — vẽ chữ bằng HTML/CSS trong component.

## Việc phải làm

1. **Tạo `scratch/hypit-lib/`** (copy `scratch/hypit-full/` làm `demo/`, bỏ `.hypit/`, `output/`, author cũ).
2. **Chuẩn hoá 7 component** vào `packages/`:
   - Props rõ ràng, có default; **mọi màu/font đọc từ `tokens.json`** (sinh từ `sokinl-brand/brand.default.json`), không hard-code.
   - Mỗi component: `README.md` 10–20 dòng (props, timing, ví dụ SVML) + `src/` + build ra `dist/`.
   - API thống nhất: nhận `t` (giây trong cảnh), `duration`, `progress` (0→1) và props nội dung.
3. **Viết thêm 5 component còn thiếu cho tech-brief** (theo shotlist): `tree-branches` (cây nhánh 1 gốc 3 nhánh), `compare-table` (2 cột 3 dòng, cột đang nói sáng), `verdict-stat` (chữ "Không" lớn + verdict), `flow-steps` (4 bước), `outro-cta` (câu hỏi + chip CTA). Đơn giản nhưng **nhìn ra nội dung**, không placeholder.
4. **`bin/generate.mjs`** — generator chính:
   - Input: `--srt <file>` (hoặc `--words <words.json>` nếu có word timing), `--plan <plan.json>` (mỗi cảnh: từ giây nào đến giây nào, dùng component nào, prop gì), `--brand <brand.json>`, `--audio <file>`, `--out <author.svml>`.
   - Output: `author.svml` + `author.svrun` + `style.svs` — **chạy là build được ngay**, không sửa tay.
   - Karaoke: nếu có `words.json` (word-level, từ TTS) → dùng thật; nếu chỉ có SRT → chia theo tỉ lệ ký tự **và in cảnh báo ra stderr** (không được im lặng).
5. **`bin/qc.mjs`** — QC tự động, exit code 1 nếu fail:
   - LUFS (ebur128) đạt −14 ± 1, TP ≤ −1.5
   - không có black frame > 0.3s
   - caption: mỗi cue SRT phải có mực chữ trong dải đáy (đo pixel, không dùng marker)
   - brand: có pixel màu primary trong ≥80% frame kiểm tra; không có màu lạ ngoài palette (cảnh báo, không fail)
   - in bảng kết quả + ghi `qc.json`.
6. **Demo end-to-end**: dùng `generate.mjs` dựng **1 video 15–20s** (audio: cắt 15s đầu `tech-brief-wifi7-9x16/assets/audio/mix.m4a`; caption: 6–8 cue SRT thật của kit) → `demo/output/demo.mp4` + chạy `qc.mjs` → pass.
7. **`README.md`** ≤ 60 dòng: cài, cấu trúc, cách thêm component mới, cách generate 1 video mới trong 3 lệnh, giới hạn hiện tại.

## Acceptance

- [ ] `packages/` có **≥12 component** (7 cũ + 5 mới), mỗi cái có `src` + `dist` + `README.md`.
- [ ] `bin/generate.mjs` chạy từ SRT + plan → SVML build được (chứng minh bằng demo).
- [ ] `bin/qc.mjs` chạy trên demo → PASS, in bảng số đo.
- [ ] `demo/output/demo.mp4`: 1080×1920, 15–20s, có tiếng, brand SoKinL, caption hiện rõ.
- [ ] README đủ để người khác (agent khác) làm video mới mà không cần hỏi.
- [ ] Tất cả `qc=` pass. Không ghi ngoài `scratch/hypit-lib/**`.
- [ ] JSON đúng schema.

## Ràng buộc

- **0đ**: browser local + ffmpeg. Không WhisperX, không API key, không generation.
- Không sửa `scratch/hypit-full/**` (chỉ copy), `tech-brief-wifi7-9x16/**`, `sokinl-brand/**`, `releases/**`.
- Không `npx skills add -g`, không brew/sudo; browser đã có ở `~/.cache/hypit`.
- Timeout 80 phút. Nếu 5 component mới quá lâu: làm 3 cái quan trọng nhất (`tree-branches`, `compare-table`, `flow-steps`), ghi rõ phần còn lại — **không bỏ dở generator/qc/demo**.
- Ưu tiên: generator + qc + demo chạy được > component đẹp.

## Báo cáo cần có

Tóm tắt · danh sách component (tên + props) · lệnh generate/qc mẫu · số đo QC của demo · phần chưa làm · việc tiếp theo (giai đoạn 2: video 86s).
