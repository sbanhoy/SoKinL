---
name: tieng-dong
description: Tiếng động (SFX) cho 89 bộ chữ Melissa, anh Long duyệt cả bảng 28/12/2026. Dùng khi ghép tiếng vào video có chữ Melissa.
---
# Tiếng động cho 89 hiệu ứng Melissa

**ĐANG DÙNG (28/12/2026):** anh Long duyệt cả bảng 15 tiếng A–O. Bảng, tiếng, máy ghép, bộ kiểm nằm ở `assets/reusable/hieu-ung/premium/melissaorta/tieng/` (đọc README ở đó). Skill này chỉ còn góp máy đo mốc `do-cham/`. KHÔNG dùng `dat-tieng.py`, `kho/` và 89 dòng cũ trong `BANG-GHEP.tsv`: đó là bộ tiếng anh đã chê. Mọi ghi chú «dừng», «đóng» bên dưới là lịch sử trước ngày này.

**TẠM DỪNG (anh Long, 27/12/2026):** cất phần tiếng động, video chỉ giữ giọng nói. Không làm thêm, không gửi thêm mẫu tiếng nào tới khi anh mở lại. Bộ loé sáng v1 anh KHÔNG ưng; bộ quất máy chưa làm. Nếu mở lại: sửa lỗi đục trước (`loe/lam.py` cắt gần hết phần trên 4 kHz, vì phổ gốc tách được thiếu dải cao), đừng tin điểm khớp phổ đó, và hỏi anh chỗ chưa ưng.

**ĐÍNH CHÍNH (27/12/2026, anh Long chỉ ra):** câu «Melissa không gắn tiếng cho chữ/hiệu ứng» là SAI, do đo bằng độ to, bị nhạc và giọng che. Dò khớp sóng thấy cô ấy có BỘ TIẾNG dùng lại: 11 họ tiếng ở ≥ 4 video. Anh muốn **bộ đôi preset: hiệu ứng + tiếng của chính nó**; tiếng nâng (riser) là trường phái khác, cô ấy cố ý thả riêng, KHÔNG phải preset. Rõ nhất: họ 5 = loé sáng cháy khung, 9 video. Họ 1 = 47 video, nhiều cảnh nhoè máy, có thể còn gộp vài tiếng gần giống. Thẻ logo `brand-logo-card-stack` và `brand-logo-caption-list` ở các video khác nhau dùng chung một tiếng. Số liệu và mã: `work/2026-12-27-tieng-dong/ten/{capdoi.py,ho.py,ho.json,ho.jpg}`. Việc kế: tách từng họ, ghép họ với loại hiệu ứng, rồi mới tìm bản sạch dùng hợp lệ. Chưa ghép tiếng vào video nào khi anh chưa duyệt.

**ĐÃ ĐÓNG (anh Long chốt 27/12/2026): «Bỏ tiếng động. Video chỉ giữ giọng nói».** Không gắn tiếng động vào video, không làm thêm mẫu. Chỉ mở lại khi anh bảo.

**DỪNG (27/12/2026):** anh Long nghe mẫu 0150 v8 (chỉ giọng + ba tiếng dâng tự tạo) và nói «tào lao rồi». Cả hai cách, tiếng từng chữ và tiếng dâng, đều bị chê. Không gắn tiếng động vào video nào, không tự làm thêm mẫu; chỉ làm lại khi anh đưa mẫu tiếng anh thích hoặc bảo làm. Bản dùng được: `work/2026-12-27-tieng-dong/giao/bat-tieng-0150.v7-khong-tieng.mp4`.

**27/12, sau khi nghe ba cuộn 89 kiểu, anh Long chê «không premium 1 chút nào».** Đo tiếng gốc Melissa (110 mốc chữ, 49 video): lúc chữ vào, tiếng gốc hầu như không nhảy hơn mốc ngẫu nhiên. Cô ấy dùng nền nhạc + giọng + ít tiếng dâng dài 1,5-2,5 giây dẫn tới chỗ đổi cảnh, không gắn tiếng cho từng chữ. Cách «mỗi chữ một tiếng» của skill này là sai so với gốc; ĐỪNG nối thêm video tới khi anh duyệt hướng mới. Số đo: `work/2026-12-27-tieng-dong/goc/`.

Hướng đang thử (anh Long chọn 27/12): **không nhạc, chỉ giọng và ít tiếng dâng dài ở chỗ đổi ý**, bỏ tiếng từng chữ. Mẫu `work/2026-12-27-tieng-dong/giao/bat-tieng-0150.v8-dang-dai.mp4`, mã `work/2026-12-27-tieng-dong/dang/lam.py`; đã gửi, chờ anh nghe. Chưa đưa vào máy chung.

**Trạng thái trước đó 27/12/2026:** anh Long nghe mẫu 0150 v7 và **chốt mức nhẹ làm chuẩn** (`--muc nhe`, cũng là mặc định). Đã nối vào ba cuộn đủ 89 kiểu và hai cuộn quét trên lời thật ở `work/2026-12-27-tieng-dong/con-lai/`; các cuộn này anh chưa nghe. `day` chỉ dùng khi anh bảo.

