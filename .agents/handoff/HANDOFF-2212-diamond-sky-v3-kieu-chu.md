# Handoff 22/12/2026: Diamond Sky v3, video review nhà với bộ chữ mới

**Lệnh anh Long:** «Oke. Commit đi em. Chat dài quá thì đổi chat. Sau đó làm lại 1 video với hiệu ứng kiểu mới này cho video review nhà mà a gửi tối qua».
Đã commit `3172ba4` (kiểu chữ, 35 file), CHƯA push. Việc còn lại: dựng v3.

## Đầu vào
- Footage anh gửi 21/12 21:25: `work/2026-12-21-diamond-sky/src/goc.mp4` (720×1280, 30 fps, 100,5 s) = `remotion/public/diamond/goc.mp4`.
- Bản mốc: `work/2026-12-21-diamond-sky/out/diamond-sky.v2.mp4` (41,6 s, 1249 khung). Lưới: `out/luoi2-{a,b,c}.jpg`. Giữ nguyên file cũ.
- Mã v2: `work/2026-12-18-bylucus-kit/remotion/src/diamond/DiamondSky.tsx` (mảng `CANH`: a, play, hold, tieuDe, nhan, kinh). Bàn giao cũ: `HANDOFF-2112-diamond-sky.md`.

## Bộ chữ
- `remotion/src/premium50/kieu-chu.tsx` (33 kiểu, `<ChuKieu kieu dan chot co bd kt nen rong cao/>`), `chu.tsx`; danh mục và cách dùng: `work/2026-12-22-kieu-chu/DANH-MUC.md`; luật: `assets/reusable/hieu-ung/premium/CHUAN-PREMIUM.md`.
- Kiểu 31 `wide-vermilion`, 32 `emerald-serif`, 33 `tall-ink` là ba hướng anh chốt gần nhất («Lấy cả ba»).
- Chữ bám tường, sàn theo máy quay: `assets/reusable/hieu-ung/premium/bam-khong-gian/`, đã làm trên chính footage này (`work/2026-12-22-premium-mau/`, `out/mau-premium.v2.mp4`, anh: «Đạt rồi»). Dữ liệu máy quay: `sfm/du-lieu.json`.

## Lời anh cần giữ
- «Premium của kelssie3 dễ đọc được đó là chữ + hiệu ứng của chữ + font chữ cao cấp».
- «cái tông nền màu nâu ấm kia không đưa vào nhé, chỉ đổi về chữ thôi»: giữ màu và ánh sáng footage gốc.
- Khen «kẻ lưới ô định vị để gắn chữ lên»; dặn «Chú trọng thêm về font, về màu chữ, net chữ, hiệu ứng chữ nhé».

## Gợi ý của chat trước (không phải lệnh anh)
- v2 có chữ serif cùng một kiểu ở mọi phòng cộng 20 nhãn mono giống nhau, nên đều đều từ đầu tới cuối. Đổi chữ là chỗ nâng nhiều nhất.
- Tiết chế: một hệ 2 đến 3 kiểu cho cả video, màu lấy từ phòng (nâu gỗ, kem, xanh thảm); kiểu mạnh dành cho hook, bếp, thẻ kết.
- Kẻ lưới 100 px lên từng khung đặt chữ trước khi gắn; chữ bám tường ở 1 đến 2 cảnh có đường máy đo được.

## Sự thật
Nhãn chỉ ghi thứ nhìn thấy. Bosch đọc được trên hút mùi và lò. Không ghi giá, diện tích, view (cửa sổ xanh nghi là màn LED nhà mẫu). Thẻ kết giữ dòng liên hệ y như v2.

## Kỹ thuật
- Component chữ đọc `useCurrentFrame()`: mỗi cảnh đặt trong `<Sequence>`.
- Viết file mới (`DiamondSkyV3.tsx` + entry riêng), không sửa v2 hay `src/tap50`. Claim `src/diamond` và `src/premium50` trước khi ghi, trả khoá thư mục đầu ra trước khi giao DSH.
- Ảnh tĩnh do Opus; render cả bài qua phiếu DSH, gậy phải trống (`node tools/brain/baton.mjs status`), không render song song. `--scale` nếu dùng phải cho số nguyên.
- Nhạc CC0 và SFX sẵn ở `public/diamond/`; v2 đo −15,9 LUFS.

## Xong khi
`work/2026-12-21-diamond-sky/out/diamond-sky.v3-kieu-chu.mp4` đủ hình và tiếng, đủ dấu tiếng Việt, 0 đoạn đứng im ngoài ý, soi lưới chuyển động đạt, gửi anh kèm so v2. Không commit, push hay đăng khi anh chưa bảo.

## Tiến độ 22/12 14:50 (vẫn ở chat cũ, app chưa mở được chat mới)
- Mã v3 xong: `remotion/src/diamond/DiamondSkyV3.tsx`, entry `src/diamond/xem-v3.tsx` (1486 khung, 49,5 s). Ảnh tĩnh: `work/2026-12-21-diamond-sky/tool/tinh.mjs`, `tool/ghep.py`; ảnh soi ở `qc/v3/`.
- Khác v2: bỏ lớp phủ kem (màu footage gốc), chữ mở đầu đứng trên sàn, mỗi phòng một kiểu chữ theo màu phòng, đổi khung dừng TV (348) và WC 2 (2699) cho nét.
- Thư viện: thêm prop `mau` (đổi màu từ chính), màu `hongdat`, `lamsau`, kiểu 34 `rose-italic`. Chưa chép sang kho, chưa commit.
- Phiếu `diamond-sky-render-v3-2212` đã giao. Xong thì verify, soi lưới, gửi anh.

## Xong 22/12 chiều: bản giao v3b
- `out/diamond-sky.v3b-kieu-chu.mp4` (gốc, 1580 khung, 52,7 s, −15,9 LUFS), `out/diamond-sky.v3b-gui.mp4` (26,8 MB, đã gửi anh). QC 6/6, đã soi lưới. Chờ anh xem.
- `v3-kieu-chu.mp4` là bản hỏng (câm nhạc 8 s cuối, nhãn thứ hai 0,6 s), chưa gửi anh.
- Bài học: nhạc 42 s ngắn hơn video, LUFS trung bình vẫn xanh. Phiếu render phải có `silencedetect`. Nhạc này lặp đúng mỗi 10 s nên nối ở giây 30 sang giây 10 là khít.
- Thẻ kết đứng yên 1,7 s cuối là cố ý, để đọc số điện thoại.
- Chưa commit: v3 (nằm trong work/, git bỏ qua), kiểu 34 và prop `mau` trong kho, phiếu, handoff này.

## Anh Long duyệt v3b (22/12)
- Lời anh: «Ưng, giữ bản này». Bản chốt: `out/diamond-sky.v3b-kieu-chu.mp4`. Kiểu 34 và nhịp mở đầu 1,5 giây giữ nguyên.
- Anh chưa trả lời riêng về commit; chưa bảo push hay đăng.
