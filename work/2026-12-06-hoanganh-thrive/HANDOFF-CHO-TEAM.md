# HANDOFF — preset màu @hoanganh_thrive (v5)

## Đã xong

- `ghep/<id>.json`: danh sách màu tác giả NÓI (từ `loi2`, mốc từng từ).
- `the-luoi.json`: thẻ màu tìm bằng lưới + ảnh trung vi theo thời gian.
- `presets.json` / `PRESETS.md` / `presets.css`: 45 bộ / 132 thẻ / 15 video.
- `NGHI-TRON.md`: 5 ca lệch họ màu, 0 thẻ không được nói.

## Còn lại cho team

1. 1 ca THIẾU THẺ (`qc-mat/thieu-the/`, 3 khung quanh `t_noi` mỗi ca):
   - `7710224812471258375` bộ 3 nói **do** ở 17.64 s (khung: 7710224812471258375-do-t17.64-1.png)
2. 5 ca lệch họ màu cần người soi (`NGHI-TRON.md`).
3. 52 video còn lại chưa có thẻ màu (ngoài phạm vi task v5).

## Nghiệm thu độc lập + sửa theo nhãn in (chat lính, 07/12, chốt 23:00) — đọc mục này trước
**Luật anh Long:** mã = đúng mã tác giả IN trên thẻ, không lấy màu đo pixel.
- Đã đọc bằng mắt nhãn của cả **132 thẻ** (ảnh trung vị nhiều khung, phóng 5-10 lần). Bảng đáp án: `qc-mat/nhan-doc-mat.json`. Bộ kiểm mới `tools/kiem-nhan-in.py` so mọi mã với bảng này.
- **Sửa 19 mã theo nhãn in** (`sua_tu` giữ mã cũ):
  - 8 mã là thẻ trước đây lấy theo pixel (vd `#0571E1`→`#0672E1`, `#030307`→`#030407`, `#99C8CF`→`#9AC9CF`);
  - 11 mã do OCR lẫn B/8, D/0, A/4 (vd `#1A2B41`→`#1A2841`, `#A31018`→`#A31C1B`, `#FD5504`→`#FD550A`).
- **Nhãn in nhầm từ gốc → dùng MÀU THẬT (anh Long chốt 07/12):** bộ «Cam - Trắng tuyết - Xanh acid» (video `7705679543725608199`, bộ 2). Tác giả chép nhãn từ thẻ khác: thẻ đỏ cam in `#E0F354`, thẻ xanh nõn in `#83FD80`. Mã lưu là màu thật đo trên hình: `#F02B0B` và `#C6FF01`, `nguon=mau_that`. Nhãn in giữ ở trường `nhan_in`. Ảnh kiểm chứng: `qc-mat/nhan-nham-bo16.png`.
- **Video `7708998828560534802` bị chỉnh màu toàn cục:** nhãn in `#329DD2` / `#EB2F33`, nhưng trên hình trông sáng hoặc đỏ hơn. Vẫn lấy theo nhãn.
- **Sửa 2 tên** (`ghi_chu_ten`):
  - «Xanh than đậm - Tím điện - Xanh neon»: theo phụ đề của tác giả.
  - «Kem nhạt - Đỏ burgundy - Vàng bơ»: tác giả nói và ghi phụ đề "xanh nhạt", nhưng thẻ `#FDEFD6` là màu kem, nên tên đặt theo màu thẻ. `mau_noi` giữ nguyên lời tác giả.
- **Soi lưới 45 khung bằng chứng:** 45/45 bộ đúng thẻ, không trộn bộ. Bộ Kin (`7710566099250728199` bộ 1) đọc nhãn được `#111217 #DFE5EB #EF233C`, đúng.
- **3 bộ 2 thẻ** (video `7715329314958445842`) là đúng: video đó phối từng cặp màu.
- **Ca «thiếu thẻ đỏ» là báo nhầm:** tác giả nói lại "sắc đỏ" khi thẻ `#B11722` đang hiện.
- **4 bộ kiểm đều OK:** `kiem.py`, `kiem-mau-mau.py`, `kiem-loi-the.py`, `kiem-nhan-in.py`. Ở `kiem-mau-mau.py` em chỉ sửa một chỗ: thẻ đã sửa theo nhãn thì được so với bản quét bằng cả mã cũ (`sua_tu`).
- **Chạy lại:** `ghep5.py` sẽ ghi đè các chỗ sửa. Nếu chạy lại thì chạy tiếp `tools/sua-nhan-in.py`, rồi `tools/xuat5.py`; `kiem-nhan-in.py` sẽ bắt nếu sai ngược. Bản trước khi sửa: `_archive/v5-truoc-sua-nhan/`.
- **Luật chốt:** mã lấy theo nhãn tác giả in. Chỉ khi nhãn rõ ràng không phải màu của thẻ (chép nhầm từ thẻ khác, các thẻ khác cùng khung vẫn khớp) thì dùng màu thật, ghi nhãn in vào `nhan_in` và có ảnh kiểm chứng.
- **Vai trò (anh Long chốt 07/12):** tác giả luôn nói theo thứ tự A = **nền**, B = **chữ**, C = **nhấn** ("thêm chút…"); bộ 2 màu là nền + chữ (đã soi mẫu web ở video `7715329314958445842`). Trường `vai_tro` (nen/chu/nhan) được gắn theo thứ tự tác giả NÓI, trùng thứ tự thẻ hiện, KHÔNG theo vị trí thẻ (bộ «Xanh cobalt - Tím mận - Hồng neon»: thẻ cobalt ở cột phải nhưng được nói trước). `presets.css` có thêm biến `--hoanganh-<bộ>-nen/-chu/-nhan`. Script `tools/gan-vai-tro.py`, bộ kiểm `tools/kiem-vai-tro.py`.
- **8 bộ có tương phản chữ/nền dưới 3:1, thêm 1 bộ sát mức 3,0:1** («Xanh da trời - Trắng mây - Đỏ hổ phách») (trường `tuong_phan_nen_chu`, có ⚠ trong `PRESETS.md`). Soi mẫu web của tác giả (`qc-mat/vai-tro-mau-web-tac-gia.jpg`): có bộ dùng B làm tít lớn (Xám-Kem), có bộ để chữ trắng và dùng B làm mảng phụ (Đen-Xanh-Cam, Cobalt-Tím mận). Dùng B cho chữ thường thì phải kiểm lại độ dễ đọc.
- **Sửa thêm 1 tên:** «Xanh cobalt - Tím mận - Hồng neon» (whisper chép "tìm mận", DSH sót thẻ `#301638`).
- **Chạy lại theo thứ tự:** `ghep5.py` → `sua-nhan-in.py` → `gan-vai-tro.py` → `xuat5.py` → 5 bộ kiểm.
