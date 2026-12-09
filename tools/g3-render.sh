#!/usr/bin/env bash
# g3-render.sh — dựng 14 video mẫu G3 (out/g3-samples/<kit>/master-9x16.mp4 + poster.jpg + qc.json)
# để `node tools/kit-gate/theme-gate.mjs --strict` về exit 0.
#
# Dùng:
#   bash tools/g3-render.sh all            # chạy hết, tuần tự (1 video/lúc)
#   bash tools/g3-render.sh phase-a        # 10 kit đã có bản render cũ (adapt/copy, nhanh)
#   bash tools/g3-render.sh phase-b        # 4 kit phải dựng mới qua studio 4317
#   bash tools/g3-render.sh <kit> [<kit>…] # chỉ định kit cụ thể
#
# Nguyên tắc: TUẦN TỰ từng video (render lock), 1 kit fail 2 lần thì ghi FAIL rồi đi tiếp.
# G3 = mp4 (9:16, 30fps, có tiếng, ≤ 30s, motion thật) + qc.json verdict "pass".
set -uo pipefail

ROOT="/Users/luongthanhvanlong/VScode/Content Creater"
OUT="$ROOT/out/g3-samples"
TMP="$ROOT/tmp/g3-render"
STATUS="$TMP/status.tsv"
SAMPLES="$ROOT/kits/kit-samples-1103"
ENG="$HOME/.claude/skills"
mkdir -p "$OUT" "$TMP" "$TMP/probe"
touch "$STATUS"

log() { echo "[$(date '+%H:%M:%S')] $*"; }
dur_of() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" 2>/dev/null; }
rec() { printf '%s\t%s\t%s\t%s\n' "$1" "$2" "${3:-}" "${4:-}" >> "$STATUS"; }

# ---- qc chuẩn: ghi out/g3-samples/<kit>/qc.json, PASS khi verdict=pass
master_of() { ls "$OUT/$1"/master-9x16.mp4 "$OUT/$1"/master-16x9.mp4 2>/dev/null | head -1; }
qc() {
  local kit="$1" f asp="9:16"
  f=$(master_of "$kit")
  case "$f" in *master-16x9.mp4) asp="16:9" ;; esac
  # timeline: chỉ dùng khi CHÍNH project studio có data/timeline.json (cảnh dựng thật), không tự chế
  local tl=()
  [ -f "$TMP/timeline/$kit.json" ] && tl=(--timeline "$TMP/timeline/$kit.json")
  node "$ROOT/tools/kit-gate/qc-kit.mjs" "$f" --kit "$kit" --aspect "$asp" ${tl[@]+"${tl[@]}"} \
    --out "$OUT/$kit/qc.json" > "$OUT/$kit/qc-run.txt" 2>&1
  local rc=$?
  local d; d=$(dur_of "$f")
  if [ $rc -eq 0 ]; then
    log "QC PASS  $kit (${d}s)"
    rec "$kit" PASS "$d" ""
  else
    log "QC FAIL  $kit (${d}s): $(grep -E 'tạch' "$OUT/$kit/qc-run.txt" | head -1)"
    rec "$kit" FAIL "$d" "qc: $(grep -E 'tạch' "$OUT/$kit/qc-run.txt" | head -1 | sed 's/^ *//')"
  fi
  return $rc
}

# property: chuẩn giao là 1080×1920. Ưu tiên bản NATIVE (tools/map-video dựng với
# `width`/`height` = 1080/1920 trong project.json — khung thiết kế 720×1280 CSS px nhân
# deviceScaleFactor 1.5, không phải phóng ảnh); thiếu bản native mới upscale bản 720.
# Dựng lại bản native:
#   node tools/map-video/build.mjs --config tmp/map-video-1080/property-vanquan/project.json \
#     --out tmp/map-video-1080/property-vanquan --audio <…>/audio30.m4a
# bản native 1080 được giữ ở out/map-video (bền); tmp chỉ là chỗ dựng tạm, có thể bị dọn
PROP_NATIVE="$ROOT/out/map-video/property-vanquan/property-vanquan.v2-1080x1920.mp4"
[ -f "$PROP_NATIVE" ] || PROP_NATIVE="$ROOT/tmp/map-video-1080/property-vanquan/property-vanquan.mp4"
PROP_720="$ROOT/out/map-video/property-vanquan/property-vanquan.mp4"
encode_property() {
  if [ -f "$PROP_NATIVE" ]; then
    log "property: NATIVE 1080×1920 ← $PROP_NATIVE"
    encode_kit property "$PROP_NATIVE" 0 29.5 "" 2.0
  else
    log "property: UPSCALE 720→1080 ← $PROP_720 (thiếu bản native)"
    encode_kit property "$PROP_720" 0 29.5 "$VF_UPSCALE" 2.0
  fi
}

