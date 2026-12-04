# Task: B0d thử bản sửa bộ dò mặt (thêm mặt nghiêng) và đo trên đáp án mắt, KHÔNG thay file gốc

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=anh-long-0412
resource=render
depends_on=cdbr-b0c-hieu-chuan-m3-lan2
subagents=no
constitution=
approved_at=2026-12-04T17:10+07:00
map_note=khong-doi: thử bản sửa trong chay/b0d, chưa thay scripts/
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0d/**
qc=cd work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts && shasum -a 256 -c SHA256SUMS > /dev/null
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0d; test -s $B/so-sanh.json && jq -e '(.cu.ty_le_khop_mat | type == "number") and (.moi.ty_le_khop_mat | type == "number") and (.n_o_so_sanh >= 300)' $B/so-sanh.json > /dev/null
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0d; test -s $B/scripts-moi/nhan.py && test -s $B/scripts-moi/do_broll.py && test -s $B/KET-LUAN.md && test -s $B/hoi-quy.tsv
-->

## Mục tiêu
Haar frontal bỏ sót mặt to, mặt nghiêng (14/288 ô B0b sai key; chỉ huy xem mắt L05, L06). Thử thêm `haarcascade_profileface` (lật ảnh bắt cả hai phía) và đo xem nhãn máy khớp đáp án mắt tốt hơn không. Đọc `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/../DE-XUAT-SUA-BO-DO-MAT.md` trước (đường: `work/2026-12-01-ban-giao-team/DE-XUAT-SUA-BO-DO-MAT.md`).

## Việc phải làm
1. Chép `scripts/nhan.py` và `scripts/do_broll.py` sang `b0d/scripts-moi/`; KHÔNG sửa file trong `scripts/`. Trong bản chép: thêm profileface (trái + phải bằng lật ảnh) cùng ngưỡng ≥ 12 % bề rộng, giữ nguyên mọi tham số khác; ghi diff vào `b0d/scripts-moi/DIFF.txt`.
2. Đáp án mắt: `chay/b0c/dap-an-mat/*.tsv` (36 lưới, nhãn nguoi-noi|khac|mo-ho). Dựng lại nhãn máy cho đúng các ô đó bằng bản CŨ và bản MỚI (tham khảo `chay/b0c/{quet_nhan.py,dap_an_thu.py}` để biết cách dò từng ô). Loại ô `mo-ho`. Ghi `b0d/so-sanh.json`: `n_o_so_sanh`, `cu` và `moi` mỗi bên `ty_le_khop_mat`, `fp`, `fn` (người nói bị gán khac; khac bị gán nguoi-noi), kèm tách brooks/v4.
3. Hồi quy: chạy `kiem_video.sh`-tương-đương với bản mới trên `ref_12.mp4` (P07, phải vẫn 13/13) và v4 (phải vẫn 1/13) và B2b `preview_540.mp4`; bảng `b0d/hoi-quy.tsv` (video, luat, cu, moi). Không đổi nhãn bộ kiểm thật; nếu bản mới làm luật nào khác đi thì ghi rõ.
4. `b0d/KET-LUAN.md` ≤ 15 dòng: số liệu, ô mới bắt đúng / ô mới sai thêm, và một câu "nên / chưa nên thay vào scripts/" kèm lý do. Không tự thay file gốc.

## Acceptance
- [ ] `so-sanh.json` ≥ 300 ô; `scripts-moi/` có hai file; `hoi-quy.tsv` có P07, v4, B2b; `DIFF.txt` nhỏ gọn.
- [ ] Không đụng file ngoài `write_scope`; không sửa `scripts/`, bộ kiểm, `skills/`.

## Ràng buộc
- Một lệnh ffmpeg mỗi lúc; không in khoá; không gọi M3 (bài này chỉ đo bộ dò mặt).

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
