# Truyện 8 phút cho nghiệm thu: "Bé Sò và Cánh Cửa Dưới Gốc Ổi"

- Ngày: 2026-11-07
- Trạng thái: **cốt đã duyệt 2026-11-07** (cổng 1 qua, theo bản anh Long chỉnh: 3 bạn Ếch · Chim Non · Thỏ Con). Còn cổng 2: duyệt 32 prompt ảnh (`generate-art --dry-run`).
- Vai trò: truyện dùng làm bản nghiệm thu A/B cho kit `kids-story` 2 template (spec `2026-11-06-kids-story-2-template-design.md`).
- Kit: `kits/kit-kids-story`, brand **Vườn Cổ Tích**. Project đích: `truyen-so-canh-cua-duoi-goc-oi/`.

## 1. Vì sao truyện này

Anh chọn hướng 2 (em viết truyện mới) và phương án A (tái dùng Bé Sò). Lý do kỹ thuật, không phải cảm tính:

- Bé Sò đã có `character.json` + `visualLockEn` trong `truyen-be-so-lan-dau-duoc/data/` → khỏi sinh character sheet, ảnh giữ mặt/áo/tóc ngay từ cảnh 1.
- Truyện cũ đã dựng "Cô Tiên Mây" (kẹo bông gòn) → phần 2 dùng lại nhân vật này làm móc nối, bé đã xem phần trước thấy quen.
- "Vườn cổ tích" khớp thẳng brand + tagline, và cho phép đúng 2 khoảnh khắc "phim": cửa mở (P1) và mưa trút (P2) — vừa đủ 2 clip Veo theo hạn mức spec (≤ 2 clip/truyện, 40 credit).

## 2. Mục tiêu và không phải mục tiêu

Mục tiêu:

1. 8 phút, chia 2 phần ~4 phút, mỗi phần xem độc lập được (có câu dẫn đọc thành tiếng).
2. Đủ chất liệu để nghiệm thu cả 2 template: `page-turn` cho toàn bộ, `cinematic` cho 3 cảnh.
3. Giọng kể cho bé 3–6 tuổi: câu ngắn, có điệp khúc lặp, không từ Hán Việt, không doạ.
4. Bài học rõ và không giảng đạo: **dũng cảm là đi tiếp dù đang sợ**.

Không phải mục tiêu:

- Không dạy chữ, không có bài tập, không nhân vật người thật.
- Không sửa kit, không thêm template thứ 3.
- Không lồng quảng cáo sản phẩm.

## 3. Ràng buộc đo được

| Hạng mục | Số thật |
|---|---|
| Tốc độ đọc | 5.36 từ/giây (đo từ `truyen-be-so-lan-dau-duoc`, VieNeu Ngọc Linh tempo 0.98) |
| 8 phút = 480s | ≈ 2.570 từ thoại tổng, ~80 từ/cảnh |
| Chia trang | cảnh 14–16s ≈ 80 từ → **3 trang/cảnh**, mỗi trang ≤ 26 từ, 5s/trang |
| Tổng trang | ~96 trang (48/phần) |
| Ảnh | 32 ảnh cảnh + 1 character sheet tái dùng = 33 lần sinh, 0 credit (`nano-pro`) |
| Clip | 2 clip `veo-fast` 8s = 40 credit |
| Template | 29 cảnh `page-turn`, 3 cảnh `cinematic` |

## 4. Nhân vật

| Nhân vật | Vai | Khoá hình |
|---|---|---|
| **Bé Sò** (4 tuổi) | Nhân vật chính | Tái dùng `character.json`: tóc xoăn hạt dẻ, áo thun xanh da trời, yếm kem, giày vải trắng |
| **Cô Tiên Mây** | Người giao việc | Tóc mây hồng, áo choàng trắng ngà, luôn có 3 sợi mây bay quanh tay |
| **Ếch** | Bạn giúp chặng 1 (suối cạn) | Ếch xanh xám, da khô ran vì hạn, ngồi trên hòn sỏi giữa lòng suối nứt |
| **Chim Non** | Bạn giúp chặng 2 (tổ chim khô) | Chim nhỏ nâu vàng, cánh còn mềm, tổ treo trên cành khô, mất tiếng vì khát |
| **Thỏ Con** | Bạn giúp chặng 3 (bụi gai) | Thỏ trắng ngà, tai hơi cụp, đào hang rất nhanh, lông dính đất |

Điệp khúc (đúng 4 lần, bé hát theo được): **"Đi tiếp nhé, Sò ơi!"** — đặt ở P1 s06 (Sò tự nói) · P1 s15 (tiên gọi khi Sò sợ) · P2 s09 (cả nhóm hô lúc Sò bước vào gai) · P2 s16 (cả nhóm hô lần cuối, chốt truyện).