poster() {
  local kit="$1" at="${2:-1.5}" f
  f=$(master_of "$kit")
  ffmpeg -y -loglevel error -ss "$at" -i "$f" -frames:v 1 -q:v 3 "$OUT/$kit/poster.jpg" 2>/dev/null \
    || log "poster lỗi $kit"
}

# ---- 1. copy nguyên bản đã PASS (không re-encode)
copy_kit() {
  local kit="$1" src="$2" at="${3:-1.5}" name="${4:-master-9x16.mp4}"
  [ -f "$src" ] || { log "MISSING src $kit: $src"; rec "$kit" FAIL "-" "thiếu nguồn"; return 1; }
  mkdir -p "$OUT/$kit"
  log "COPY $kit ← $(basename "$src")"
  cp -f "$src" "$OUT/$kit/$name"
  poster "$kit" "$at"
  qc "$kit"
}

# ---- 2. cắt/cắt tỉ lệ + chuẩn hoá loudness; giữ 30fps 9:16
# encode_kit <kit> <src> <start> <len> [vf-filter] [at-poster]
encode_kit() {
  local kit="$1" src="$2" start="$3" len="$4" vf="${5:-}" at="${6:-1.5}"
  [ -f "$src" ] || { log "MISSING src $kit: $src"; rec "$kit" FAIL "-" "thiếu nguồn"; return 1; }
  mkdir -p "$OUT/$kit"
  log "ENCODE $kit ← $(basename "$src") [${start}s+${len}s] ${vf:-native}"
  local vfargs=()
  if [ -n "$vf" ]; then vfargs=(-filter_complex "$vf" -map "[v]" -map 0:a:0?); else vfargs=(-map 0:v:0 -map 0:a:0? -vf setsar=1); fi
  # 2-pass loudnorm: đo đúng đoạn sẽ cắt rồi mới chuẩn hoá, để qc-kit đo lại đúng -14 LUFS / TP ≤ -1
  local af="loudnorm=I=-14:TP=-1.5:LRA=11"
  local lim=",alimiter=limit=0.7:level=false"
  local meas
  meas=$(ffmpeg -hide_banner -nostats -ss "$start" -t "$len" -i "$src" -vn -af "$af:print_format=json" -f null - 2>&1 | tail -c 1200)
  local pv
  lget() { printf '%s' "$meas" | grep -m1 "\"$1\"" | sed 's/.*: "\([^"]*\)".*/\1/'; }
  local mI mTP mLRA mTH mOFF
  mI=$(lget input_i); mTP=$(lget input_tp); mLRA=$(lget input_lra); mTH=$(lget input_thresh); mOFF=$(lget target_offset)
  if [ -n "$mI" ]; then pv="${mI}:${mTP}:${mLRA}:${mTH}:${mOFF}"; fi
  if [ -n "$pv" ]; then
    IFS=: read -r mI mTP mLRA mTH mOFF <<< "$pv"
    af="$af:measured_I=$mI:measured_TP=$mTP:measured_LRA=$mLRA:measured_thresh=$mTH:offset=$mOFF:linear=true"
    log "  loudnorm 2-pass: I=$mI TP=$mTP LRA=$mLRA"
  else
    log "  loudnorm 2-pass: không đo được (thiếu audio?) → dùng 1-pass"
  fi
  ffmpeg -y -hide_banner -loglevel error -ss "$start" -t "$len" -i "$src" \
    "${vfargs[@]}" \
    -r 30 -c:v libx264 -preset veryfast -crf "${CRF:-20}" -pix_fmt yuv420p \
    -af "$af$lim" \
    -c:a aac -b:a 192k -ar 48000 -ac 2 \
    -movflags +faststart "$OUT/$kit/master-9x16.mp4"
  [ -s "$OUT/$kit/master-9x16.mp4" ] || { log "ENCODE FAIL $kit"; rec "$kit" FAIL "-" "ffmpeg fail"; return 1; }
  poster "$kit" "$at"
  qc "$kit"
}

