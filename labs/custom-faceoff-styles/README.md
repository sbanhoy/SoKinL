# Custom formats — Style board v1 + 03B (2026-10-23)

Mục đích: anh chọn **1 hướng phong cách** cho 2 format custom đã chốt (**Face-off** và **Myth vs Fact**) trước khi em làm 10s proof rồi mới dựng video thật.

## Anh xem gì (3 ảnh/1 style)
Mỗi style có 3 khung mẫu, đúng 3 khoảnh khắc của format:
1. **Hook Face-off** — cặp đấu (A/B), câu hỏi, brand.
2. **Bảng tiêu chí** — 3 tiêu chí so sánh + caption mẫu + ghi chú nguồn.
3. **Myth vs Fact** — hiểu lầm gạch bỏ → sự thật.

Nội dung trong ảnh là **mockup 5G vs 6G** (số liệu minh hoạ, đã ghi rõ trên hình). Chưa phải bản render/facts cuối.

## 3 hướng

### Style 01 — SIGNAL GRID (dark telemetry)
- Nền đen #080d10, lưới mảnh, HUD góc, mint/amber, mono label.
- Cảm giác: chính xác, kỹ thuật, "monitor"; hợp nội dung công nghệ, số liệu.
- Mạnh: đọc nhanh, tương phản cao, giữ được brand mint.
- Yếu: hơi lạnh, dễ giống style option-compare hiện có nếu đặt cạnh nhau.
- File: `style-01-signal-grid/`

### Style 02 — EDITORIAL PAPER (tạp chí giấy)
- Nền giấy ấm, chữ serif, đường kẻ mảnh, highlight amber, footnote nguồn.
- Cảm giác: phân tích, đáng tin, "bài báo"; hợp nội dung cần chiều sâu.
- Mạnh: khác biệt hẳn 5 kit; chữ Việt rõ; nhiều chỗ cho caption/ghi chú.
- Yếu: nhịp chậm hơn, kém "bắt" hơn trên feed dark; cần giữ tương phản khi nén video.
- File: `style-02-editorial-paper/`

### Style 03 — BROADCAST SPLIT (gameshow/broadcast)
- Nền xanh đậm, beam chéo, plate nghiêng, VS medallion, segmented meters, ticker.
- Cảm giác: năng lượng, thể thao/broadcast, "đối đầu"; hợp Reels/TikTok cần giữ mắt.
- Mạnh: hook mạnh, nhịp nhanh, nhìn là hiểu "2 bên so nhau".
- Yếu: dễ ồn, cần tiết chế khi làm nội dung nghiêm túc; nhiều chi tiết hơn 2 style kia.
- File: `style-03-broadcast-split/`

## Ảnh tổng hợp
- `overview-3-styles.jpg` — 3 style × 3 khung (hàng 1 = Style 01, hàng 2 = Style 02, hàng 3 = Style 03).
- `style-0X-.../style-0X-sheet.jpg` — 3 khung của từng style.
- Khung gốc 1080×1920 PNG trong từng thư mục.

## Cần anh quyết (A)
1. **Chọn 1 style**: 01 / 02 / 03 (hoặc "gần 2 nhưng đổi X").
2. **Nhịp/giọng**: giữ như mockup, hay muốn nhanh/chậm hơn?
3. **Xác nhận nội dung mẫu**: 5G vs 6G cho Face-off; "6G thay 5G ngay" cho Myth vs Fact (nội dung thật sẽ khoá nguồn trước khi dựng).

Sau khi anh chọn: em làm **10s proof** (hook + 1 nhịp tiêu chí cho Face-off, 1 nhịp myth→fact) để duyệt nhịp/motion, rồi mới dựng **2 video thật** (1 Face-off, 1 Myth vs Fact). Nếu style chưa ổn, chuyển hướng B (anh gửi reference).

