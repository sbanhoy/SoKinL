#!/usr/bin/env bash
# dung_luoi.sh: dựng 12 lưới khung (12 ô, 200 px/ô -> 2400 px cạnh dài, 1 hàng) từ ke-hoach-luoi.tsv.
# Chỉ ghi trong b0b/luoi/. Một lệnh ffmpeg mỗi lúc (luoi_khung.py gọi ffmpeg tuần tự).
set -euo pipefail
source ~/mth-env/env.sh
D="$(cd "$(dirname "$0")" && pwd)"
S="$(cd "$D/../../scripts" && pwd)"
mkdir -p "$D/luoi"
while IFS=$'\t' read -r ten nhom video nhan_goc moc so_o ty; do
  [ "$ten" = "ten" ] && continue
  "$MTH_PY" -I "$S/luoi_khung.py" --video "$video" --luc "$moc" --rong 400 --cot 6 \
    --tieu-de "LƯỚI $ten (nhãn thời gian dưới mỗi ô)" --ra "$D/luoi/$ten.jpg"
done < "$D/ke-hoach-luoi.tsv"
