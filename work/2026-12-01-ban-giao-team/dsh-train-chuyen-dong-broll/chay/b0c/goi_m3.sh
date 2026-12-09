#!/usr/bin/env bash
# goi_m3.sh: gọi M3 3 lần cho MỖI lưới trong b0c/luoi/ (36 lưới -> 108 lần; trần 130).
# Luật: dùng lại NGUYÊN VĂN ../../b0b/luat-b0b.md (L1), không sửa chữ luật.
# --hop-le = các nhãn giây THẬT in trong lưới (cột moc_giay của ke-hoach-luoi.tsv): M3 nêu nhãn
#   ngoài danh sách này = bịa => tu_duyet_m3.mjs tự đặt ok=false, exit 2. Lần đó VẪN lưu file và
#   VẪN tính vào số lần gọi (bài này đo tỉ lệ bịa nên không được bỏ).
# Tuần tự từng lần, không song song. Chạy lại được: lần nào đã có file thì bỏ qua.
# Ra: b0c/goi/<lưới>-<lần>.json + b0c/goi/_lan.csv (nhật ký từng lần gọi).
set -uo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
S="$(cd "$D/../../scripts" && pwd)"
LUAT="$D/../b0b/luat-b0b.md"
TRAN="${TRAN:-130}"
mkdir -p "$D/goi"
[ ! -s "$D/goi/_lan.csv" ] && printf "ten\tlan\texit\tms\ttong\tso_o_M3\tghi_chu\n" > "$D/goi/_lan.csv"
goi=0
for luoi in "$D"/luoi/*.jpg; do
  ten="$(basename "$luoi" .jpg)"
  moc="$(awk -F'\t' -v t="$ten" '$1==t{print $5}' "$D/ke-hoach-luoi.tsv")"
  if [ -z "$moc" ]; then echo "LOI: $ten không có trong ke-hoach-luoi.tsv" >&2; continue; fi
  hop_le="$(printf '%s' "$moc" | tr ',' '\n' | sed 's/$/s/' | paste -sd, -)"
  for lan in 1 2 3; do
    ra="$D/goi/$ten-$lan.json"
    [ -s "$ra" ] && { echo "bỏ qua $ten lần $lan (đã có)"; goi=$((goi+1)); continue; }
    if [ "$goi" -ge "$TRAN" ]; then echo "DUNG: chạm trần $TRAN lần gọi" >&2; break 2; fi
    out="$(node "$S/tu_duyet_m3.mjs" --anh "$luoi" --luat "$LUAT" --ra "$ra" \
            --hop-le "$hop_le" --caller tu-duyet-m3 2>&1)"
    rc=$?
    goi=$((goi+1))
    echo "$out"
    ms="$(jq -r '.ms' "$ra" 2>/dev/null || echo -1)"
    tong="$(jq -r '.verdict.tong // "-"' "$ra" 2>/dev/null || echo -)"
    n_o="$(jq -r '(.verdict.luat // []) | length' "$ra" 2>/dev/null || echo -1)"
    ghi_chu="$(printf '%s' "$out" | head -1 | tr '\t' ' ' | cut -c1-110)"
    printf "%s\t%s\t%s\t%s\t%s\t%s\t%s\n" "$ten" "$lan" "$rc" "$ms" "$tong" "$n_o" "$ghi_chu" >> "$D/goi/_lan.csv"
  done
done
echo "--- tổng kết"
awk -F'\t' 'NR>1{n++; if($3!=0) lo++} END{printf "so_lan=%d loi=%d\n", n, lo+0}' "$D/goi/_lan.csv"
echo "so_file_json=$(ls "$D"/goi/*.json 2>/dev/null | wc -l | tr -d ' ')"
