#!/usr/bin/env bash
# chay_lai.sh: chạy lại TOÀN BỘ số đo của 01-khoang-cach.md, ghi vào ../do-duoc/.
# Dùng: bash scripts/chay_lai.sh [tag ...]   (không có tag = chạy hết 13 video; đo 01/12 hết 2,5 phút, giải mã 180 px)
#       bash scripts/chay_lai.sh --quet66      (chỉ quét lại nhịp cắt 53 reel Brooks dọc → brooks_quet66.tsv, ~3 phút)
# Tag: v4 l1v3 (3 bên) · P06..P11 (bộ A, Ankush Goyal) · B3 S1 S2 S3 (bộ Bs, Arthur Brooks có dựng hình) · B5 (clip thô).
# Chỉ đọc video, không ghi ra ngoài do-duoc/. Dừng nếu khoá render toàn máy đang bận.
set -euo pipefail
WS="$(cd "$(dirname "$0")/../../../.." && pwd)"
D="$WS/work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll"
S="$WS/skills/minimal-talking-head"
R="$WS/work/2026-12-01-minimal-nang-cao/reels"
L3="$WS/work/2026-11-30-mth-luot3-kin"
L1="$S/luot1-ban-giao"
IDX="$S/skill_knowledge/Inspiration Guide/index.json"
O="$D/do-duoc"
source ~/mth-env/env.sh
if ! bash "$WS/tools/core/render-lock.sh" status | grep -q "rỗng"; then echo "khoá render đang bận, dừng"; exit 3; fi
PY() { "$MTH_PY" -I "$@"; }

if [ "${1:-}" = "--quet66" ]; then
  T="$WS/work/2026-12-01-minimal-nang-cao/team/n12-ffprobe.tsv"; Q="$O/brooks_quet66.tsv"
  printf "id\tuploader\tgiay\trong\tcao\tcat_moi_phut\tkhoi_trung_vi_s\tkhoi_dai_nhat_s\tti_le_cat_cung\tchuyen_dan\n" > "$Q"
  tail -n +2 "$T" | while IFS=$'\t' read -r id giay rong cao _; do
    awk -v g="$giay" -v w="$rong" -v h="$cao" 'BEGIN{exit !(g>=20 && g<=130 && h>w)}' || continue
    up=$(jq -r '.uploader // "?"' "$R/$id.info.json" | cut -c1-14)
    j=$(PY "$D/scripts/do_cat.py" --video "$R/$id.mp4" --rong 120 --json 2>/dev/null) || continue
    echo "$j" | jq -r --arg id "$id" --arg up "$up" --arg g "$giay" --arg w "$rong" --arg h "$cao" \
      '[$id,$up,$g,$w,$h,.cat_moi_phut,.khoi_trung_vi,.khoi_dai_nhat,.ti_le_cat_cung,.["dem_chuyen-dan"]]|@tsv' >> "$Q"
  done
  echo "xong $Q"; exit 0
fi

# mốc cắt thật để kiểm máy dò: ranh giới cảnh trong manifest (+ điểm cắt nhảy cuts.json của lượt 3)
{ jq -r '.scenes[1:][] | .t0_ms/1000' "$L3/work/remotion/scene_manifest.json"
  jq -r '[.[]] | flatten | .[] | ./30' "$L3/remotion/src/luot3/cuts.json"; } | sort -n > "$O/v4_moc_chuan.txt"
jq -r '.scenes[1:][] | .t0_ms/1000' "$L1/work/remotion/scene_manifest.json" > "$O/l1v3_moc_chuan.txt"

# tag | đường dẫn video | nguồn nhãn khai (manifest:<file> | index:<P..>:<giây> | -)
DS=(
  "v4|$L3/output/final_master_1080x1920.v4.mp4|manifest:$L3/work/remotion/scene_manifest.json"
  "l1v3|$L1/output/final_master_1080x1920.v3.mp4|manifest:$L1/work/remotion/scene_manifest.json"
  "P06|$S/Reference folder/ref_11.mp4|index:P06:52.84"
  "P07|$S/Reference folder/ref_12.mp4|index:P07:46.87"
  "P08|$S/Reference folder/ref_14.mp4|index:P08:43.84"
  "P09|$S/Reference folder/ref_30.mp4|index:P09:40.15"
  "P10|$S/Reference folder/ref_39.mp4|index:P10:31.98"
  "P11|$S/Reference folder/ref_57.mp4|index:P11:40.4"
  "B3|$R/DfXtF3AlbTc.mp4|-"
  "S1|$R/DecF6dTMe5S.mp4|-"
  "S2|$R/DfFVwjtsr7v.mp4|-"
  "S3|$R/DeP8bWAsUNZ.mp4|-"
  "B5|$R/DehPK3lsJ6J.mp4|-"
)
for row in "${DS[@]}"; do
  IFS='|' read -r tag vid src <<< "$row"
  if [ $# -gt 0 ] && [[ " $* " != *" $tag "* ]]; then continue; fi
  khai=()
  case "$src" in
    manifest:*) PY "$D/scripts/nhan.py" --manifest "${src#manifest:}" --ra "$O/${tag}_nhan_khai.tsv" > /dev/null 2>&1
                khai=(--nhan "$O/${tag}_nhan_khai.tsv") ;;
    index:*) IFS=':' read -r _ ma dai <<< "$src"
             PY "$D/scripts/nhan.py" --index "$IDX" --ma "$ma" --dai "$dai" --ra "$O/${tag}_nhan_khai.tsv" > /dev/null 2>&1
             khai=(--nhan "$O/${tag}_nhan_khai.tsv") ;;
  esac
  moc=()
  [ -f "$O/${tag}_moc_chuan.txt" ] && moc=(--moc-chuan "$O/${tag}_moc_chuan.txt")
  PY "$D/scripts/do_cat.py" --video "$vid" ${moc[@]+"${moc[@]}"} --ra "$O/${tag}_cat.tsv" > /dev/null
  PY "$D/scripts/do_broll.py" --video "$vid" --cat "$O/${tag}_cat.tsv" ${khai[@]+"${khai[@]}"} \
     --ra "$O/${tag}_broll.tsv" --ra-nhan "$O/${tag}_nhan_hinh.tsv" > /dev/null
  PY "$D/scripts/do_cat.py" --video "$vid" ${moc[@]+"${moc[@]}"} --nhan "$O/${tag}_nhan_hinh.tsv" --ra "$O/${tag}_cat.tsv" > /dev/null
  PY "$D/scripts/do_chuyen_dong.py" --video "$vid" --nhan "$O/${tag}_nhan_hinh.tsv" --dau --ra "$O/${tag}_cd.tsv" > /dev/null
  if [ ${#khai[@]} -gt 0 ]; then
    PY "$D/scripts/do_chuyen_dong.py" --video "$vid" "${khai[@]}" --ra "$O/${tag}_cd_khai.tsv" > /dev/null
  fi
  echo "xong $tag"
done
PY "$D/scripts/tong_hop.py" --do-duoc "$O" --ra "$O/tong-hop.tsv"
: > "$O/kiem-luat.tsv"
for t in v4 l1v3 P06 P07 P08 P09 P10 P11 B3 S1 S2 S3; do
  [ -f "$O/${t}_cat.tsv" ] || continue
  PY "$D/scripts/kiem_luat.py" --thu-muc "$O" --tag "$t" | sed "s/^/$t\t/" >> "$O/kiem-luat.tsv" || true
done
grep TONG "$O/kiem-luat.tsv" | cut -f1,4
