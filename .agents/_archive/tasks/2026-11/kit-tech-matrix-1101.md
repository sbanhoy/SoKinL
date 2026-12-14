# Task: Bảng kỹ thuật từng kit (dựng · content · sub · quay)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T22:35+07:00
write_scope=sokinl-ai/docs/KIT-TECH-MATRIX.md
qc=test -f sokinl-ai/docs/KIT-TECH-MATRIX.md
qc=grep -c '^### ' sokinl-ai/docs/KIT-TECH-MATRIX.md | awk '$1>=15{exit 0}{exit 1}'
qc=! grep -qi 'TODO\|TBD\|cần điền\|<điền' sokinl-ai/docs/KIT-TECH-MATRIX.md
-->

## Mục tiêu
Viết **một** tài liệu `sokinl-ai/docs/KIT-TECH-MATRIX.md`: với TỪNG kit, nói rõ **kỹ thuật thật** đang dùng trên 4 trục:
(1) kỹ thuật dựng video, (2) kỹ thuật viết content, (3) cách làm phụ đề, (4) cách quay/chụp đầu vào.
Mục đích: anh Long đọc 1 trang là biết kit nào dựng bằng gì, script theo khuôn nào, sub sinh ra sao, và kit nào cần tự quay thì quay thế nào.

## Input (đọc tại chỗ, KHÔNG sửa)
- Playbook: `~/.claude/skills/sokinl-kit-{farm-market,tech-brief,comic-hype,option-compare,explainer,product-promo,big-canvas,kinetic-type,saas-demo,app-teardown,life-problem}/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-<id>-9x16/` (đọc `SKILL.md`, `scripts/`, `template/` khi cần), `~/.claude/skills/agentvid-motion-profile-intro-16x9/`
- Kit ngoài `kits.mjs`: `video-kit-vn/packet-kit.md` (+ `kit.json`), `kit-life-problem-9x16/`, `footage-bum-danh-van-9x16/`
- Kit chưa có playbook riêng: `profile-intro`, `english-learning` (`~/.claude/skills/explainer-english-learning-voice`), `property`, `review` → đọc engine + `sokinl-ai/app/kits.mjs` + `tools/house-review/`, `tools/map-video/` để mô tả đúng cái đang chạy, **không suy diễn**.
- Chuẩn nội dung: `sokinl-ai/docs/CONTENT-STANDARD-GOLD.md`, `CONTENT-STANDARD-SHORT-60-90S.md`, `ENGINE-ROUTING.md`

## Việc phải làm
1. Đọc 11 playbook + engine tương ứng. Với mỗi kit ghi 4 khối, **mỗi khối phải có dữ kiện kỹ thuật cụ thể**, không viết câu chung chung:
   - **Dựng:** engine (HyperFrames/Remotion/ffmpeg/Hypit) + version nếu có · ngữ pháp cảnh (scene type, số scene, chuyển cảnh) · nguồn nhịp (BPM/beatcut/cues.json) · lệnh render + gate QC phải qua · thông số xuất (1080×1920/30fps/codec).
   - **Content:** schema script (`data/script.json` field chính) · ngân sách chữ (số từ/âm tiết cho 40s/60s) · khuôn nhịp (hook → thân → chốt, mấy nhịp) · luật `data/facts.md` (claim | nguồn | ngày đọc) có bắt buộc không.
   - **Sub:** có giọng đọc hay music-only · cơ chế timing thật (whisper align / `cues.json` word-level / SRT / cháy máy) · file sinh ra + script sinh nó · kiểu hiển thị (2–5 từ/cụm, vị trí, che mặt hay không) · có xuất `.srt` rời không.
   - **Quay:** `không quay` (data-only) **hoặc** đầu vào bắt buộc (số ảnh/footage, loại) + hướng dẫn quay/chụp thật nếu playbook có (điện thoại, khung dọc, ánh sáng, số cảnh, chống rung…) + chính sách capture với web (`saas-demo`).
2. Thêm 3 bảng tổng hợp ngắn ở đầu/cuối: (a) kit nào có giọng đọc vs music-only; (b) kit nào cần đầu vào thật (quay/chụp) vs data-only; (c) engine nào đang gánh kit nào.
3. Thêm mục "Lỗi kỹ thuật hay gặp" — chỉ chép từ playbook (mục `Lỗi hay gặp` / checklist), mỗi kit 1–2 dòng.

## Acceptance (đo được)
- [ ] `sokinl-ai/docs/KIT-TECH-MATRIX.md` tồn tại; **≥15 mục `### <id>`** (12 kit trong `kits.mjs` + kinetic-type + saas-demo + app-teardown + footage-bum = 16, đủ cả).
- [ ] Mỗi `###` có đủ 4 dòng nhãn `Dựng:` `Content:` `Sub:` `Quay:` — không mục nào để trống hoặc "như trên".
- [ ] Mọi dữ kiện có **đường dẫn file tham chiếu** (đuôi `(...path)`), không có claim không nguồn.
- [ ] Không có chỗ nào ghi TODO/TBD/chỗ trống.
- [ ] Không sửa file ngoài `write_scope`.

## Ràng buộc
- Tiếng Việt đúng dấu, câu ngắn, không văn quảng cáo. Tổng độ dài 150–320 dòng.
- **Không bịa.** Nếu playbook không nói (vd không có hướng dẫn quay), ghi thẳng `chưa có hướng dẫn trong playbook` — đó là thông tin có giá trị.
- Không cài lại kit, không render, không sửa `~/.claude/skills/**` hay `sokinl-ai/app/**`.

## Báo cáo cần có
- Số kit đã phủ; 3 bảng tổng hợp; những kit **thiếu playbook/kỹ thuật** (phát hiện được); file đã ghi; QC pass/fail.
