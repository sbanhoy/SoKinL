#!/usr/bin/env bash
# hoi_quy.sh: chạy bộ đo + chấm luật bằng bộ dò MỚI trên 3 video hồi quy, rồi chấm lại bản CŨ
# bằng đúng bộ số đo cũ đã khoá (do-duoc/) cho P07, v4; B2b thì chạy cả hai bản trong cùng lượt.
# Ra: b0d/hoi-quy/<tag>_{cat,broll,nhan_hinh,cd}.tsv + b0d/hoi-quy/<tag>_{cu,moi}.luat.tsv
#     b0d/hoi-quy.tsv (video, luat, cu, moi)
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
GOC="$(cd "$D/../.." && pwd)"
WS="$(cd "$GOC/../../.." && pwd)"
L3="$WS/work/2026-11-30-mth-luot3-kin"
REF="$WS/skills/minimal-talking-head/Reference folder"
O="$D/hoi-quy"
K="$GOC/scripts"
source ~/mth-env/env.sh
mkdir -p "$O"
PY() { "$MTH_PY" -I "$@"; }
LUAT="CD1,CD2,CD3,CD4,CD5,CD6,CD7,BR1,BR2,BR3,BR4,BR5,BR6"

# ---- 1) P07 (ref_12.mp4): nhãn khai từ index.json như chay_lai.sh
"$MTH_PY" -I "$GOC/scripts/nhan.py" --index "$WS/skills/minimal-talking-head/skill_knowledge/Inspiration Guide/index.json" \
  --ma P07 --dai 46.87 --ra "$O/P07_nhan_khai.tsv" > /dev/null 2>&1
bash "$D/kiem_video_moi.sh" "$REF/ref_12.mp4" "$O/P07_nhan_khai.tsv" "$O" P07 --luat "$LUAT" > "$O/P07_moi.luat.tsv" 2>"$O/P07_moi.err" || true
PY "$K/kiem_luat.py" --thu-muc "$GOC/do-duoc" --tag P07 --luat "$LUAT" > "$O/P07_cu.luat.tsv" || true

# ---- 2) v4 (bản lượt 3): nhãn khai từ manifest như chay_lai.sh
"$MTH_PY" -I "$GOC/scripts/nhan.py" --manifest "$L3/work/remotion/scene_manifest.json" --ra "$O/v4_nhan_khai.tsv" > /dev/null 2>&1
bash "$D/kiem_video_moi.sh" "$L3/output/final_master_1080x1920.v4.mp4" "$O/v4_nhan_khai.tsv" "$O" v4 --luat "$LUAT" > "$O/v4_moi.luat.tsv" 2>"$O/v4_moi.err" || true
PY "$K/kiem_luat.py" --thu-muc "$GOC/do-duoc" --tag v4 --luat "$LUAT" > "$O/v4_cu.luat.tsv" || true

# ---- 3) B2b (preview_540.mp4): nhãn khai tự viết; chạy bản MỚI ở $O, bản CŨ ở $O/cu-b2b
B2="$GOC/chay/b2b"
mkdir -p "$O/cu-b2b"
bash "$D/kiem_video_moi.sh" "$B2/preview_540.mp4" "$B2/nhan_khai.tsv" "$O" B2b --luat "$LUAT" > "$O/B2b_moi.luat.tsv" 2>"$O/B2b_moi.err" || true
bash "$K/kiem_video.sh" "$B2/preview_540.mp4" "$B2/nhan_khai.tsv" "$O/cu-b2b" B2b --luat "$LUAT" > "$O/B2b_cu.luat.tsv" 2>"$O/B2b_cu.err" || true

# ---- 4) bảng hồi quy: một dòng mỗi (video, luật), cột cu/moi là PASS|FAIL
{ printf "video\tluat\tcu\tmoi\n"
  for t in P07 v4 B2b; do
    awk -F'\t' -v t="$t" '
      FNR==NR { if ($1!="TONG") { st[$2]=$1; vl[$2]=$3 }; next }
      $1!="TONG" { printf "%s\t%s\t%s %s\t%s %s\n", t, $2, (($2 in st) ? st[$2] : "-"), (($2 in vl) ? vl[$2] : "-"), $1, $3 }
    ' "$O/${t}_cu.luat.tsv" "$O/${t}_moi.luat.tsv"
  done
} > "$D/hoi-quy.tsv"
cat "$D/hoi-quy.tsv"
