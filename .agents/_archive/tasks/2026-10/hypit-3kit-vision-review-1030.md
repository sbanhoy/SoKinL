# Task: REVIEW độc lập bằng mắt (vision) — 3 video Hypit vs 3 master kit

<!-- meta
mode=yolo
role=vision
timeout_min=25
risk=normal
approved_by=lead
approved_at=2026-10-30T17:10+07:00
resource=normal
subagents=no
write_scope=scratch/hypit-kit3/review/**
qc=test -s scratch/hypit-kit3/review/REVIEW-3KITS.md
qc=grep -qE "comic|comic-hype" scratch/hypit-kit3/review/REVIEW-3KITS.md
qc=grep -qE "big-canvas|bigcanvas" scratch/hypit-kit3/review/REVIEW-3KITS.md
qc=grep -qE "product-promo|promo" scratch/hypit-kit3/review/REVIEW-3KITS.md
-->

## Mục tiêu

Bạn là **reviewer độc lập có thị giác**. DSH chạy bằng model không đọc được ảnh, nên nhiệm vụ của bạn là **xem ảnh frame thật** và
chấm trung thực: 3 video dựng bằng Hypit có ra được "look kit" không, hay anh Long (chủ workspace) đúng khi nói Hypit không phù hợp.

**Chỉ đọc, không sửa video/không render.** Chỉ ghi trong `scratch/hypit-kit3/review/**`.

## Ảnh cần xem (đọc từng cặp, đúng thứ tự)

Với mỗi kit `comic` / `bigcanvas` / `promo` (nếu thiếu file nào thì ghi "thiếu", không bịa):

1. `scratch/hypit-kit3/<kit>/out/review-<t>s.png` — frame video Hypit (6–8 mốc).
2. `scratch/hypit-kit3/<kit>/out/compare-<t>-hypit.png` và `compare-<t>-master.png` — cặp so sánh cùng mốc với master Remotion.
3. Đọc `scratch/hypit-kit3/<kit>/REPORT.md` để biết worker khai gì (đừng tin, hãy tự nhìn).
4. Look chuẩn của kit (nếu cần so): mô tả trong `~/.claude/skills/sokinl-kit-comic-hype/SKILL.md`,
   `~/.claude/skills/sokinl-kit-big-canvas/SKILL.md`, `~/.claude/skills/sokinl-kit-product-promo/SKILL.md` (chỉ mục Look).

Dùng tool đọc ảnh (read_image). Nếu ảnh quá lớn, đọc lần lượt từng ảnh, **không bỏ qua cặp compare**.

## Việc phải làm

Với **mỗi kit**, chấm 6 tiêu chí 1–10, mỗi tiêu chí **1 dòng lý do cụ thể nhìn thấy trong ảnh** (không nói chung chung):

1. `look` — có ra đúng look kit không (comic: mực dày/halftone/in lệch bản; big-canvas: giấy ấm/nét vẽ tay/bản đồ lớn;
   promo: pastel band/ảnh sản phẩm/giá rõ).
2. `typography` — chữ Việt có dấu rõ, đúng cấp bậc, không tràn/không cắt, font có hợp look không.
3. `bố cục` — safe-area 9:16, chủ thể nằm đâu, có khoảng thở, có bị che/cắt không.
4. `độ dày hình` — so với master: hình có "dày" bằng không (thiếu texture/chi tiết/ánh sáng gì).
5. `khác biệt thật so với master` — 3 điểm giống, 3 điểm khác rõ nhất (dựa trên cặp compare).
6. `kết luận kit này` — Hypit **làm được / làm được nhưng thiếu / không làm được** + 1 câu vì sao.

Cuối cùng 1 mục **XẾP HẠNG độ phù hợp Hypit với 3 kit** (1–3) + 1 đoạn ≤5 dòng trả lời thẳng câu hỏi:
"Hypit có phù hợp với comic-hype / big-canvas / product-promo không?" — được phép nói "phù hợp một phần", phải nói rõ phần nào.

## Ràng buộc

- **Trung thực tuyệt đối**: nếu video xấu, nói xấu và chỉ ra chỗ nào; nếu ảnh không đọc được, nói không đọc được.
- Không bịa số đo (build time, bitrate... chỉ chép lại nếu tin REPORT, ghi rõ "theo worker").
- Không sửa file ngoài `scratch/hypit-kit3/review/**`. Không chạy ffmpeg/render.
- Ghi `scratch/hypit-kit3/review/REVIEW-3KITS.md` ≤ 70 dòng, mở đầu bằng bảng điểm 3 kit × 6 tiêu chí.
