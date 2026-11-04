# STYLE-SPEC — 03B Broadcast Paper (CHỐT 2026-10-23)

Bản spec để chốt phong cách trước khi làm 10s proof và 2 video thật (Face-off + Myth vs Fact).

## 1. Quyết định đã chốt

- **Style 03B = layout broadcast (Style 03) + bảng màu giấy (Style 02).**
- **Tiêu đề:** Archivo 900 (không đổi).
- **Karaoke/caption:** **Tahoma** (font hệ thống macOS: `/System/Library/Fonts/Supplemental/Tahoma.ttf` và `Tahoma Bold.ttf`). Chỉ caption dùng Tahoma; body/label vẫn Be Vietnam Pro + JetBrains Mono.
- **Header:** góc phải trên hiển thị **tiêu đề video** (hiện tại `5G vs 6G` + dòng phụ `khác nhau ở đâu?`) trong hook; **ẩn dần sau ~4–5 giây** (fade/slide out), các cảnh sau chỉ còn logo.
- **Footer/ticker:** static, căn giữa, vừa khung; **không marquee tràn mép**. Nội dung = tiêu chí + nguồn thật.
- **Frame Myth vs Fact:** nền giấy sạch, **không line chéo, không mảng chéo**; chỉ divider dọc giữa 2 cột + stamp BUSTED.
- **Không còn text mockup/meta trong khung:** `STYLE 03 · BROADCAST SPLIT`, `35–45s · 3 TIÊU CHÍ · 1 KẾT LUẬN`, `MINH HOẠ`, `BẢN NHÁP PHONG CÁCH`, `SỐ LIỆU SẼ KIỂM`, `FACE-OFF / 01`.

## 2. Palette & type

| Token | Giá trị |
|---|---|
| paper | `#f2ead9` (nền), paper2 `#e8dcc4` |
| ink | `#13231d` (chữ chính, bar trượt/cta) |
| teal | `#264a40` (nhấn chính) |
| mint | `#1f9d74` (bên A, nhấn phụ) |
| amber | `#c98a00` (bên B, highlight) |
| soft | `#5c675f` (meta/source) |
| Display | Archivo 900 (tiêu đề, số lớn) |
| Body | Be Vietnam Pro 400/700/800 |
| Label/meta | JetBrains Mono 700, letter-spacing `.1–.24em`, uppercase |
| Karaoke | Tahoma 700, 40px, line-height 1.28, nền ink/paper, highlight amber |

## 3. Bố cục chuẩn 1080×1920

- Margin ngang: 84px (safe: x 84–996).
- Header y 96–160: logo trái (width 296), title phải (BVP 700 29px + Mono 20px).
- Hook: board plates y 380–1020 (plate 470×600, rotate ±3°, VS medallion 204px); câu hỏi lớn y 1090–1400 (Archivo 900 118px ×2 dòng); caption y 1440–1600; ticker y 1730–1802 (cao 72, nền ink); footer y 1882.
- Criteria: h2 y 236; source y 356; 3 hàng meters y 468–1160 (segment 10 ô/hàng, A mint/B amber); method note y 1195; caption y 1440; ticker/footer như trên.
- Myth/Fact: 2 cột y 300–1500 (divider dọc giữa); MYTH outline amber trái, FACT teal phải; nhãn mono; myth text 46px (gạch ngang animate); fact card viền mint (38px + source mono 18); BUSTED stamp phải dưới; caption y 1440; ticker/footer.

## 4. Motion (cho template sau)

- Hook: plates trượt vào từ 2 bên (spring), VS medallion scale/slam, câu hỏi reveal 2 dòng, caption trồi lên, ticker trượt lên; header title fade-out từ ~4s.
- Criteria: h2/source vào; 3 hàng meters hiện dần; các ô segments fill từ trái (stagger ~1.1 frame/ô); method note + caption vào cuối nhịp.
- Myth/Fact: MYTH/FACT trượt từ 2 bên; gạch ngang chạy 0→100%; fact card trồi lên; BUSTED stamp slam xoay; caption vào.
- Deterministic: mọi animation tính từ frame (`interpolate`/`spring`), không dùng thời gian thực.

## 5. Bài học UI (lưu để không lặp lại)

1. Header phải hiển thị **tiêu đề video**, không phải tag chủ đề; ẩn sau hook để tránh chiếm chỗ.
2. **Không dùng marquee lặp không mask**: chữ sẽ bị cắt mép. Ticker phải fit hoặc chạy trong khung mask hai đầu.
3. **Không vẽ line chéo trang trí** nếu không có chức năng; đặc biệt tránh line cùng màu chữ chính (gây cảm giác lỗi).
4. Không đưa meta sản xuất (style name, duration, "minh hoạ") vào khung video; chỉ giữ text mang nội dung.
5. Tahoma cho karaoke là lựa chọn được duyệt; không tự đổi sang font khác.