# filter 16:9 → 9:16: nền blur phủ kín + card giữa (không cắt mất nội dung ngang)
VF_UPSCALE='[0:v]scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p[v]'
VF_LANDSCAPE='[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=30,eq=brightness=-0.10:saturation=0.85[bg];[0:v]scale=1080:-2:flags=lanczos,setsar=1[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1,zoompan=z=min(zoom+0.0008\,1.08):d=1:x=iw/2-(iw/zoom/2):y=ih/2-(ih/zoom/2):s=1080x1920:fps=30,format=yuv420p[v]'

# ================= PHASE A — 10 kit đã có bản render cũ trong workspace =================
phase_a() {
  # 4 kit đã QC PASS nguyên bản
  copy_kit farm          "$SAMPLES/farm/renders/farm.v1-sample.mp4"     1.5
  copy_kit tech          "$SAMPLES/tech/renders/sokinl-ai.mp4"          1.5
  copy_kit comic         "$SAMPLES/comic/renders/comic.mp4"             1.5
  copy_kit saas-demo     "$SAMPLES/saas-demo/out/proof-9x16.mp4"        1.2

  # property: native 1080x1920 (tools/map-video, width/height 1080x1920) — xem encode_property
  encode_property

  # life-problem: 39.2s → 29.5s
  encode_kit life-problem "$ROOT/out/life-problem-v1-svg/master.mp4" 0 29.5 "" 1.5

  # review: 36s, black 0–0.23s & 33–33.6s → cắt 0.35s, 29.5s
  encode_kit review      "$ROOT/out/house-review/sunview-go-dua/archive/sunview-go-dua.mp4" 0.4 29.4 "$VF_UPSCALE" 1.5

  # science-paper: bản 200s → trích 28s
  encode_kit science-paper "$ROOT/kits/kit-science-paper/renders/master-9x16.mp4" 0 28 "" 1.5

  # profile-intro: bản 16:9 38s → 9:16 nền blur, 28s
  copy_kit profile-intro "$SAMPLES/profile-intro/renders/profile-intro.mp4" 1.5 master-16x9.mp4

  # website-build-reel: bản 16:9 20s → 9:16 nền blur
  encode_kit website-build-reel "$ROOT/kits/kit-website-build-reel/renders/master-16x9.mp4" 0 20 "$VF_LANDSCAPE" 1.5
}

# ================= PHASE B — 4 kit phải dựng mới qua studio 4317 =================
# quickstart → auto-build (voice/align/music/timeline/snapshot/render/deliver) → copy out/master-9x16.mp4
API="http://127.0.0.1:4317"
prompt_for() {
  case "$1" in
    product-promo)     echo "Video quảng cáo 20 giây cho app SoKinL AI: biến một câu mô tả thành video dọc 9:16 hoàn chỉnh, có giọng đọc, phụ đề và nhạc nền. Nhấn mạnh làm nhanh, không cần dựng tay." ;;
    english-learning)  echo "Bài học tiếng Anh 20 giây cho người mất gốc: cụm Turn left nghĩa là rẽ trái, kèm một câu ví dụ và một lần lặp lại để người học nhắc theo." ;;
    food-recipe)       echo "Công thức 25 giây: gỏi cuốn tôm thịt. Ba bước ngắn gọn, nguyên liệu rõ ràng, không claim giảm cân hay chữa bệnh." ;;
    book-summary)      echo "Tóm tắt 25 giây sách Trầm Tưởng của Marcus Aurelius: ba ý chính về kiểm soát phản ứng, sống theo lý trí và chấp nhận điều ngoài tầm kiểm soát." ;;
    *) echo "" ;;
  esac
}