## 5. Cốt truyện

**Phần 1 — Cánh cửa mở (240s).** Chiều muộn, Sò chơi dưới gốc ổi, nghe tiếng cọt kẹt dưới rễ cây. Một cánh cửa tí hon hiện ra. Sò mở cửa, bước vào vườn cổ tích đang khô héo: Cô Tiên Mây buồn vì **hạt mưa** bị thất lạc, vườn sắp không còn giọt nước nào. Sò nhận đi tìm. Ba chặng, mỗi chặng một bạn giúp vượt thử thách: **Ếch** ở suối cạn chỉ lối men theo vết bùn nứt; **Chim Non** trong tổ khô mất tiếng vì khát, bay vút lên chỉ đúng cành có kén sương; **Thỏ Con** đào hang xuyên qua bụi gai mở một lối nhỏ. Đến bụi gai, Sò thấy hạt mưa nằm trong kén sương mắc trên cành cao, nhưng trời đã tối, Sò sợ và không dám trèo. Phần 1 khép ở đó.

**Phần 2 — Hạt mưa nứt (240s).** Sáng hôm sau Sò quay lại cùng Ếch, Chim Non và Thỏ Con. Cả nhóm cùng nghĩ cách: Chim Non hót gọi gió thổi cành khô hạ thấp, Thỏ Con đào hang mở lối dưới bụi gai, Ếch nhảy trước thử ba bước chỉ chỗ gai thưa nhất. Đến lượt Sò — vẫn sợ đến run tay — nhưng nhớ lời tiên: *sợ mà vẫn bước tiếp, vậy mới là dũng cảm*. Sò nhắm mắt bước vào bụi gai, chạm được kén sương. Kén nứt. Hạt mưa rơi xuống. Mưa trút xuống khu vườn, muôn hoa bừng nở. Tiên Mây tặng Sò một hạt sương nhỏ. Sò về nhà, mẹ hỏi đi đâu, Sò cười: *"Con đi tìm mưa cho một khu vườn."*

## 6. Phần 1 — bảng cảnh (240s)

| # | id | giây | Nội dung | Template |
|---|---|---|---|---|
| 1 | s01-hook | 14 | Sân vườn chiều muộn, gốc ổi già, Sò ngồi nghịch sỏi. Tiếng "cọt… kẹt…" | page-turn |
| 2 | s02-discovery | 15 | Sò bò lại gần rễ ổi: một cánh cửa tí hon bằng gỗ, tay nắm đồng xanh | page-turn |
| 3 | s03-open | 14 | Sò đẩy cửa — **ánh sáng trắng tràn ra như nước** | **cinematic + Veo #1** |
| 4 | s04-meet | 16 | Bước vào vườn: lá úa, đất nứt. Cô Tiên Mây ngồi trên phiến đá, 3 sợi mây rũ xuống | page-turn |
| 5 | s05-mission | 16 | Tiên kể: hạt mưa cuối cùng bị gió cuốn lên cành cao. Sò gật đầu | page-turn |
| 6 | s06-refrain | 14 | Sò giơ tay nắm lại: "Đi tiếp nhé, Sò ơi!" — điệp khúc 1/4 | page-turn |
| 7 | s07-suoi | 16 | Suối chỉ còn bùn nứt. Ếch ngồi trên hòn sỏi, da khô ran | page-turn |
| 8 | s08-ech | 16 | Ếch chỉ lối: men theo vết bùn nứt tới cành khô, phải qua ba bụi gai | page-turn |
| 9 | s09-tochim | 16 | Tổ treo trên cành khô. Chim Non há mỏ, không ra tiếng | page-turn |
| 10 | s10-chimchi | 16 | Chim Non bay vút lên, lượn một vòng, chỉ mỏ về kén sương trên cành cao nhất | page-turn |
| 11 | s11-buigai | 16 | Bụi gai cao hơn Sò, gai khô sắc. Sò nuốt nước miếng | page-turn |
| 12 | s12-tho | 15 | Thỏ Con thò đầu ra khỏi bụi, đào hang mở một lối nhỏ xuyên qua | page-turn |
| 13 | s13-thay | 16 | Nhìn lên: kén sương óng ánh ôm hạt mưa, treo trên cành cao nhất | page-turn |
| 14 | s14-so | 14 | Sò bám cành, nhìn xuống, chân run. Gió thổi tắt nắng | page-turn |
| 15 | s15-cliff | 14 | Trời tối. Tiên gọi: "Đi tiếp nhé, Sò ơi!" — điệp khúc 2/4. Hẹn mai quay lại | page-turn |
| 16 | s16-outro | 12 | Câu dẫn: "Cùng xem tiếp phần sau nhé!" + badge Phần 1 | page-turn |

