# Handoff 18/12/2026 (tối): art direction thư viện hiệu ứng SoKinL

Chat cũ WARN (~250k). Chưa commit gì (chỉ commit khi anh bảo). Trước đó: `HANDOFF-1812b-font-hieu-ung.md` (mục cuối liệt kê việc tối 18/12).

## Anh đã duyệt
- **Bản thiết kế** `work/2026-12-18-art-direction-hieu-ung/DESIGN.md` (cách A: moodboard trước, cả bộ cùng lúc; mục 6b các quyết định người dựng; 7 kiểu @bylucus **đưa vào** hệ thống chung).
- Mục đích (lời anh): người xem **wow, cuốn, thấy editor chuyên nghiệp làm, bắt mắt tới mức fomo muốn học**. Chuẩn: @nontechlamai, @bylucus («wow chưa đủ mạnh», phải vượt), **kreatively.ke** (anh thấy ok), vài người anh quên lưu.
- Anh chê em hời hợt: đọc ChatGPT nhưng chỉ điền ô. Phải làm thật **concept, moodboard, thứ bậc thị giác, định hướng thẩm mỹ thống nhất** (nguồn `skills/minimal-talking-head/skill_knowledge/hieu-ung/_nguon/chatgpt-creative-director-7-broll-1812.txt`).

## Việc chat mới làm NGAY
1. Gọi skill `superpowers:writing-plans` (brainstorming đã xong, bản thiết kế đã duyệt) → kế hoạch thi công theo DESIGN.md mục 5 + 6b, lưu cạnh DESIGN.md (`PLAN.md`).
2. Thi công bước 1 (moodboard): nguồn có sẵn `skills/minimal-talking-head/bang-gu/` (khung + ghi chú anh, `ghi-chu.md`); video gốc @bylucus/@nontechlamai tìm trong kho (`work/2026-12-18-bylucus-kit/`, `hieu-ung/_nguon/` chỉ có PDF/txt); kreatively.ke tải công khai (thử yt-dlp; cần đăng nhập → báo anh gửi link). Tải/trích khung = việc DSH (phiếu, `MUC-DICH.md` `loai: hieu-ung`).
3. Báo anh ≤ 12 dòng sau mỗi mốc; concept + dấu tay trình anh duyệt trước bước 4; mũi nhọn anh xem trước khi nhân ra cả bộ.

## Đã xong tối 18/12 (chat cũ)
- Phản hồi Gem: `work/2026-12-18-gem/PHAN-HOI-GEM-50.md`.
- Font Instrument Serif VN sửa neo dấu (`viet_hoa.py`, bản cũ `viet_hoa.v1.py`), chép đè mọi bản.
- `hieu-ung/THIET-KE-TRUOC.md` (phiếu 6 dòng, chấm 100; hiệu ứng làm riêng không bị minimal chặn).
- Cổng D1 (`tools/hooks/opus-co-khi-gate.sh`): miễn job có `loai: hieu-ung` trong `<job>/MUC-DICH.md`; map `map/cong-cu/dsh-talking-head.md` đã ghi. Lưu ý: lệnh Bash có chữ «remotion render» + đường `work/<ngày>-…` (kể cả heredoc viết phiếu) sẽ bị hook xét → viết phiếu bằng Write.
- 04 v2 (`tap50/Hu04v2.tsx`) DSH render xong, verify 3/3: `work/2026-12-18-50hu-broll-tap/out/hu04.v2-thiet-ke-truoc.mp4`, lưới `luoi-hu04v2.jpg`. Lỗi còn: đứng im giây 1–3,3 («slide trình chiếu»). Chưa gửi anh video (chỉ gửi ảnh khung). Sẽ làm lại theo art direction mới, không vá lẻ.
- Luật @bylucus cũ («giữ gu riêng») đã đổi ở `UU-TIEN.md`, `hieu-ung/README.md`, `skill-con/2-theme.md`.
- Claim `skills/minimal-talking-head` = session-cc-540e3b7d (chat mới claim lại).
