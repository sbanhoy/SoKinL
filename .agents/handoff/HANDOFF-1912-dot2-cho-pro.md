# Bàn giao cho Pro: art direction hiệu ứng, đợt 2 (59 A-roll + paper-tear)

Từ chat Team (19/12 tối, sắp chạm hạn mức). Anh Long hỏi «bàn giao toàn bộ cho pro được không», em trả lời được.

## Đọc trước (theo thứ tự)
1. `work/2026-12-18-art-direction-hieu-ung/DESIGN.md` (anh duyệt), `PLAN.md` (Task 6 = mẫu quy trình), `ART-DIRECTION.md` (concept, D1 «Phác rồi thật», D2 «Nhãn đánh số», 39 luật), `TU-VUNG-WOW.md`, `MOODBOARD.md` (P1–P6 «vì sao premium»).
2. `.agents/handoff/HANDOFF-1912-art-direction-b2.md` (toàn bộ lịch sử đợt 1, công cụ, bẫy).
3. Hiệu ứng nguồn: `skills/minimal-talking-head/skill_knowledge/hieu-ung/a-roll/*.md` (59) + `chuyen-canh/paper-tear.md`; ưu tiên `UU-TIEN.md` (minimal thắng hiệu ứng). PDF gốc `_nguon/50-hieu-ung-nontechlamai.pdf`.

## Đã xong (đợt 1, anh khen «Tốt» 19/12)
12 hiệu ứng B-roll trên `work/2026-12-18-bylucus-kit/remotion/src/tap50/he-thong.tsx`: 7 bylucus + 5 nontechlamai, Gem 81–93. Clip + reel: `work/2026-12-18-art-direction-hieu-ung/dot1/giao/` (bản tiếng v2, −16 LUFS).

## Việc của Pro: đợt 2
- Làm lại 59 A-roll + paper-tear trên `he-thong.tsx`, gộp/bỏ trùng ý (ghi lý do). Lô 6–8 cái; lô đầu đề xuất: orbit, frame-break, doodle, highlighter-marker, pull-back-reveal, hand-drawn-circle.
- Mỗi hiệu ứng: phiếu thiết kế (mẫu `dot1/THIET-KE-*.md`) → Pro tự dựng `tap50/Hu<Ten>v3.tsx` (phần gu là việc của Claude, không giao DSH) → phiếu DSH render (mẫu `.agents/tasks/dot1-render-by-1912.md`) → `checks/check_dong.py` + `checks/check_he_thong.sh` → soi lưới → phiếu Gem chấm (mẫu `.agents/inbox/gem/PHIEU-GEM-57-*`), < 80 sửa ≤ 3 vòng.
- Cuối lô: đóng gói tiếng như `.agents/tasks/dot1-dong-goi-v2-1912.md` (giọng + SFX forge CC0, G chung → −16 LUFS, đỉnh ≤ −1 dBTP) + reel, gửi anh qua `tools/tg.sh`, dừng chờ anh.
- A-roll: mặt người nói không bị phủ D1; nhãn không đè mắt/miệng.

## Bẫy đã gặp
- Render chỉ qua DSH. Hook chặn lệnh Bash có «remotion» + «render» liền nhau trỏ bylucus-kit.
- Trả `scope-claim` thư mục đầu ra trước khi `run-task.sh` (memory `tra-khoa-truoc-khi-giao-dsh`).
- qc PASS chưa đủ: luôn soi lưới đối chiếu lời hứa hiệu ứng.
- Không render song song (`tools/core/render-lock.sh status`).
- `work/` bị .gitignore; chỉ commit phiếu/handoff ngoài work/, khi anh bảo.

## Điểm yếu còn mở (anh biết)
- chen-giua 81 sát sàn; blueprint A-roll mờ 3,1–3,3 s.
- Premium bị chặn bởi footage: A-roll thử quay trong phòng. Đề xuất anh quay A-roll ở chỗ đẹp hơn.