Tổng: 240s = 4:00.

## 7. Phần 2 — bảng cảnh (240s)

| # | id | giây | Nội dung | Template |
|---|---|---|---|---|
| 1 | p2-s01-intro | 14 | Câu dẫn đọc: tóm tắt phần 1 ≤ 12 từ. Badge Phần 2 | page-turn |
| 2 | p2-s02-sang | 14 | Sáng, sương còn trên cỏ. Sò xách bình nước nhỏ, chạy ra gốc ổi | page-turn |
| 3 | p2-s03-tap | 15 | Cửa mở. Ếch, Chim Non, Thỏ Con đứng chờ sẵn | page-turn |
| 4 | p2-s04-ban | 15 | Bốn cái đầu cúi xuống vẽ kế hoạch trên đất | page-turn |
| 5 | p2-s05-chim | 15 | Chim Non hót, gió thổi cong ngọn cỏ, cành khô hạ thấp xuống | page-turn |
| 6 | p2-s06-tho | 15 | Thỏ Con đào hang dưới bụi gai, đất văng ra sau, lối nhỏ mở dần | page-turn |
| 7 | p2-s07-ech | 15 | Ếch nhảy trước thử ba bước, quay lại: "Đây, gai thưa nhất!" | page-turn |
| 8 | p2-s08-run | 15 | Sò đứng trước lối nhỏ. Tay run. Môi mím | page-turn |
| 9 | p2-s09-ditiep | 15 | Sò nhắm mắt, bước vào. Cả nhóm hô: "Đi tiếp nhé, Sò ơi!" — điệp khúc 3/4 | page-turn |
| 10 | p2-s10-cham | 15 | Đầu ngón tay chạm kén sương. Kén ấm | page-turn |
| 11 | p2-s11-nut | 16 | Kén nứt một đường sáng — **ánh sáng bung ra** | **cinematic + Veo #2** |
| 12 | p2-s12-mua | 16 | Mưa trút xuống vườn, đất nứt khép lại, bùn bắn lên ống chân Sò | **cinematic** |
| 13 | p2-s13-no | 15 | Hoa nở theo từng bước chân. Tiên Mây cười, 3 sợi mây bay lên | **cinematic** |
| 14 | p2-s14-tang | 15 | Tiên đặt vào tay Sò một hạt sương nhỏ, còn ấm | page-turn |
| 15 | p2-s15-nha | 15 | Sò về, mẹ ngồi bậc thềm. "Con đi đâu thế?" | page-turn |
| 16 | p2-s16-moral | 15 | Sò cười: "Con đi tìm mưa cho một khu vườn." Cả nhóm hô lần cuối — điệp khúc 4/4 | page-turn |

Tổng: 240s. Cộng 2 phần: **480s = 8:00**.

## 8. Quyết định kỹ thuật em tự chốt (builder call, anh kiểm)

1. **1 ảnh/cảnh, không 96 ảnh.** Ba trang trong một cảnh dùng chung ảnh cảnh đó, camera dời khác nhau mỗi trang (trang 1 zoom-in 4%, trang 2 pan phải, trang 3 zoom-out). Lật trang là đơn vị đổi trang, không phải đơn vị đổi ảnh, nên mắt bé không thấy lặp. Tiết kiệm 63 lần sinh ảnh so với 1 ảnh/trang.
2. **3 cảnh cinematic liền nhau ở P2** (s11–s13) để cao trào không bị cắt vụn; P1 chỉ 1 cảnh cinematic (s03) làm móc mở cửa.
3. **Clip Veo chỉ 2**: `s03-open` (8s, ≤ 80% của 14s) và `p2-s11-nut` (8s, ≤ 80% của 16s). `p2-s12-mua` chạy camera 2.5D trên ảnh tĩnh để tiết kiệm credit.
4. **Câu dẫn P2 là scene `intro` riêng** trong `script.json` P2, viết trước khi chạy TTS (spec §5.6).
5. **Tên file giao**: `truyen-so-canh-cua-duoi-goc-oi-p1.mp4`, `-p2.mp4`, bản đầy đủ `-full.mp4` nối bằng concat sau khi QC từng phần.

## 9. Hai cổng duyệt

- **Cổng 1 (bây giờ)**: anh duyệt cốt 32 cảnh + thời lượng + bài học. Sửa gì cũng được, sửa càng sớm càng rẻ.
- **Cổng 2**: em chạy `generate-art --dry-run` in 32 prompt ảnh ra file, anh duyệt prompt rồi mới sinh ảnh thật (spec §5.3 bước 5).
- Sau cổng 2 mới `writing-plans` tách bước thi công, rồi mới render.
