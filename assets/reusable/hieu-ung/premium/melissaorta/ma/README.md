# Mã Remotion của kiểu chữ melissaorta

89 kiểu đã có mã, bản tiếng Việt (25/12/2026); 21 kiểu viết theo nhóm: cách gọi ở `NHOM.md`. Anh Long đã khen bộ nhái «rất ưng vì làm rất giống»; hai cuộn mẫu tiếng Việt ở `work/2026-12-24-chu-melissaorta/mau/` (20 kiểu) anh **ưng hết 25/12**; 21 kiểu viết theo nhóm còn chờ anh xem (`ma-89/mau-dot1/`).

```tsx
<Img src={nen} />
<ChuMo kieu="difference-word-flicker-lockup" cau="Căn này|_chưa tới_|*3 tỷ*"
       hop={{ x: 64, y: 170, rong: 505, cao: 600 }} bd={10} kt={70} nen="sang" />
<Img src={nguoiDaTach} />
```

**Viết câu:** `|` xuống dòng · `*từ khoá*` · `_giọng mềm_` (serif nghiêng hoặc viết tay). Chữ, dấu câu viết liền thì nhập vào từ khoá: `(*3 tỷ*)`, `*8*%/năm`.
**Khớp lời:** `moc={[0, 8, 15]}` là khung video bắt đầu của **từng từ** theo thứ tự đọc, tính từ `bd`. Thiếu hoặc thừa mốc là báo lỗi.
**Video minimal:** `chop={false}` (luật `UU-TIEN.md` cấm chớp).
**Nền:** `nen="sang"` hoặc `"toi"` (mặc định). Ảnh hưởng chữ đen thật và độ chồng của chữ viết tay.

| `kieu` | Câu mẫu | Hợp khi |
|---|---|---|
| `difference-word-flicker-lockup` | `Căn này\|_chưa tới_\|*3 tỷ*` | chốt một con số; nền sáng thì số ra màu than, nền tối ra trắng |
| `heavy-lowercase-interlock-rise` | `ngày em\|*cầm được*\|chìa khoá` | sau đầu người nói |
| `big-small-brick-jigsaw` | `*Đừng* ký vội\|khi chưa *đọc*\|trang *cuối*` | câu dài 7-9 tiếng; mỗi dòng một từ khoá |
| `script-serif-over-heavy-sandwich` | `sống giữa\|*trung tâm*\|_Sài Gòn_` | tên riêng, địa danh |
| `weight-contrast-stack` | `trả *trước* ít\|mà vẫn\|nhẹ gánh` | ý đối lập |
| `serif-script-speech-lockup` | `Hôm nay\|_nhận nhà_\|cho *mẹ*` | cảm xúc; `luiDuoi` đẩy dòng dưới sang phải để né người |
| `two-line-roll-up` | `Giá nhà tăng\|_vì hy vọng_\|*chứ không vì số liệu*` | nói liền mạch, luôn còn hai dòng |
| `knockout-bar-behind-head` | `<ThanhKhoet trai="CẮT" phai="LỖ" … />` | đầu người ở giữa khung, nền tối hơn thanh |
| `side-whip-stair-stack` | `*Ba lý do*\|nên xem\|_tận nơi_` | tên riêng, con số; quét ngang. Bản lắc vui: `side-whip-stair-swing` |
| `spread-over-heavy-pendulum` | `đây không phải\|*giấc mơ*` | câu phủ định, bật lại; có đu đưa |
| `glow-rays-keyword` | `Đọc kỹ\|*phụ lục*` | từ quan trọng nhất video, nền áo tối; `[trước người]` |
| `suck-to-head-flash-swap` | `ở đây\|*có gì*\|hay?` | đổi cụm giữa cảnh; kèm `dinhDau`, `<LoeTrang>` rồi cụm mới |
| `wall-corner-stack` | `Mặt tiền\|*bao nhiêu*\|_thì đủ rộng?_` | dán tường, cần `dan` |
| `difference-surface-label` | `cửa kính\|*cao 3 mét*` | nhãn vắt qua hai chất liệu sáng, tối |
| `floor-lying-type` | `sàn trống\|*không cột*` | nằm sàn, cần `dan` |
| `roofline-standing-letters` | `ban công\|*24*\|m² nắng` | đứng trên mái, lan can; `dan` và `hop.dung="duoi"` |
| `<SoKhoi>` = roof-perched-number | `3,2 tỷ` | số khối 3D sau mái; giữ dấu phẩy khỏi bị mái che |
| `<NeonDoi>` = neon-sign-flicker | `Dừng` rồi `Được` | biển đèn sau người, nền tối |
| `<DemSo>` = count-up-sky-glow | `286` + `mét vuông` | số đếm trên trời |
| `<KinhVien>` = liquid-glass-pill | `Nhắn mình nhé` | câu kêu gọi; phải truyền đúng ảnh hoặc video nền |

