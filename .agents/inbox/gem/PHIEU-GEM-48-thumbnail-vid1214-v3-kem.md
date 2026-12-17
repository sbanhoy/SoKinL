# PHIEU-GEM-48: hình nền thumbnail vid1214 v3 theo theme kem (chỉ huy giao 17/12)

Bậc R1. write_scope: `work/2026-12-17-gem/thumb-vid1214-v3/**`, báo `.agents/inbox/claude/TU-GEM-20261217-48.md`.
Skill: `skills/sokinl-thumbnail-intro/SKILL.md` §4. Bản thumbnail GEM-44/44b là theme v2: **bỏ**, không sửa tiếp.

## Phân vai
Gem làm **hình nền + vật thể**. **Không vẽ chữ, logo, mặt người.** Chỉ huy ghép bằng code: mặt thật anh Long (`work/2026-12-14-vid-kiem-tien/thumb/src/mat-18-cut.png`), hook chữ, logo SoKinL Studio.

## Brief (Opus thiết kế)
- **Ý video:** anh Long giao việc và chê đội AI «làm nó bầy hầy ra, nó tùm lum hết, nhìn rất là ghê» (câu intro từng video, cùng ý hook).
- **Hook (code ghép):** «Đội AI làm bầy hầy» (chơi chữ với tagline «đội AI làm video»).
- **Tiêu điểm duy nhất:** mặt anh Long nghiêm, nửa phải khung, ngang tầm mắt 40% chiều cao.
- **Gem vẽ ở nửa trái và đáy:** một đống lộn xộn trên mặt bàn: giấy phiếu chồng chéo, dây cáp rối, 4 viên chip bo tròn (2 cam đất `#D97757`, 1 gradient xanh-tím kiểu Gemini, 1 xanh `#4D6BFE`) nằm lăn lóc trong đống đó. Lộn xộn nhưng rõ khối, đọc được ở ảnh nhỏ.
- **Chừa trống:** 30% trên cùng khung để trống (chỗ hook), nửa phải giữa để trống (chỗ mặt).

## Màu (theme kem, `assets/reusable/theme/kem-burgundy-vang-lora/README.md`)
Nền kem `#FDEFD6` · khối chủ đạo burgundy `#731328` (vd tờ giấy chính, dây cáp) · nhấn vàng `#FEC408` (1 vật duy nhất, vd tờ phiếu bị gạch). Phẳng, sạch, bóng mềm; không neon, không viền phát sáng.

## Đầu ra
`nen-9x16.png` (1080×1920), `nen-16x9.png` (1280×720, cùng bố cục: đống lộn xộn trái, trống phải và trên), `BAO-CAO-GEM-48.md`.

## Tự kiểm trước khi nộp (ghi kết quả vào báo cáo)
1. Đúng kích thước 2 file.
2. Không có chữ, logo, mặt người trong ảnh.
3. Vùng trống trên cùng 30% (9:16) gần màu nền: độ lệch chuẩn độ sáng thấp (ghi số).
4. Có đủ 4 chip, đúng 3 họ màu trên.
