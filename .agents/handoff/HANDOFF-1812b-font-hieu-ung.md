# Handoff 18/12/2026 (chiều): font Việt hoá, thư viện hiệu ứng, bài tập 7 B-roll

Chat cũ WARN (~305k). Chưa commit gì (chỉ commit khi anh bảo). learn: đã lưu `~/.claude/skills/learned/viet-hoa-font-ofl.md`.
Trước đó: `.agents/handoff/HANDOFF-1812-bylucus-skillcon.md` (4 bước rút gọn skill đã xong, có mục «Chat mới đã làm»).

## Việc chat mới làm NGAY
1. **Đọc báo cáo Gem** `work/2026-12-18-gem/BAO-CAO-GEM-50.md` (phiếu `.agents/inbox/gem/PHIEU-GEM-50-tham-dinh-7-broll-tap.md`). Soi lại từng lỗi Gem nêu bằng lưới `work/2026-12-18-50hu-broll-tap/out/luoi-7.jpg` (+ cắt khung theo mốc nếu cần; learned skill `gem-review-verify-grid`), viết `work/2026-12-18-gem/PHAN-HOI-GEM-50.md` (đồng ý / phản biện), rồi báo anh ≤ 12 dòng.
2. Ý kiến riêng chỉ huy (đã soi lưới, KHÔNG đưa Gem): DSH đúng đề cơ khí; gu mới mức tập. Lỗ chữ O ở 04 nhỏ; 17 hơi tĩnh, chưa thấy vệt xước; tên báo «BÁO BƯỞI» ở 20 ngộ; dấu huyền ề ở 32 lệch xa phải.

## Đã xong 18/12 chiều
- **Font:** anh chê font an toàn. Tự Việt hoá Instrument Serif (OFL) → «Instrument Serif VN» Italic + Regular, 134/134 chữ Việt: `assets/reusable/fonts/instrument-serif-vn/` (+ `viet_hoa.py`, `mau.py`, dòng `assets/INDEX.md`), chép vào `skills/minimal-talking-head/remotion/public/fonts/`. Luật mới trong `skill-con/2-theme.md` (font tác giả, tự Việt hoá, không crack font thương mại). Memory `font-tac-gia-tu-viet-hoa`.
- **vid1214-skillcon:** v3 (font mới, lỗi dấu Ộ đè Ì) → v4 giãn dòng (`thu-skillcon/out/vid1214-skillcon.v4-gian-dong-tieng.mp4`, 5/5 QC, −15 LUFS), gửi Telegram bản 720p (bản 1080p 10 MB tg.sh gửi thất bại). Mã bản cũ: `_lich-su/Vid1214SkillCon.v2.tsx`, `.v3.tsx`. Chờ anh nhận xét.
- **Thư viện hiệu ứng** (anh dặn: mỗi hiệu ứng 1 file tên tiếng Anh, minimal thắng hiệu ứng): `skills/minimal-talking-head/skill_knowledge/hieu-ung/` — `a-roll/` 59 (17 hiệu ứng + 42 @nontechlamai), `b-roll/` 14 (7 kit bylucus + 7 @nontechlamai), `chuyen-canh/` 1; `README.md`, `UU-TIEN.md`, `luat-17-hieu-ung.md`, `kit-bylucus.md`, `_nguon/` (PDF). File cũ `17 hieu ung B-roll.md`, `animation-bylucus-7-style.md` thành dòng trỏ; bản đủ ở `_lich-su/`. Memory `hieu-ung-moi-file-ten-tieng-anh`.
- **Bài tập DSH 7 B-roll** (04,17,19,20,32,33,34; 9 clip Pexels có nguồn): `work/2026-12-18-50hu-broll-tap/out/` (7 clip + `tap-7-broll.mp4` 28 s + 720p đã gửi Telegram), mã `work/2026-12-18-bylucus-kit/remotion/src/tap50/`. verify 5/5.

## Dọn còn treo
- `skills/minimal-talking-head/skill_knowledge/nguon/` (bản cũ 50 hiệu ứng, DSH đã xong) → chuyển vào `_lich-su/` (đã có bản ở `hieu-ung/_nguon/`).
- Claim `skills/minimal-talking-head` vẫn đứng tên session-cc-e926c26a: chat mới claim lại bằng mã của mình.
- Commit (chỉ khi anh bảo): skill-con/, tham-khao/, hieu-ung/, rule-book/, SKILL.md, HANDOFF.md, fonts, assets/reusable/fonts/instrument-serif-vn, remotion src.

## Chat mới đã làm (18/12 tối)
- Soi lại BAO-CAO-GEM-50 bằng lưới 2 fps + khung cắt: `work/2026-12-18-gem/PHAN-HOI-GEM-50.md` (+ `soi-50/`). 8 đúng · 3 sai (báo có rơi, thẻ 32 có trượt, Reels đủ 2 clip cũ) · 2 đúng một phần. Lỗi thật lớn nhất: neo dấu font Instrument Serif VN Regular (hỏi trên chữ hoa `Ẻ` quá cao, huyền sau `ê` lệch xa) — sửa ở `work/2026-12-18-viet-hoa-font/viet_hoa.py`, KHÔNG đổi sang font an toàn như Gem đề xuất.
- Dọn: `skill_knowledge/nguon/` → `_lich-su/nguon-50-hieu-ung.truoc-don-1812/` (trùng shasum với `hieu-ung/_nguon/`, không file nào trỏ đường cũ). Claim `skills/minimal-talking-head` = session-cc-540e3b7d.
- Còn: sửa neo dấu font (chờ anh gật), commit (chờ anh bảo).

## Áp bài ChatGPT «Creative Director» (18/12 tối, chat WARN 196k)
- Nguồn đã lưu: `skills/minimal-talking-head/skill_knowledge/hieu-ung/_nguon/chatgpt-creative-director-7-broll-1812.txt` (lấy bằng `node tools/browse.mjs <link> --js document.body.innerText`; WebFetch chỉ ra trang rỗng).
- Luật mới: `hieu-ung/THIET-KE-TRUOC.md` (phiếu thiết kế 6 dòng, hệ thống chung, chấm 100 + loại thẳng, lấy/không lấy theo minimal); README trỏ tới.
- Font sửa neo dấu: `viet_hoa.py` (hỏi chữ hoa sát đỉnh, huyền/hỏi trên mũ ^ chồng lên trên, nhỏ 0.62). Bản cũ `viet_hoa.v1.py`. Đã chép đè mọi bản InstrumentSerifVN-*.ttf (skill remotion, assets/reusable, tap50, thu-skillcon). Mẫu `work/2026-12-18-viet-hoa-font/mau-v5-*.png`.
- 04 v2: `work/2026-12-18-bylucus-kit/remotion/src/tap50/Hu04v2.tsx`, composition `tap50-hu04v2` (Root.tsx). Ảnh xem trước `work/2026-12-18-gem/hu04v2/`. Render CHƯA: hook cổng D1 chặn phiếu DSH vì `work/look.md` của `work/2026-12-18-50hu-broll-tap` chưa có dòng anh chọn màu. Chờ anh gật D1 (bộ kem #F0E6CF / mực #211B14) hoặc bảo cách khác.
- Còn: 32 v2 (thẻ tiêu đề trượt) theo cùng phiếu; bỏ/gộp 33.
