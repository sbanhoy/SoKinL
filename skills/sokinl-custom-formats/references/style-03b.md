# Style 03B — Broadcast Paper (chốt 2026-10-23)

## Palette
| Token | Giá trị | Dùng |
|---|---|---|
| paper | `#f2ead9` | nền chính |
| paper2 | `#e8dcc4` | nền phụ/plate |
| ink | `#13231d` | chữ chính, bar trượt, caption box |
| teal | `#264a40` | nhấn chính, chữ B |
| mint | `#1f9d74` | bên A, FACT card, caption border |
| amber | `#c98a00` | bên B, highlight, MYTH, BUSTED |
| soft | `#5c675f` | meta/source |

## Typography
- Display: **Archivo 900** — tiêu đề, số lớn, chữ statement.
- Body: **Be Vietnam Pro 400/700/800**.
- Label/meta: **JetBrains Mono 700**, uppercase, letter-spacing `.1–.24em`.
- Karaoke/caption: **Tahoma 700** (font hệ thống macOS; không redistribute file font).
- Không đổi font trừ khi user yêu cầu.

## Layout 1080×1920
- Margin ngang 84px (safe 84–996).
- Header y 96–160: logo trái 296px; **tiêu đề video** phải (BVP 700 29 + Mono 20).
- Caption box: top 1440, nền ink, border-left mint 8px, padding 18–20/24, Tahoma 36–38px, highlight amber.
- Ticker: bottom 118, cao 72, nền ink, static, căn giữa, font Mono 21, gap 18; **không marquee trần**.
- Footer: bottom 38, mono 21, brand trái + URL phải.

## Hành vi motion
- Header title: hiện ở hook, **fade/slide out sau ~2–3s** (sau khi vào hook), các cảnh sau chỉ còn logo.
- Hook: plates trượt vào 2 bên (spring), VS medallion slam, câu hỏi reveal 2 dòng.
- Criteria: 3 hàng hiện structure ngay (label/value), segmented bars fill dần theo voice.
- Myth vs Fact: MYTH/FACT trượt 2 bên; gạch ngang (text-decoration) hiện sau ~0.5s; BUSTED slam; fact card trồi lên.
- Timeline/insight: 3 mốc hiện stagger; statement 2 dòng; caption.

## Quy tắc đã bị feedback (không lặp lại)
1. Header phải là **tiêu đề video**, không phải tag chủ đề; phải ẩn khi vào sâu.
2. Ticker/footer **không được tràn mép**; nếu muốn chạy thì mask 2 đầu.
3. **Không line chéo trang trí** (đặc biệt cùng màu chữ chính) và không mảng chéo gây cảm giác lỗi; frame Myth/Fact dùng nền giấy sạch + divider dọc.
4. Không đưa text mockup/meta vào video: `STYLE 03 · BROADCAST SPLIT`, `35–45s · 3 TIÊU CHÍ · 1 KẾT LUẬN`, `MINH HOẠ`, `BẢN NHÁP`, `SỐ LIỆU SẼ KIỂM`, `FACE-OFF / 01`.
5. Chỉ text mang nội dung: chủ đề, tiêu chí, nguồn, caption, CTA, brand/url.
6. Caption Tahoma, ≤7 từ/cụm (caption dài 2 dòng chỉ chấp nhận khi bất khả kháng).

## Tham chiếu
- Spec gốc: workspace `custom-faceoff-styles/STYLE-SPEC.md`.
- Video mẫu: `custom-faceoff-proof-10s/out/{faceoff,mythfact}/master-9x16.mp4`.
