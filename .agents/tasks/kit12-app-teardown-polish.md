# Task: Kit #12 app-teardown — vòng polish thị giác (v0.1 → v0.2)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=anh
approved_at=2026-11-01T14:05+07:00
resource=normal
depends_on=kit12-app-teardown
subagents=no
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/template/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/references/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-app-teardown/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/proof-15s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/proof-15s.mp4 | grep -q '^1080,1920,30/1$'
qc=python3 tools/kit-gate/qc-frames.py --dir /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/qa --min-bbox 0.42 --min-std 26 --safe-top 300 --safe-bottom 1620 --safe-left 60 --safe-right 1020 --min-frames 5 --hook-min-bbox 0.55
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/qa/VISION-REVIEW.md
qc=grep -q 'version: 0.2.0' /Users/luongthanhvanlong/.claude/skills/sokinl-kit-app-teardown/SKILL.md
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/references/cards/*.md | wc -l | tr -d ' ')" -ge 10
-->

## Bối cảnh — đọc kỹ, đây là lý do task tồn tại

v0.1 dựng đúng khung (engine 7 mục, 3 style, 10 card, cutout-packshot, proof 15,06 s 1080×1920, QC kỹ thuật 20/20) nhưng **soi ảnh cho 4/10**. Nhận xét nguyên văn của model vision trên 2 frame:

> **4/10** … *"(1) Khoảng trống chết khổng lồ chiếm hơn 50% diện tích ở nửa dưới cả hai frame; (2) Cụm chữ trung tâm khung ngắm ở frame 1 ("850 TOPS", "Hiệu năng NPU") màu xám tối chìm hẳn vào nền đen; (3) Dải text thông số kỹ thuật sát đáy màn hình ở frame 2 nằm hoàn toàn ngoài vùng an toàn (Safe Zone), chắc chắn bị giao diện TikTok/Reels che khuất."*
> *"Frame 1 gần như vô hình khi xem lướt do tương phản cực kém và cỡ chữ quá bé."*

Đo bằng gate (chạy thật trên 6 ảnh QA v0.1):

| Ảnh | bbox cao | std | top | bottom |
|---|---|---|---|---|
| 01-hero-macro | 75,6 % | 26,4 | 240 | **1692** |
| 02-exploded-hold | 77,3 % | 19,4 | 184 | **1668** |
| 02-exploded-separation | 53,1 % | **9,9** | 184 | 1204 |
| 03-hud-specs | **31,0 %** | **6,9** | 180 | 776 |
| 04-detail-cut | 78,8 % | 21,6 | 184 | **1696** |
| 05-outro-logo | 55,8 % | 21,9 | 700 | **1772** |

→ Nội dung tràn ra ngoài safe box TikTok (y 300–1620) và 2 frame gần như phẳng (std 6,9 / 9,9).

## Mục tiêu

Ra v0.2 **nhìn được trên điện thoại trong 1 giây lướt**: chữ thông số tương phản cao có quầng sáng, khối chip có chiều sâu (không còn wireframe phẳng), mọi nội dung nằm trong safe box, và mỗi frame lấp khung có chủ đích. **Không đổi 5 cảnh, không đổi data contract, không thêm voice.**

## Việc phải làm

1. **Tương phản**: mọi text thông số dùng trắng/cyan sáng trên nền tối, thêm glow (`text-shadow` 2 lớp) và/hoặc tấm nền mờ phía sau chữ. Không còn chữ xám trên nền đen. Mục tiêu std ≥26 mỗi frame (đo bằng gate), riêng `03-hud-specs` ≥20.
2. **Safe box**: toàn bộ nội dung nằm trong **y 300–1620, x 60–1020**. Đặc biệt dải thông số đáy phải kết thúc ≤1620 (TikTok che caption/nút ở 300 px cuối). Outro: logo + wordmark + domain gom trong y 700–1500.
3. **Lấp khung**: `03-hud-specs` phải chiếm ≥42 % chiều cao (hiện 31 %) — dựng 3–4 dòng thông số lớn, có 1 số chủ đạo ≥300 px.
4. **Chiều sâu cho khối chip**: thêm lớp (đế chip, vi mạch dạng path, bóng đổ, highlight cạnh) để không đọc thành hình chữ nhật phẳng; giữ CSS 3D thuần, không three.js.
5. **Frame 1 không được "vô hình"**: hero phải có 1 điểm sáng mạnh nhất khung (chip + quầng) và tên sản phẩm đọc được ở mức ảnh thu nhỏ 405×720.
6. **Render lại** `out/proof-15s.mp4` (giữ 13–18 s) + ghi đè 6 ảnh `out/qa/*.jpg` từ bản mới.
7. **`out/qa/VISION-REVIEW.md`** (≤30 dòng): điểm tự chấm, 3 lỗi đã sửa + cách sửa, phần còn yếu nếu bị soi lại.
8. **Playbook** `sokinl-kit-app-teardown/SKILL.md` → `version: 0.2.0`, thêm mục "Ngưỡng thị giác": bbox 42 % · std 26 · safe box y300–1620/x60–1020.

## Acceptance (đo được)

- [ ] Gate mới pass: `--min-bbox 0.42 --min-std 26 --safe-top 300 --safe-bottom 1620 --safe-left 60 --safe-right 1020`.
- [ ] `03-hud-specs` ≥42 % chiều cao khung.
- [ ] Proof 1080×1920 @30fps, 13–18 s, không frame đen đầu/cuối.
- [ ] 6 ảnh QA render từ bản mới; `VISION-REVIEW.md` có điểm + self-check.
- [ ] Đọc được ở ảnh thu nhỏ 405×720 (tự xuất 3 ảnh thumb vào `out/qa/thumb-*.jpg` để chứng minh).
- [ ] `version: 0.2.0` trong playbook + mục Ngưỡng thị giác.
- [ ] Không sửa ngoài `write_scope`; **không** đụng `sokinl-video/SKILL.md`; không đụng kit product-promo.
- [ ] `RESULT.md` ≤ 40 dòng: bảng bbox/std/top/bottom trước–sau.

## Ràng buộc

- Không đổi `data/product.json`, không thêm dependency, không three.js, không voice.
- **Ưu tiên vision hơn số**: nếu số pass mà ảnh vẫn chết → tự sửa tiếp, đừng nộp.
- Àu cấm: text nằm ngoài safe box, text xám trên nền đen, khối phẳng không chi tiết.
- 45 phút; QC fail 2 lần → dừng, ghi số đo cụ thể + ảnh còn lỗi.

## Gợi ý kỹ thuật (worker được tự do hơn)

- Glow: `filter: drop-shadow(0 0 24px rgba(0,220,255,.55))` + `text-shadow` 2 lớp — rẻ, hợp `neon-teardown` và `lab-steel`.
- Chip có chiều sâu: 3 lớp (đế tối, thân gradient, highlight cạnh trên) + path chân chip 2 bên; bóng đổ `radial-gradient` dưới đáy.
- Safe box: đặt `<AbsoluteFill>` wrapper `top:300, bottom:300` rồi mọi scene render bên trong — không tự canh tay từng phần tử.
- Xuất thumb: `ffmpeg -i <qa>.jpg -vf scale=405:720 -q:v 6 out/qa/thumb-<name>.jpg`.

## Báo cáo cần có

- Bảng trước/sau; style nào còn yếu; xác nhận safe box; điểm tự chấm; việc tiếp theo.
