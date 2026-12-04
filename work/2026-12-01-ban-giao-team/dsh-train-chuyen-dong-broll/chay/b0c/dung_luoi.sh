#!/usr/bin/env bash
# dung_luoi.sh: dựng ảnh lưới cho các dòng trong b0c/ke-hoach-luoi.tsv (12 lưới cũ đã chép sẵn, bỏ qua).
# Mỗi lưới: 12 ô, 400 px/ô, 6 cột -> 2400 px cạnh dài (đúng qc=), nhãn giây in dưới ô.
# Một lệnh ffmpeg mỗi lúc (luoi_khung.py gọi ffmpeg tuần tự trong một tiến trình).
set -euo pipefail
source ~/mth-env/env.sh
D="$(cd "$(dirname "$0")" && pwd)"
S="$(cd "$D/../../scripts" && pwd)"
mkdir -p "$D/luoi"
while IFS=$'\t' read -r ten nhom video nhan_goc moc so_o ty; do
  [ "$ten" = "ten" ] && continue
  ra="$D/luoi/$ten.jpg"
  [ -s "$ra" ] && { echo "bỏ qua $ten (đã có)"; continue; }
  "$MTH_PY" -I "$S/luoi_khung.py" --video "$video" --luc "$moc" --rong 400 --cot 6 \
    --tieu-de "LUOI $ten" --ra "$ra"
done < "$D/ke-hoach-luoi.tsv"
echo "--- tong: $(ls "$D"/luoi/*.jpg | wc -l) luoi"