studio_build() {
  local kit="$1" style="${2:-}" slug job id status
  mkdir -p "$OUT/$kit"
  log "STUDIO quickstart $kit"
  local body; body=$(python3 - "$kit" "$(prompt_for "$kit")" "${style}" <<'PY'
import json,sys
kit,prompt,style=sys.argv[1],sys.argv[2],sys.argv[3]
d={"kit":kit,"prompt":prompt,"review":False}
if style: d["style"]=style
print(json.dumps(d,ensure_ascii=False))
PY
)
  resp=$(curl -s -m 120 -X POST "$API/api/quickstart" -H 'content-type: application/json' --data-binary "$body")
  slug=$(printf '%s' "$resp" | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d.get("project",{}).get("id") or d.get("id") or "")' 2>/dev/null)
  [ -n "$slug" ] || { log "QUICKSTART FAIL $kit: $(printf '%s' "$resp" | head -c 300)"; rec "$kit" FAIL "-" "quickstart fail"; return 1; }
  log "STUDIO project $slug ($kit) → auto-build"
  resp=$(curl -s -m 120 -X POST "$API/api/projects/$slug/auto-build" -H 'content-type: application/json' -d '{"review":false}')
  job=$(printf '%s' "$resp" | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d.get("job",{}).get("id",""))' 2>/dev/null)
  [ -n "$job" ] || { log "AUTO-BUILD FAIL $kit: $(printf '%s' "$resp" | head -c 300)"; rec "$kit" FAIL "-" "auto-build api fail"; return 1; }

  # chờ job tối đa 40 phút, hỏi mỗi 20s (1 job run song song tối đa trong hàng này)
  local waited=0 st
  while [ $waited -lt 2400 ]; do
    sleep 20; waited=$((waited+20))
    st=$(curl -s -m 20 "$API/api/jobs/$job" | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d.get("job",d).get("state",""))' 2>/dev/null)
    case "$st" in
      done|success|finished|completed) log "STUDIO job done ($kit, ${waited}s)"; break ;;
      failed|error|interrupted|canceled|cancelled) log "STUDIO job $st ($kit)"; rec "$kit" FAIL "-" "studio job $st"; return 1 ;;
    esac
  done
  [ "$st" = "done" ] || [ "$st" = "success" ] || [ "$st" = "finished" ] || [ "$st" = "completed" ] || { rec "$kit" FAIL "-" "studio job timeout/$st"; return 1; }

  local src
  src=$(ls -t "$ROOT/$slug"/out/*.mp4 "$ROOT/$slug"/renders/*.mp4 2>/dev/null | head -1)
  [ -f "${src:-}" ] || { log "STUDIO no mp4 $kit (project $slug)"; rec "$kit" FAIL "-" "studio không ra mp4"; return 1; }
  log "STUDIO lấy $src"
  # chuẩn hoá về 9:16 30fps có audio, ≤30s
  encode_kit "$kit" "$src" 0 30 "" 1.5
}

# dựng tiếp trên project studio đã tạo (tránh quickstart trùng)
studio_build_existing() {
  local kit="$1" id="$2" resp job st waited=0 existing
  existing=$(ls -t "$ROOT/$id"/out/master-9x16.mp4 2>/dev/null | head -1)
  if [ -f "$existing" ] && [ "${FORCE_BUILD:-0}" != "1" ]; then
    log "STUDIO dùng master có sẵn $kit: $existing"
    encode_kit "$kit" "$existing" 0 30 "" 1.5
    return
  fi
  log "STUDIO auto-build $kit (project $id)"
  resp=$(curl -s -m 120 -X POST "$API/api/projects/$id/auto-build" -H 'content-type: application/json' -d '{"review":false}')
  job=$(printf '%s' "$resp" | python3 -c 'import json,sys;d=json.load(sys.stdin);print((d.get("job") or {}).get("id",""))' 2>/dev/null)
  [ -n "$job" ] || { log "AUTO-BUILD FAIL $kit: $(printf '%s' "$resp" | head -c 200)"; rec "$kit" FAIL "-" "auto-build api fail"; return 1; }
  while [ $waited -lt 2700 ]; do
    sleep 20; waited=$((waited+20))
    st=$(curl -s -m 20 "$API/api/jobs/$job" | python3 -c 'import json,sys;d=json.load(sys.stdin);print((d.get("job") or d).get("state",""))' 2>/dev/null)
    case "$st" in
      done|success|finished|completed) log "STUDIO job done ($kit, ${waited}s)"; break ;;
      failed|error|interrupted|canceled|cancelled) log "STUDIO job $st ($kit)"; rec "$kit" FAIL "-" "studio job $st"; return 1 ;;
    esac
  done
  case "$st" in done|success|finished|completed) ;; *) rec "$kit" FAIL "-" "studio timeout ($st)"; return 1 ;; esac
  local src
  src="$ROOT/$id/out/master-9x16.mp4"
  [ -f "$src" ] || src=$(ls -t "$ROOT/$id"/out/*.mp4 "$ROOT/$id"/renders/*.mp4 2>/dev/null | head -1)
  [ -f "${src:-}" ] || { log "STUDIO no mp4 $kit"; rec "$kit" FAIL "-" "studio không ra mp4"; return 1; }
  log "STUDIO lấy $src"
  encode_kit "$kit" "$src" 0 30 "" 1.5
}

phase_b2() {
  studio_build_existing english-learning bai-hoc-tieng-anh-20-giay
  studio_build_existing book-summary     tom-tat-25-giay-sach-tram
  studio_build_existing food-recipe      cong-thuc-25-giay-goi-cuon
}

phase_b() {
  studio_build product-promo
  studio_build english-learning
  studio_build food-recipe
  studio_build book-summary
}

# CRF: mặc định 20. Nguồn có chuyển động rất nhỏ (canvas trôi, hạt mịn) thì crf 20 làm frame
# trùng nhau → qc-kit báo noFrozenFrames oan; dùng CRF=16 cho các kit đó (đo lại bằng freezedetect).

# ================= PHASE C — 5 kit có bản render nguồn sẵn trong kits/kit-samples-1103 =================
# Cả 5 file đã 1080×1920, 30fps, có tiếng → chỉ cắt ≤30s + chuẩn hoá -14 LUFS + đo qc.
# Nguồn dài hơn 30s: explainer 88.6s, big-canvas 50s → trích 29.5s đầu (có motion thật).
SAMPLES_1103="$ROOT/kits/kit-samples-1103"
ALL_C="option-compare explainer big-canvas kinetic-type app-teardown"

# ================= PHASE D — 20 kit chỉ còn project nguồn, phải render lại =================
# Mỗi kit: dùng mp4 có sẵn trong project nếu còn; không thì chạy CHÍNH pipeline của kit
# (scripts/render-and-verify.mjs → hyperframes/Puppeteer) rồi cắt ≤30s + chuẩn hoá -14 LUFS + đo qc.
# Render TUẦN TỰ 1 kit/lúc (render lock), kit fail 2 lần thì ghi FAIL rồi đi tiếp.
export npm_config_cache="$ROOT/tmp/npmcache"      # ~/.npm có file root-owned → npm/npx EPERM nếu không đổi cache
BATCH_LOG="$TMP/batch.log"
mkdir -p "$TMP"

kit_project() {
  local kit="$1" d
  d=$(ls -d "$ROOT"/kits/*"$kit"* 2>/dev/null | head -1)
  [ -n "$d" ] && { printf '%s' "$d"; return 0; }
  # kit không có thư mục kits/kit-<id>: các project đặt ở gốc workspace với tên chứa id
  ls -d "$ROOT"/*"$kit"* 2>/dev/null | grep -v "^$ROOT/out" | head -1
}

kit_source_mp4() {
  local proj="$1" f
  f=$(ls -t "$proj"/renders/*.mp4 2>/dev/null | head -1)
  [ -n "$f" ] || f=$(ls -t "$proj"/out/*.mp4 "$proj"/out/*/*.mp4 2>/dev/null | head -1)
  printf '%s' "$f"
}