## Chạy (từ gốc workspace)
```bash
S=skills/tieng-dong; P=.venv-mlx/bin/python
node $S/do-cham/cham-ke-hoach.mjs <ke-hoach.json> <public đã dựng> <su-kien.json>   # đo khung chạm trên đúng lời, đúng fps
$P $S/dat-tieng.py <video.mp4> <su-kien.json> <ra.mp4> --muc nhe                    # hoặc day; không ghi đè tệp cũ
$P $S/kiem.py <video gốc> <ra.mp4>                                                 # HỎNG thì không giao
.venv-vfx/bin/python $S/soi-luoi.py <video> <su-kien.json> <ra.jpg> [y0 y1]        # bắt buộc soi: ô đỏ là khung kêu
node $S/do-cham/cuon-mau.mjs <từ> <đến> <su-kien.json>                             # riêng cuộn so sánh 89 kiểu (video câm)
```
`cham-ke-hoach` phải báo «hỏng: []». Kế hoạch phải là đúng bản đã dựng ra video (cùng fps, cùng số khung). Thư mục public phải là thư mục đã dựng ra video đó.

## Tệp
| tệp | việc |
|---|---|
| `kho/kho-tieng.json`, `kho/tieng/` | 39 tiếng, 14 nhóm: loại, mốc, đỉnh, độ to, tông, nguồn, giấy phép. Lớp thu CC0 từ Freesound (đã xác nhận trên từng trang, `kho/nguon.json`) chồng với lớp tự tạo |
| `kho/lam-kho.py` | công thức của từng tiếng; sửa tiếng thì sửa ở đây rồi chạy lại |
| `BANG-GHEP.tsv` | hiệu ứng → tiếng, đủ 89 kiểu và 8 chuyển cảnh, có lý do; `im` là cố ý để im |
| `cham.json` | khung chạm mẫu của 89 kiểu, sinh bằng `do-cham/kho-cham.mjs` |
| `dat-tieng.py` | mức `nhe` và `day`, độ to từng nhóm, né lời, giữ đỉnh: hằng số ở đầu tệp |

## Luật (mỗi luật có phép thử)
- **Mốc:** va đập rơi vào khung chữ chạm, gió có đỉnh ở khung nhanh nhất hoặc chỗ cắt, dồn có đỉnh ở khung chữ rời đi. Lệch ≤ 1 khung, đo trên tệp giao.
- **Chữ chính** là phần `*nhấn*` trong kế hoạch, có số thì lấy số. Không lấy chữ to nhất: từng rơi vào «khoảng» thay vì «10 m».
- **Lời là gốc:** không đụng vào tiếng nói; chỉ tiếng động bị hạ (giữa 7 dB, trầm 2, cao 3 khi có lời).
- **Ít tiếng:** hai cụm cách ≥ 0,9 s (nhẹ) hoặc 0,45 s (dày); cú máy chỉ có tiếng khi đứng riêng ≥ 1,2 s. Không tự thêm nhạc.
- Không dùng kho Multiply Sound. Tiếng mới phải CC0 xác nhận trên trang gốc.

## Bẫy đã gặp
- Chữ sống ngắn: máy từng nhầm cú rời đi thành cú vào (số «10» báo trễ 14 khung). Sửa bộ đo thì chạy lại `kho-cham.mjs` và so với `cham.json` cũ.
- **Bộ kiểm xanh vẫn sai mốc:** nó chỉ đo tiếng có rơi đúng khung đã ghi, không biết khung đó đúng hay sai. Ba cuộn 89 kiểu xanh hết mà soi lưới ra khoảng 14 cảnh sai.
- Đo phải theo khung của clip gốc như `NoiClip` (`doan[].tuKhung`): giờ từng từ trong props là khung clip gốc. Quên đổi thì cuộn ghép nhiều đoạn báo mọi chữ chạm ngay khung đầu.
- `DoiNen` chờ `onVideoFrame`: video giả phải báo khung, không thì máy đo treo.
- Kế hoạch có khi ghi `kieu: "x"`: tên kiểu tra theo component ở `do-cham/goi.json`; kho thêm component mở thì sinh lại từ `kho.json`.
- Bộ kiểm không biết chọn nhầm chữ: luôn xuất lưới khung quanh mốc chạm và soi trước khi giao.
- Chép lời để thử độ rõ: phải có bản đối chứng (gốc giảm 0,7 dB), vì whisper tự dao động khoảng 2%.
- Claude không nghe được tiếng: số đạt không có nghĩa là hay. Anh Long nghe mới là chốt.

Kiểm mã: `node --test skills/tieng-dong/do-cham/*.test.mjs` và, trong thư mục skill, `../../.venv-mlx/bin/python -m unittest test_dat_tieng`.