## Kỹ thuật / brand
- Brand: SoKinL AI (mint #52d6a4, teal #264a40, ink #e9f1ee, nền #080d10, amber #ffc21a; logo/wordmark từ `sokinl-brand/assets/`).
- Font: Be Vietnam Pro, Archivo, JetBrains Mono (OFL) — lấy từ kit assets, không thêm font ngoài.
- Ảnh dựng bằng HTML/CSS + Chrome headless (chưa render video); không dùng HyperFrames/ffmpeg nên không chiếm render lock khi chụp.
- Chưa phải template code; đây là **style proof**. Template Remotion + data schema sẽ làm sau khi chốt style (theo format card trong `agentvid-kits-2026-10/FORMAT-STRATEGY.md`).


---

## 03B — theo feedback anh (2026-10-23 10:38)

**Style 03B = bố cục Style 03 + bảng màu Style 02.**
- Giữ: layout broadcast (plates nghiêng, VS medallion, segmented meters, ticker), **font tiêu đề Archivo 900**.
- Đổi: nền giấy ấm / ink / teal / mint đậm / amber đậm (theo Style 02); **font karaoke = Tahoma** (đúng file hệ thống `/System/Library/Fonts/Supplemental/Tahoma.ttf`; "Tomaha" hiểu là Tahoma).
- Bỏ khỏi khung (chỉ là nhãn mockup, **không xuất hiện trong video thật**): `STYLE 03 · BROADCAST SPLIT`, `35–45s · 3 TIÊU CHÍ · 1 KẾT LUẬN`, `MINH HOẠ`, `BẢN NHÁP PHONG CÁCH`, `FACE-OFF / 01`.
- Thay bằng nội dung thật: góc phải trên = `5G VS 6G` (chủ đề); ticker = tiêu chí + nguồn (`TỐC ĐỘ · ĐỘ TRỄ · MẬT ĐỘ KẾT NỐI · NGUỒN: ITU / 3GPP`); caption karaoke Tahoma = câu nói thật; source line dưới bảng = nguồn thật (sẽ khoá URL/ngày đọc trước khi render).
- File: `style-03b-broadcast-paper/` (3 khung 1080×1920 + `style-03b-sheet.jpg`).

### Text nào xuất hiện trong video cuối?
| Text | Xuất hiện? |
|---|---|
| `STYLE 03 · BROADCAST SPLIT` | **Không** — nhãn mockup, đã bỏ |
| `35–45s · 3 TIÊU CHÍ · 1 KẾT LUẬN` | **Không** — meta sản xuất, đã bỏ |
| `MINH HOẠ` / `BẢN NHÁP PHONG CÁCH` / `SỐ LIỆU SẼ KIỂM` | **Không** — ghi chú mockup, đã bỏ |
| Brand/logo + url | Có (brand) |
| Chủ đề (`5G VS 6G`), tiêu chí, nguồn | Có (nội dung thật, nguồn khoá trước khi render) |
| Caption karaoke (Tahoma) | Có (phụ đề thật theo lời đọc) |

## Chờ anh chốt
1. Chọn **03B** (hoặc muốn chỉnh: mật độ chữ/màu nhấn/bỏ ticker…).
2. Tahoma chỉ dùng cho karaoke hay muốn dùng cho cả body text?
3. Xác nhận: làm **10s proof** cho Face-off + 1 nhịp Myth vs Fact trước khi dựng video thật.


### Cập nhật 03B theo feedback anh (2026-10-23 10:48)
1. **Header = tiêu đề video, ẩn dần khi vào sâu:**
   - Khung hook: góc phải trên hiển thị **tiêu đề video** (`5G vs 6G` + dòng phụ `khác nhau ở đâu?`), thay cho tag `5G VS 6G` cũ.
   - Từ khung 2 trở đi: **header tiêu đề ẩn** (chỉ còn logo SoKinL AI); trong video thật title sẽ fade/slide out sau ~4–5 giây để không chiếm chỗ.
2. **Bỏ đường chéo ở frame 3:** đó là `.slash` decorative (line ink cùng màu chữ FACT) + mảng chéo nền. Đã **xoá line**, giảm mảng chéo còn rất nhẹ; frame 3 giờ chỉ còn divider dọc giữa 2 cột + stamp BUSTED.
3. Karaoke vẫn **Tahoma** như bản trước.

Nếu anh muốn frame 3 sạch tuyệt đối (bỏ luôn mảng chéo nền) hoặc bỏ divider dọc, nói em bỏ.


### Cập nhật ticker/footer (2026-10-23 10:50)
- Ticker trước là chuỗi marquee lặp + tràn mép nên chữ bị cắt → đổi thành **static, căn giữa, vừa khung**: font 21px, gap 18px, không lặp, không tràn.
- Nội dung ticker giữ nguyên nghĩa: `TỐC ĐỘ · ĐỘ TRỄ · MẬT ĐỘ KẾT NỐI · NGUỒN: ITU / 3GPP` (frame 1–2) và `MYTH vs FACT · 5G VS 6G · NGUỒN: ITU / 3GPP` (frame 3).
- Frame 3: bỏ **toàn bộ** mảng chéo nền + line chéo; chỉ còn nền giấy sạch + divider dọc giữa 2 cột.
- Nếu muốn ticker chuyển động trong video thật: cho chạy chậm trong khung có mask, không để chữ cắt mép như bản đầu.


## 10s proof (2026-10-23 11:10)

Đã render proof 03B tại [`custom-faceoff-proof-10s/`](../custom-faceoff-proof-10s/README.md):
- `out/proof-10s-9x16.mp4` — 10.0s, 1080×1920, 30fps, có bed CC0 placeholder, không voice.
- 3 nhịp: hook Face-off (0–4s) → bảng tiêu chí (4–7s) → Myth vs Fact (7–10s).
- QC: 10/10 PASS; sha256 `cd54572c87edc5d6b60a3174f0e53fdb6f01ddc37f8c9a56835cb8cbbdf72a64`.
- Đang chờ anh duyệt nhịp/motion để dựng 2 video thật.


## 2 video thật đã render (2026-10-23 11:23)

- **Face-off 5G vs 6G** — `custom-faceoff-proof-10s/out/faceoff/master-9x16.mp4` (41.8s, QC 10/10, −14.4 LUFS).
- **Myth vs Fact 6G** — `custom-faceoff-proof-10s/out/mythfact/master-9x16.mp4` (23.8s, QC 10/10, −14.2 LUFS).
- Có poster, contact sheet, SRT, QC report; voice VieNeu Hải Đăng; facts ITU/3GPP trong `custom-faceoff-proof-10s/data/facts.md`.