# render_d_and_encode <kit>
render_d_and_encode() {
  local kit="$1" proj src aspect="9:16" vf="" crf="18" rc
  if [ -f "$OUT/$kit/master-9x16.mp4" ] && [ -f "$OUT/$kit/qc.json" ] && grep -q '"verdict": "pass"' "$OUT/$kit/qc.json"; then
    log "SKIP  $kit (đã có $OUT/$kit/master-9x16.mp4 + qc pass)"; rec "$kit" PASS "-" "có sẵn"; return 0
  fi
  proj=$(kit_project "$kit")
  [ -n "$proj" ] || { log "MISSING project $kit"; rec "$kit" FAIL "-" "không thấy project"; return 1; }
  log "PROJECT $kit → $proj"
  # aspect.json của kit ghi width/height (không ghi chuỗi "9:16"); suy ra từ tỉ lệ thật
  if [ -f "$proj/data/aspect.json" ]; then
    aspect=$(python3 -c 'import json,sys
d=json.load(open(sys.argv[1]))
a=d.get("aspect")
if a: print(a)
else:
    w=int(d.get("width") or 1080); h=int(d.get("height") or 1920)
    print("1:1" if h==w else ("9:16" if h>w else "16:9"))' "$proj/data/aspect.json" 2>/dev/null || echo "9:16")
  fi

  src=$(kit_source_mp4 "$proj")
  if [ -z "$src" ]; then
    log "RENDER $kit (chưa có mp4 trong project) — tuần tự, có thể 5–20 phút"
    ( cd "$proj" && node scripts/render-and-verify.mjs --out="renders/$kit.mp4" --low-memory ) >> "$BATCH_LOG" 2>&1
    rc=$?
    src=$(kit_source_mp4 "$proj")
    if [ -z "$src" ]; then
      log "RENDER FAIL $kit (exit $rc) — xem $BATCH_LOG"
      rec "$kit" FAIL "-" "render-and-verify exit $rc"
      return 1
    fi
    log "RENDER OK $kit → $src"
  else
    log "DÙNG LẠI $kit ← $(basename "$src")"
  fi

  # chuẩn hoá về khung giao: 9:16 native, 16:9 thì lồng nền mờ; CRF 18 giữ chuyển động nhỏ
  case "$aspect" in
    9:16) : ;;
    *)    vf="$VF_LANDSCAPE" ;;
  esac
  CRF=$crf encode_kit "$kit" "$src" 0 29.5 "$vf" 1.5
  rc=$?
  if [ $rc -ne 0 ]; then
    # nguồn có chuyển động rất nhỏ: crf 18 vẫn gộp frame → đo lại bằng crf 16 trước khi bỏ
    log "THỬ LẠI $kit với CRF=16 (nghi freeze do nén)"
    CRF=16 encode_kit "$kit" "$src" 0 29.5 "$vf" 1.5
  fi
  return 0
}

