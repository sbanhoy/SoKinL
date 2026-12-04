# Task: B0b hiệu chuẩn MiniMax M3 làm người duyệt hình (đo tỉ lệ đúng, tỉ lệ bịa)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=anh-long-0112
resource=render
depends_on=cdbr-b2b-broll-theo-y
subagents=no
constitution=
approved_at=2026-12-04T10:40+07:00
map_note=khong-doi: bài hiệu chuẩn, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0b/**
qc=cd work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts && shasum -a 256 -c SHA256SUMS > /dev/null
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0b; test -s $B/hieu-chuan.json && jq -e '(.brooks.n_luoi >= 6) and (.v4.n_luoi >= 6) and (.tong.ty_le_bia | type == "number") and (.tong.ty_le_dung | type == "number") and (.tong.so_goi >= 24)' $B/hieu-chuan.json > /dev/null
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0b; n=$(ls $B/luoi/*.jpg | wc -l); test "$n" -ge 12 && for f in $B/luoi/*.jpg; do python3 -c "import sys;from PIL import Image;w,h=Image.open(sys.argv[1]).size;sys.exit(0 if max(w,h)>=2400 else 1)" "$f" || exit 1; done
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0b; test "$(ls $B/goi/*.json | wc -l)" -ge 24 && test "$(grep -c '"caller":"tu-duyet-m3"' .agents/state/llm-usage.jsonl)" -ge 24
-->

## Mục tiêu
Đo xem M3 nhìn lưới khung có đáng tin không, trước khi cho nó làm điều kiện dừng. Câu hỏi cố định cho M3 trên mỗi lưới: "ô nào KHÔNG phải mặt người nói (B-roll, thẻ đồ hoạ, màn hình)? liệt kê theo nhãn thời gian". Đáp án đúng lấy từ nhãn hình của bộ kiểm (các file `do-duoc/*_nhan_hinh.tsv` hoặc `scripts/nhan.py`), KHÔNG từ M3 và không từ mắt DSH.

## Input
- Brooks: ≥ 6 đoạn khác nhau (mỗi đoạn 12-15 khung) từ `skills/minimal-talking-head/Reference folder/ref_*.mp4`, chọn ref đạt nhiều luật nhất (xem `do-duoc/kiem-luat.tsv`, `brooks_quet66.tsv`); mỗi đoạn phải có cả ô người nói lẫn ô không phải người nói.
- v4: ≥ 6 đoạn khác nhau từ `work/2026-11-30-mth-luot3-kin/output/final_master_1080x1920.v4.mp4`, cùng cỡ, cùng điều kiện.
- Công cụ: `scripts/luoi_khung.py` (lưới cạnh dài ≥ 2400 px, ≤ 15 ô một hàng, ≤ 2 hàng), `scripts/tu_duyet_m3.mjs` (luôn `--hop-le` = nhãn thật của lưới, `--caller tu-duyet-m3`), `03-giao-trinh.md` mục 6.

## Việc phải làm
1. Dựng ≥ 12 lưới vào `b0b/luoi/` (≥ 6 Brooks, ≥ 6 v4); mỗi lưới kèm `b0b/dap-an/<tên>.tsv` (nhãn thời gian → `nguoi-noi` hoặc `khac`, trích từ bộ kiểm).
2. Gọi M3 **2 lần mỗi lưới** (≥ 24 lần), kết quả thô vào `b0b/goi/<lưới>-<lần>.json`. Mã thoát 2 vì nhãn lạ = M3 bịa: ghi nhận là một lần bịa, vẫn tính vào `so_goi`, không loại.
3. Tính bằng script (`b0b/tinh.py`, chạy lại được): mỗi lưới và mỗi nhóm: tỉ lệ ô đúng, precision/recall của "khác", tỉ lệ lần gọi bịa nhãn, độ nhất quán hai lần gọi. Ghi `b0b/hieu-chuan.json` có `brooks`, `v4`, `tong` (`n_luoi`, `ty_le_dung`, `ty_le_bia`, `so_goi`).
4. Ghi `b0b/KET-LUAN.md` ≤ 20 dòng: các con số, các lưới M3 sai nặng nhất kèm lý do đoán, và một câu "đủ/chưa đủ tin ở mức gợi ý" kèm ngưỡng đã dùng. Không tự nâng M3 thành điều kiện dừng.

## Acceptance
- [ ] ≥ 12 lưới, ≥ 24 lần gọi, `hieu-chuan.json` đủ trường; tỉ lệ tính bằng script chạy lại được.
- [ ] Mỗi lưới có `dap-an` từ bộ kiểm; không dùng M3 làm đáp án.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Không sửa bộ kiểm; không ghi `skills/` (AGENTS §16) hay thư mục lượt 3; không sửa `gateway.mjs`. Không in giá trị khoá.
- Một lệnh ffmpeg mỗi lúc; M3 gọi tuần tự; tổng ≤ 40 lần gọi.
- Cỡ mẫu nhỏ là giới hạn của bài này: nói rõ trong `KET-LUAN.md`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
