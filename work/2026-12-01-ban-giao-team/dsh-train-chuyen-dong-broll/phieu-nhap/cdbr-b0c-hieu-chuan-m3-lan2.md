# Task: B0c hiệu chuẩn M3 lần 2: mẫu lớn hơn, gọi lặp, chuẩn bị chỗ cho đáp án do người soi bằng mắt

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=120
risk=R1
approved_by=anh-long-0112
resource=render
depends_on=cdbr-b0b-hieu-chuan-m3
subagents=no
constitution=
approved_at=2026-12-04T11:30+07:00
map_note=khong-doi: bài hiệu chuẩn, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0c/**
qc=cd work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts && shasum -a 256 -c SHA256SUMS > /dev/null
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0c; n=$(ls $B/luoi/*.jpg | wc -l); test "$n" -ge 36 && for f in $B/luoi/*.jpg; do python3 -c "import sys;from PIL import Image;w,h=Image.open(sys.argv[1]).size;sys.exit(0 if max(w,h)>=2400 else 1)" "$f" || exit 1; done
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0c; test "$(ls $B/goi/*.json | wc -l)" -ge 108 && test -s $B/m3-theo-o.tsv && test -s $B/tinh.py
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0c; test "$(awk -F'\t' 'NR>1' $B/ke-hoach-luoi.tsv | cut -f1 | sort -u | wc -l)" -ge 36 && test "$(grep -c '^brooks' $B/ke-hoach-luoi.tsv)" -ge 18 && test "$(grep -c '^v4\|^luot3' $B/ke-hoach-luoi.tsv)" -ge 12
-->

## Mục tiêu
Kết quả B0b (84 % ô đúng, Brooks 68 %) chưa kết luận được vì đáp án của bộ dò mặt có lỗi: chỉ huy xem mắt L05, L06 thấy 14 ô key sai (bộ dò bỏ sót mặt to, mặt nghiêng). Bài này gọi M3 nhiều lần hơn trên nhiều lưới hơn, để người soi bằng mắt (làm sau, KHÔNG phải DSH) lập đáp án chuẩn. DSH không tự lập đáp án và không dùng M3 làm đáp án.

## Việc phải làm
1. Đọc `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0b/{KET-LUAN.md,chon_luoi.py,dung_luoi.sh,goi_m3.sh,tinh.py,ke-hoach-luoi.tsv,luat-b0b.md}`; dùng lại luật L1 nguyên văn (`luat-b0b.md`) và công cụ, không đổi chữ luật.
2. Dựng ≥ 36 lưới vào `b0c/luoi/`: 12 lưới của B0b (cùng đoạn, đặt tên `L01..L12`) + ≥ 24 lưới MỚI (đoạn khác, ≥ 12 từ Brooks `ref_*.mp4` khác nhau nhiều ref nhất có thể, ≥ 12 từ v4/các bản lượt 3 `work/2026-11-30-mth-luot3-kin/output/*.mp4`). Mỗi lưới 12 ô, cạnh dài ≥ 2400 px, nhãn thời gian dưới ô. Bảng `b0c/ke-hoach-luoi.tsv` cùng định dạng B0b (cột 1 tên, cột 2 `brooks:...` hoặc `v4:...`).
3. Gọi M3 **3 lần mỗi lưới** (≥ 108 lần), tuần tự, `--hop-le`, `--caller tu-duyet-m3`, thô vào `b0c/goi/<lưới>-<lần>.json`. Mã thoát 2 (bịa nhãn) tính là 1 lần bịa, vẫn tính vào số gọi. Trần 130 lần.
4. Xuất `b0c/m3-theo-o.tsv` (cột: lưới, ô, số lần M3 trong 3 lần nói "khac", số lần bịa). Không đưa nhãn của bộ dò mặt vào file này.
5. `b0c/tinh.py` (chạy lại được): đọc `m3-theo-o.tsv` + đáp án vào `b0c/dap-an-mat/<lưới>.tsv` (cột ô, nhan = `nguoi-noi`|`khac`|`mo-ho`; chưa có thì ghi `THIEU` và dừng nhẹ, không bịa). Tính theo nhóm brooks/v4, loại ô `mo-ho` ra khỏi mẫu số và ghi riêng số ô `mo-ho`: tỉ lệ ô đúng (đa số 3 lần), tỉ lệ đúng từng lần gọi, precision/recall "khac", độ nhất quán 3 lần, tỉ lệ bịa. Chạy thử trên đáp án bộ dò mặt cũ chỉ để kiểm script, ghi rõ "THỬ SCRIPT".
6. `b0c/KET-LUAN.md` ≤ 20 dòng: nói số liệu đã có và số liệu chưa có (chờ đáp án mắt). KHÔNG kết luận "đủ/chưa đủ tin" khi `dap-an-mat/` chưa đủ 36 file.

## Acceptance
- [ ] ≥ 36 lưới, ≥ 108 lần gọi, `m3-theo-o.tsv`, `tinh.py` chạy lại được.
- [ ] Không dùng M3 hay bộ dò mặt làm đáp án cuối; không đụng file ngoài `write_scope`.

## Ràng buộc
- Không sửa bộ kiểm, `skills/`, `gateway.mjs`; không in giá trị khoá; một lệnh ffmpeg mỗi lúc; M3 tuần tự.
- Mẫu mới phải chọn đoạn có cả ô người nói lẫn ô khác khi có thể; ghi rõ ref/đoạn nào không có.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