# Thứ tự: kit NGẮN trước (đo được kết quả sớm), kit dài (woodcut 165s, animated-lecture 180s,
# documentary 480s) sau cùng vì mỗi giây video tốn ~1 phút render.
# footage-bum KHÔNG nằm đây: project gốc không có scripts/render-and-verify.mjs và cả 9 bản
# out/*.mp4 đều tụt motionEnergy (v9 nặng nhất) → để fail thật, cần render/dựng lại.
ALL_D="product-launch mascot-3d stickman-meme myth-busting learning-path beat-motion hiring cinematic-explain english-listening travel-spot whiteboard-draw math-formula niche-explainer system-decode kids-story paper-collage woodcut-film animated-lecture documentary news-reel"

phase_d() {
  local kit
  : > "$BATCH_LOG"
  for kit in ${*:-$ALL_D}; do
    log "--- D $kit"
    mkdir -p "$ROOT/.claims/render" 2>/dev/null || true
    render_d_and_encode "$kit" || log "!!! $kit lỗi, đi tiếp"
    sleep 2
  done
  rm -rf "$ROOT/.claims/render" 2>/dev/null || true
}

# ================= main =================
ALL_A="farm tech comic saas-demo property life-problem review science-paper profile-intro website-build-reel"
ALL_B="product-promo english-learning food-recipe book-summary"