**Dán lên mặt phẳng thật:** `dan={[[x,y] trên trái, trên phải, dưới phải, dưới trái]}` đo trên khung hình bằng lưới định vị; mảng mỗi khung một bộ để bám máy quay. Khi đó `hop` chỉ còn là cỡ mặt phẳng.

## Ba điều dễ sai
1. **Từ đảo màu ra trắng trơn:** từ `ChuMo` lên tới chỗ chứa nền, không thẻ cha nào được có `transform`, `opacity` < 1, `filter`, `mask`, `will-change`, `isolation`. Muốn đẩy máy thì phóng từng ảnh, đừng phóng thẻ bọc.
2. **Người che chữ:** xem khung tĩnh; chỉ nên che chữ cuối không dấu.
3. **Font:** chép `assets/reusable/fonts/melissaorta/*` và 4 nét `poppins-vn` (ExtraLight, Light, Bold, ExtraBold) vào `public/melissaorta/fonts/`.

## Tệp
`khoa.ts` khoá khối theo mực từng cột · `dong.ts` chuyển động · `phong.ts` font và đo mực · `xep.ts` xếp khối · `kieu.ts`, `kieu-khoi.ts`, `kieu-mat.ts` bảng kiểu · `mat.ts` dán bốn góc · `TiaSang.tsx` tia và quầng · `nhom/` các nhóm kiểu viết sau · `khung-thu.tsx` cảnh thử · `ChuMo.tsx`, `ThanhKhoet.tsx` · `Mau.tsx`, `xem.tsx` cuộn mẫu · `tach_nguoi.py` tách người khỏi ảnh tĩnh bằng Vision của macOS.

## Bản v7 của cảnh 31-89 (anh Long ưng 27/12/2026)
Cách gọi từng kiểu: xem cảnh mẫu ở `nhom/*.xem.tsx`, `Mau.tsx`, `MauThem.tsx`; `NHOM.md` là bản 25/12, chưa có phần dưới đây. Số cảnh ở `../THU-TU.tsv`.
- `nhom/chuyen-dong-goc.tsx`: bảng số theo khung (`theoBang`), loé, máy quay giả.
- `nhom/bam-mat.tsx`: `AnMat` chữ ăn sáng và vân mặt nền (39, 41) · `NguoiTan` người biến mất (40) · `ChuTruocNgu`, `KyVang` lời ngực và chữ ký vàng (51).
- `nhom/bo-tro.tsx`: `GiaSang` giá phát sáng (71) · `ChotGiua` câu chốt giữa (74) · `KeDuoi` lời dưới thanh ngang (77) · `KhienTien`, `LoiKe` hình và câu nối tiếp (78) · `LoiDuoi` lời ngoài bảng (83).
- Cảnh mẫu cần ảnh nền `melissaorta/nen/*`. Ảnh có người thật nên không để trong kho; bản gốc ở `work/2026-12-24-chu-melissaorta/ma-89/so-sanh/pub/`.
- Dựng bằng chrome-headless-shell (`--gl=angle`, không trỏ sang Google Chrome đầy đủ), nếu không sẽ rơi chữ ở vài khung.
- Cảnh 01-30: bản v5b, anh Long ưng 27/12/2026, sửa theo từng khung. Mã thêm: `bayRa` và lối ra theo hàng (`dong.ts`), `chop` riêng từng mảnh và `ruot.chay` (`xep.ts`), `LoeSau` (`LoeTrang.tsx`). Quy tắc rút ra: `../QUY-TAC-CHU.md` mục 16.
- Còn khác gốc: 28 thiếu tia sét, 2 người không đi qua trước chữ, 14 «nhà» mảnh, 30a nâu đen.

## Kiểm sau khi sửa
```bash
node --test src/melissaorta/loi.test.mjs
node src/melissaorta/anh-tinh.mjs src/melissaorta/quet.tsx quet 0 /tmp/quet 1 '{"soCau":120}'   # phải ra 0 hết
```
`quet.tsx` xếp câu ngẫu nhiên qua mọi kiểu rồi đếm điểm ảnh dấu bị dòng khác đè. 25/12: 840 ca, 0 lỗi; đối chứng kéo dòng lên 24 px thì 141/175 ca bị bắt.
Chưa thử: dựng trên VPS Linux, video 25 hình/giây thật, video quay có người di chuyển.
