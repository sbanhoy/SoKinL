# Task: Test option 2 — mở kit mới "Lộ trình học" (slot 17), baseline bằng Kimi K3.1 Pro

<!-- meta
mode=yolo
role=code_hard
timeout_min=35
risk=normal
approved_by=lead
write_scope=sokinl-ai/kits/kit10-study-roadmap/**
write_scope=.agents/reports/**
qc=test -s sokinl-ai/kits/kit10-study-roadmap/SKILL.md
qc=test -s sokinl-ai/kits/kit10-study-roadmap/shotlist.md
qc=test -s sokinl-ai/kits/kit10-study-roadmap/script.md
qc=grep -qiE 'lộ trình|lộ trình học' sokinl-ai/kits/kit10-study-roadmap/script.md
-->

## Mục tiêu
Chứng minh quy trình "mở kit mới" chạy được: đẻ **1 kit hoàn chỉnh về tài liệu** (playbook + shotlist +
script 30s + captions) cho slot 17 "Lộ trình học" trong lộ trình 20 kiểu video, đạt chuẩn brand SoKinL AI.
Đây là lần chạy baseline (Kimi K3.1 Pro) để đo chất lượng + chi phí, chưa cần render video thật.

## Chủ đề mẫu (dùng đúng chủ đề này)
"Lộ trình tự học tiếng Anh giao tiếp 90 ngày cho người đi làm" — 3 mốc: 30 ngày (phản xạ câu hỏi cơ bản),
60 ngày (hội thoại công việc), 90 ngày (thuyết trình 2 phút). Không bịa số liệu nghiên cứu, không hứa
kết quả tuyệt đối, không nêu giá khóa học.

## Đọc trước (chỉ đọc, KHÔNG sửa)
- `~/.claude/skills/sokinl-video/SKILL.md` (router) + 1 playbook mẫu gần nhất
  `~/.claude/skills/sokinl-kit-explainer/SKILL.md` để bám cấu trúc chuẩn.
- `.agents/state/kit-roadmap.md` (quy ước "live" cần gì) · `sokinl-ai/` (cấu trúc hiện tại, brand tokens).

## Việc phải làm — tạo thư mục `sokinl-ai/kits/kit10-study-roadmap/`
1. `SKILL.md` — playbook: khi nào dùng kit, input cần, cấu trúc scene (5 khối: hook → 3 mốc → CTA),
   design tokens (màu/font lấy từ brand SoKinL AI, không tự bịa), gate A/B/C, checklist QC, lỗi thường gặp.
2. `shotlist.md` — bảng scene cho bản 30s: `| # | giây | scene type | on-screen text | voiceover | asset |`
3. `script.md` — lời thoại tiếng Việt đúng dấu, ≤ 90 từ cho 30s, có hook 3 giây đầu, CTA cuối.
4. `captions.srt` — phụ đề khớp script (chia cụm 2–5 từ, không che mặt/sản phẩm), timecode hợp lệ.
5. `brief.md` — 1 trang: chủ đề mẫu, đối tượng, 3 giả định, KPI (giữ chân 3s, xem hết).
6. `.agents/reports/KIT17-TEST-1030.md` — kết luận: kit đã đủ để render chưa, thiếu gì, ước thời gian
   render + chi phí CC cho 1 video, và 2 slot tiếp theo nên mở.

## Ràng buộc
- **Không** sửa `~/.claude/skills/**` (tầng đóng băng), không sửa kit 01–09, không đụng `.agents/config/**`.
- Không render video trong task này (chỉ tài liệu). Nếu muốn, được phép tạo `render-notes.md` mô tả lệnh.
- Tiếng Việt đúng dấu; mọi con số phải có nguồn hoặc bỏ.

## Acceptance
- [ ] 5 file chính + báo cáo tồn tại; qc pass
- [ ] `script.md` ≤ 90 từ (đếm bằng `wc -w`), có hook ≤ 3 giây
- [ ] `captions.srt` có ≥ 8 cue, timecode tăng dần, không cue nào > 6 giây
- [ ] Báo cáo nêu rõ: kit đủ/thiếu gì để "live", ước chi phí render