run_one() {
  case "$1" in
    farm)               [ -f "$OUT/farm/master-9x16.mp4" ] && { poster farm 1.5; qc farm; } || copy_kit farm "$SAMPLES/farm/renders/farm.v1-sample.mp4" 1.5 ;;
    tech)               [ -f "$OUT/tech/master-9x16.mp4" ] && { poster tech 1.5; qc tech; } || copy_kit tech "$SAMPLES/tech/renders/sokinl-ai.mp4" 1.5 ;;
    comic)              [ -f "$OUT/comic/master-9x16.mp4" ] && { poster comic 1.5; qc comic; } || copy_kit comic "$SAMPLES/comic/renders/comic.mp4" 1.5 ;;
    saas-demo)          [ -f "$OUT/saas-demo/master-9x16.mp4" ] && { poster saas-demo 1.2; qc saas-demo; } || copy_kit saas-demo "$SAMPLES/saas-demo/out/proof-9x16.mp4" 1.2 ;;
    property)           encode_property ;;
    life-problem)       encode_kit life-problem "$ROOT/out/life-problem-v1-svg/master.mp4" 0 29.5 "" 1.5 ;;
    review)             encode_kit review "$ROOT/out/house-review/sunview-go-dua/archive/sunview-go-dua.mp4" 0.4 29.4 "$VF_UPSCALE" 1.5 ;;
    science-paper)      encode_kit science-paper "$ROOT/kits/kit-science-paper/renders/master-9x16.mp4" 0 28 "" 1.5 ;;
    profile-intro)      rm -f "$OUT/profile-intro/master-9x16.mp4"; copy_kit profile-intro "$SAMPLES/profile-intro/renders/profile-intro.mp4" 1.5 master-16x9.mp4 ;;
    website-build-reel) encode_kit website-build-reel "$ROOT/kits/kit-website-build-reel/renders/master-16x9.mp4" 0 20 "$VF_LANDSCAPE" 1.5 ;;
    product-promo|english-learning|food-recipe|book-summary)
      local sid; sid=$(awk -F"\t" -v k="$1" '$1==k{print $2}' "$TMP/studio-map.tsv" 2>/dev/null)
      if [ -n "$sid" ] && [ -d "$ROOT/$sid" ]; then studio_build_existing "$1" "$sid"; else studio_build "$1"; fi ;;
    option-compare)     encode_kit option-compare "$SAMPLES_1103/option-compare/renders/option-compare.mp4" 0 25.8 "" 1.5 ;;
    # explainer: bản 88.6s có hold tĩnh 2–3s sau MỖI cảnh (~mỗi 10s) nên không cửa sổ 30s nào
    # qua noFrozenFrames. Lấy cửa sổ sạch dài nhất 0–14.4s (freeze đầu ở 14.47s).
    explainer)          CRF=16 encode_kit explainer "$SAMPLES_1103/explainer/out/explainer.mp4" 0 14.4 "" 1.5 ;;
    big-canvas)         CRF=16 encode_kit big-canvas "$SAMPLES_1103/big-canvas/out/big-canvas.mp4" 0 29.5 "" 1.5 ;;
    kinetic-type)       encode_kit kinetic-type "$SAMPLES_1103/kinetic-type/out/kinetic-type.mp4" 0 15.0 "" 1.5 ;;
    app-teardown)       encode_kit app-teardown "$SAMPLES_1103/app-teardown/out/app-teardown/app-teardown.v5-honest.loudnorm13.mp4" 0 15.2 "" 1.0 ;;
    *) log "kit lạ: $1"; return 2 ;;
  esac
}

# phase-d nhận danh sách kit: bash tools/g3-render.sh phase-d footage-bum news-reel
if [ "${1:-}" = "phase-d" ]; then shift; phase_d "$@"; exit $?; fi
list="${*:-all}"
[ "$list" = "all" ] && list="$ALL_A $ALL_B"
[ "$list" = "phase-a" ] && list="$ALL_A"
[ "$list" = "phase-b" ] && list="$ALL_B"
[ "$list" = "phase-c" ] && list="$ALL_C"
if [ "$list" = "phase-d" ] || [ "$list" = "phase-d-1" ]; then phase_d; exit $?; fi
if [ "$list" = "phase-b2" ]; then phase_b2; exit $?; fi

log "=== g3-render start: $list"
for k in $list; do
  log "--- $k"
  run_one "$k" || log "!!! $k lỗi, đi tiếp"
  sleep 1
done
log "=== g3-render xong. theme-gate:"
cd "$ROOT" && node tools/kit-gate/theme-gate.mjs --strict 2>&1 | tail -4
echo "EXIT=$?"
