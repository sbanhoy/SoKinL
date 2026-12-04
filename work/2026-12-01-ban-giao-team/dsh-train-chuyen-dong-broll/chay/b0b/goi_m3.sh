#!/usr/bin/env bash
# goi_m3.sh: gọi M3 2 lần cho mỗi lưới trong b0b/luoi/ (12 lưới -> 24 lần, tuần tự).
# --hop-le = nhãn thời gian THẬT của lưới (lấy từ dap-an/<tên>.tsv, do bộ kiểm sinh).
# Mã thoát của tu_duyet_m3.mjs được ghi lại (2 = lỗi/bịa nhãn) nhưng KHÔNG chặn vòng lặp:
# bài này ĐO tỉ lệ bịa, nên lần bịa vẫn phải lưu và vẫn tính vào so_goi.
set -uo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
S="$(cd "$D/../../scripts" && pwd)"
mkdir -p "$D/goi"
printf "ten\tlan\texit\tms\ttong\tso_o_M3\tghi_chu\n" > "$D/goi/_lan.csv"
for luoi in "$D"/luoi/*.jpg; do
  ten="$(basename "$luoi" .jpg)"
  hop_le="$(awk -F'\t' 'NR>1{printf "%.1fs,", $1}' "$D/dap-an/$ten.tsv")"
  for lan in 1 2; do
    ra="$D/goi/$ten-$lan.json"
    [ -s "$ra" ] && { echo "bỏ qua $ten lần $lan (đã có)"; continue; }
    out="$(node "$S/tu_duyet_m3.mjs" --anh "$luoi" --luat "$D/luat-b0b.md" --ra "$ra" \
            --hop-le "$hop_le" --caller tu-duyet-m3 2>&1)"
    rc=$?
    echo "$out"
    ms="$(jq -r '.ms' "$ra" 2>/dev/null || echo -1)"
    tong="$(jq -r '.verdict.tong // "-"' "$ra" 2>/dev/null || echo -)"
    n_o="$(jq -r '(.verdict.luat // []) | length' "$ra" 2>/dev/null || echo -1)"
    ghi_chu="$(echo "$out" | head -1 | tr '\t' ' ' | cut -c1-110)"
    printf "%s\t%s\t%s\t%s\t%s\t%s\t%s\n" "$ten" "$lan" "$rc" "$ms" "$tong" "$n_o" "$ghi_chu" >> "$D/goi/_lan.csv"
  done
done
echo "--- tổng kết"
awk -F'\t' 'NR>1{n++; if($3!=0) lo++} END{printf "so_lan=%d loi=%d\n", n, lo+0}' "$D/goi/_lan.csv"
