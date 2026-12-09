# Task: B0 chẩn đoán chuyển động + B-roll bằng số đo (giáo trình cdbr, PHIẾU NHÁP)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=anh-long-0112
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-01T16:28+07:00
map_note=khong-doi: bài luyện DSH, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0/**
qc=cd work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts && shasum -a 256 -c SHA256SUMS > /dev/null
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0; test -s $B/chan-doan.json && jq -e '(.v4.luat_truot | type == "array") and (.p07.luat_truot | type == "array")' $B/chan-doan.json > /dev/null
qc=K=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts; B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0; Q=/tmp/cdbr-b0-qc; L3=work/2026-11-30-mth-luot3-kin; bash $K/kiem_video.sh $L3/output/final_master_1080x1920.v4.mp4 $L3/work/remotion/scene_manifest.json $Q v4 > $Q.v4.txt; grep '^FAIL' $Q.v4.txt | cut -f2 | sort > $Q.a; jq -r '.v4.luat_truot[]' $B/chan-doan.json | sort > $Q.b; cmp -s $Q.a $Q.b
qc=K=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts; B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0; Q=/tmp/cdbr-b0-qc; bash $K/kiem_video.sh "skills/minimal-talking-head/Reference folder/ref_12.mp4" - $Q p07 > $Q.p07.txt; test "$(grep -c '^FAIL' $Q.p07.txt)" -eq "$(jq '.p07.luat_truot | length' $B/chan-doan.json)"
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0; test "$(jq -r '[.v4.bang_chung[].luat] | unique | length' $B/chan-doan.json)" -eq "$(jq '.v4.luat_truot | length' $B/chan-doan.json)"
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0; n=$(jq -r '.v4.bang_chung[].anh' $B/chan-doan.json | sort -u | wc -l); m=$(jq -r '.v4.bang_chung[].anh' $B/chan-doan.json | sort -u | xargs ls 2>/dev/null | wc -l); test "$n" -ge 1 && test "$n" -eq "$m"
-->

## Mục tiêu
Chẩn đoán vì sao video v4 lượt 3 xa chuẩn về chuyển động và B-roll, CHỈ dựa trên số đo của bộ kiểm, và chứng minh bằng khung hình. Đối chiếu một video chuẩn (P07) để thấy bộ kiểm không báo động giả.

## Vũ khí bắt buộc
Không dùng Power Bundle (bài đo, không dựng). Đọc `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/02-luat-cho-dsh.md` mục 1-2 trước.

## Input
- v4: `work/2026-11-30-mth-luot3-kin/output/final_master_1080x1920.v4.mp4` + `work/2026-11-30-mth-luot3-kin/work/remotion/scene_manifest.json`
- P07: `skills/minimal-talking-head/Reference folder/ref_12.mp4` (chỉ đọc), không có manifest (dùng `-`)
- Bộ kiểm (chỉ đọc): `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/`

## Việc phải làm
1. `bash <scripts>/kiem_video.sh <v4> <manifest> work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0/do v4`, rồi chạy lại với P07 và `-`, tag `p07`.
2. Với mỗi luật FAIL của v4: mở file `.tsv` tương ứng, tìm giây làm luật trượt (vd dòng `su_kien` có `doi_khung=0` cho CD5, khối dài nhất cho CD2), dựng ảnh bằng `luoi_khung.py --luc <giây>` vào `b0/`.
3. Ghi `b0/chan-doan.json` đúng dạng: `{"v4": {"luat_truot": ["CD1", ...], "bang_chung": [{"luat": "CD1", "giay": 30.0, "anh": "work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0/v4_cd1.jpg", "so_do": "19,8 điểm cắt/phút", "giai_thich": "≤ 20 từ"}]}, "p07": {"luat_truot": [], "bang_chung": []}}`. Đường dẫn `anh` tương đối từ gốc workspace.
4. Ghi `b0/RESULT.md` ≤ 20 dòng: luật trượt, 3 nguyên nhân gốc theo số đo, chỗ nào bộ kiểm có thể sai (Haar, nhãn khai).

## Acceptance (đo được)
- [ ] Tập `luat_truot` của v4 trùng đúng tập FAIL khi chỉ huy chạy lại bộ kiểm; của P07 có cùng số phần tử với số FAIL chạy lại.
- [ ] Mỗi luật trượt có ≥ 1 bằng chứng; mọi ảnh khai báo đều tồn tại.
- [ ] Tất cả `qc=` pass; không đụng file ngoài `write_scope`.

## Ràng buộc
- Không sửa bộ kiểm, không chép bộ kiểm sang chỗ khác để sửa ngưỡng. Không ghi vào `skills/` (AGENTS §16) hay thư mục lượt 3.
- Không đoán: số nào không có trong `.tsv` thì ghi "không đo được", không bịa.
- Khoá render đang bận (`kiem_video.sh` exit 3) thì chờ 5 phút rồi chạy lại, tối đa 3 lần.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
