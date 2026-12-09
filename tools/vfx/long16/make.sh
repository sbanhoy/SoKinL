#!/bin/bash
# tools/vfx/long16/make.sh -- engine long16 v0: master ngang 16:9 1920x1080 30fps + AAC 48k.
#   make.sh <job_dir> --src <file> --start S --dur D
# Ghi <job_dir>/out/master-16x9.mp4, log <job_dir>/logs/make.log.
# v0 CHI khung ngang + tieng + khoa render. Chua phu de/lower-third/nhac/cat lang (v1).
#
# Nguon logic (chep y, khong import -- luat 0b cam sua/import F1):
#   tools/vfx/footage/make.sh:13      duong dan thu muc khoa render .claims/render
#   tools/vfx/footage/make.sh:23-35   take_lock: tao file bang (set -C), doi PID chet / qua 8h
#   tools/vfx/footage/make.sh:36-44   release_locks: chi xoa khoa neu dong dau la $$ + trap EXIT
#   tools/vfx/footage/make.sh:6       export PATH/LANG cho ffmpeg homebrew
#   tools/vfx/footage/prep_cut.py:109-112  scale/crop doc -> doi thanh scale+pad ngang
#   tools/vfx/footage/lib_audio.py:25-40   loudnorm I/TP + ha TP neu vuot (2 luot)
set -uo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
HERE="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$HERE/../../.." && pwd)"
PY=/usr/bin/python3
HELPER="$HERE/loud.py"
CLAIM="$WS/agentvid-kits-2026-10/.claims/render"
STALE=28800                 # khoa khong ai giu qua 8 gio thi tiep quan (nhu render-lock.sh:11)
MIN_FREE_KB=$((10 * 1024 * 1024))   # 10 GB (spec)
W=1920 H=1080 FPS=30
TARGET_I=-16 TARGET_TP=-1.5 LRA=11
PAD_COLOR=0x1F2B5B          # navy brand.json v1.2 (brand/sokinl/brand.json:14)
RENDER_LOCK=""

say() { printf '[long16] %s %s\n' "$(date '+%H:%M:%S')" "$*"; }
usage() {
  cat >&2 <<'EOF'
usage: make.sh <job_dir> --src <file> --start S --dur D
  --src    file video nguon (mp4/mkv/mov)
  --start  giay bat dau (mac dinh 0)
  --dur    do dai giay (mac dinh 45)
EOF
  exit 2
}

# --- khoa render: chep tools/vfx/footage/make.sh:23-44 -----------------------
take_lock() {   # $1=file khoa $2=nhan -> 0 khi giu duoc
  local f="$1" label="$2" pid started now
  printf '%s %s %s %s\n' "$$" "$(date +%s)" "long16" "$label" > "${f}.new.$$" 2>/dev/null || return 1
  if ( set -C; cat "${f}.new.$$" > "$f" ) 2>/dev/null; then rm -f "${f}.new.$$"; return 0; fi
  rm -f "${f}.new.$$"
  pid=""; started=0; read -r pid started _ 2>/dev/null < "$f" || true
  now=$(date +%s)
  # Chi thoát khi khoá của tiến trình còn sống; pid chết thì tiếp quản (như F1 :30).
  if [ -n "${pid:-}" ] && kill -0 "$pid" 2>/dev/null; then
    echo "Khoa '$label' dang bi giu boi pid $pid (con song): khong ghi de" >&2
    return 3
  fi
  rm -f "$f"
  ( set -C; printf '%s %s long16 %s\n' "$$" "$now" "$label" > "$f" ) 2>/dev/null \
    || { echo "Khoa '$label' vua bi nguoi khac lay" >&2; return 3; }
  return 0
}
release_lock() {
  [ -n "${RENDER_LOCK:-}" ] && [ -f "$RENDER_LOCK" ] || return 0
  local p=""; read -r p _ 2>/dev/null < "$RENDER_LOCK" || true
  [ "$p" = "$$" ] && rm -f "$RENDER_LOCK"
  return 0
}
trap 'release_lock' EXIT INT TERM HUP

# --- tham so ----------------------------------------------------------------
[ $# -ge 1 ] || usage
JOB="$1"; shift
SRC="" START=0 DUR=45
while [ $# -gt 0 ]; do
  case "$1" in
    --src) SRC="${2:-}"; shift 2 ;;
    --src=*) SRC="${1#*=}"; shift ;;
    --start) START="${2:-}"; shift 2 ;;
    --start=*) START="${1#*=}"; shift ;;
    --dur) DUR="${2:-}"; shift 2 ;;
    --dur=*) DUR="${1#*=}"; shift ;;
    -h|--help) usage ;;
    *) echo "tham so la: $1" >&2; usage ;;
  esac
done
[ -n "$SRC" ] || { echo "thieu --src" >&2; usage; }
case "$START" in ''|*[!0-9.]*) echo "--start phai la so giay: $START" >&2; exit 2 ;; esac
case "$DUR" in ''|*[!0-9.]*) echo "--dur phai la so giay: $DUR" >&2; exit 2 ;; esac
awk -v d="$DUR" 'BEGIN{exit !(d > 0)}' || { echo "--dur phai > 0" >&2; exit 2; }

mkdir -p "$JOB" || exit 2
JOB="$(cd "$JOB" && pwd)" || { echo "khong vao duoc job_dir: $1" >&2; exit 2; }
OUT="$JOB/out"; TMP="$JOB/tmp"; LOGS="$JOB/logs"
mkdir -p "$OUT" "$TMP" "$LOGS" || exit 2
LOG="$LOGS/make.log"
: > "$LOG.$$"
exec >> "$LOG.$$" 2>&1
say "=== long16 make.sh v0 -- $(date '+%F %T')"
say "job=$JOB src=$SRC start=$START dur=$DUR"

# --- kiem tra dau vao -------------------------------------------------------
[ -f "$SRC" ] || { say "LOI: khong co file nguon: $SRC"; mv -f "$LOG.$$" "$LOG"; exit 2; }
[ -e "$WS/.agents/STOP" ] && { say "LOI: co .agents/STOP, dung"; mv -f "$LOG.$$" "$LOG"; exit 2; }
free_kb=$(df -k "$JOB" | awk 'NR==2{print $4}')
[ -n "${free_kb:-}" ] || { say "LOI: khong doc duoc df"; mv -f "$LOG.$$" "$LOG"; exit 2; }
if [ "$free_kb" -lt "$MIN_FREE_KB" ]; then
  say "LOI: dia con $((free_kb / 1024 / 1024)) GB < 10 GB (exit 4)"; mv -f "$LOG.$$" "$LOG"; exit 4
fi
say "dia con $((free_kb / 1024 / 1024)) GB"

# --- probe nguon: huong khung, fps, HDR -------------------------------------
PROBE="$("$PY" "$HELPER" probe "$SRC" 2>>"$LOG.$$")" || { say "LOI: ffprobe nguon hong"; mv -f "$LOG.$$" "$LOG"; exit 2; }
eval "$PROBE"           # w= h= fps= transfer= primaries= pix_fmt= duration=
[ -n "${w:-}" ] || { say "LOI: khong doc duoc kich thuoc nguon"; mv -f "$LOG.$$" "$LOG"; exit 2; }
say "nguon ${w}x${h} fps=${fps} transfer=${transfer} primaries=${primaries} pix=${pix_fmt} dai=${duration:-?}s"
src_dur="${duration:-0}"
case "$src_dur" in ''|N/A) src_dur=0 ;; esac
if awk -v s="$START" -v d="$DUR" -v t="$src_dur" 'BEGIN{exit !(t>0 && s+d > t)}'; then
  say "LOI: start+dur ($START+$DUR) vuot thoi luong nguon (${src_dur}s)"; mv -f "$LOG.$$" "$LOG"; exit 2
fi

# --- khoa render (toan may, dung chung voi F1) ------------------------------
mkdir -p "$CLAIM"
LOCK_FILE="$CLAIM/long16-render.lock"
take_lock "$LOCK_FILE" "long16 master 16x9 $JOB"; rc=$?
if [ "$rc" -ne 0 ]; then say "LOI: khong lay duoc khoa render (exit 3)"; mv -f "$LOG.$$" "$LOG"; exit 3; fi
RENDER_LOCK="$LOCK_FILE"
say "giu khoa $LOCK_FILE (pid $$)"

# --- khong ghi de ban cu (AGENTS.md §14.2) ----------------------------------
MASTER="$OUT/master-16x9.mp4"
if [ -e "$MASTER" ]; then
  n=1
  while [ -e "$OUT/master-16x9.v$n-prev.mp4" ]; do n=$((n + 1)); done
  mv "$MASTER" "$OUT/master-16x9.v$n-prev.mp4" \
    || { say "LOI: khong archive duoc ban cu"; mv -f "$LOG.$$" "$LOG"; exit 2; }
  say "ban cu -> out/master-16x9.v$n-prev.mp4"
fi

# --- bo loc hinh: HDR (HLG/PQ) tone-map ve SDR BT.709, roi scale+pad ngang --
fps_num="${fps%/*}"; fps_den="${fps#*/}"
[ "$fps_num" = "$fps" ] && fps_den=1
hdr=0
case "${transfer:-unknown}" in
  arib-std-b67|smpte2084|smpte428|linear) hdr=1 ;;
esac
VSTEP="fps=${FPS},setsar=1"
if [ "$hdr" = "1" ]; then
  # nguon 10-bit HDR: sang linear -> tonemap -> BT.709.
  # mobius (khong phai hable): do 26/11 tren work/2026-11-15-chatgpt-wallet/input/raw.mp4
  # (HLG 1080x1920) cho YAVG 136 vs hable 78 -- hable lam toi/sai mau da.
  VSTEP="format=yuv420p10le,colorspace=space=bt709:trc=linear:primaries=bt709:iall=bt2020:fast=0,tonemap=tonemap=mobius:desat=2:peak=100,colorspace=all=bt709:format=yuv420p,$VSTEP,format=yuv420p"
  say "nguon HDR (${transfer}): tone-map mobius -> SDR bt709"
else
  VSTEP="format=yuv420p,$VSTEP"
fi
if awk -v a="$w" -v b="$h" 'BEGIN{exit !(a>0 && b>0 && a/b > 1.75)}'; then
  VFIT="scale=${W}:${H}:force_original_aspect_ratio=decrease,setsar=1"
  say "nguon ngang >=16:9: chi scale"
else
  VFIT="scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=${PAD_COLOR},setsar=1"
  say "nguon doc/hep: scale+pad ${W}x${H} mau ${PAD_COLOR}"
fi
VF="$VFIT,$VSTEP"

# --- luot 1: cat + encode hinh (khong tieng) --------------------------------
SEG="$TMP/video.mp4"
say "luot 1: cat ${DUR}s tu ${START}s -> hinh 1920x1080 ${FPS}fps"
ffmpeg -hide_banner -nostdin -y -ss "$START" -t "$DUR" -i "$SRC" \
  -map 0:v:0 -an -vf "$VF" -r "$FPS" -fps_mode cfr \
  -c:v libx264 -preset medium -crf 18 -profile:v high -level 4.1 \
  -pix_fmt yuv420p -g 60 -keyint_min 30 -sc_threshold 0 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -movflags +faststart "$SEG"
rc=$?
[ "$rc" -eq 0 ] && [ -s "$SEG" ] || { say "LOI: ffmpeg hinh exit $rc"; mv -f "$LOG.$$" "$LOG"; exit 1; }
say "luot 1 xong: $(du -h "$SEG" | cut -f1)"

# --- tieng: cat ra wav 48k stereo ------------------------------------------
VOICE="$TMP/voice.wav"
ffmpeg -hide_banner -nostdin -y -ss "$START" -t "$DUR" -i "$SRC" \
  -map 0:a:0? -vn -ac 2 -ar 48000 -c:a pcm_s16le "$VOICE"
if [ $? -ne 0 ] || [ ! -s "$VOICE" ]; then
  say "canh bao: nguon khong co tieng -> dung im lang 48k stereo"
  ffmpeg -hide_banner -nostdin -y -f lavfi -t "$DUR" \
    -i "anullsrc=channel_layout=stereo:sample_rate=48000" -c:a pcm_s16le "$VOICE" \
    || { say "LOI: khong tao duoc im lang"; mv -f "$LOG.$$" "$LOG"; exit 1; }
fi

# --- luot 2: loudnorm 2 luot (do truoc, ap sau) ----------------------------
AN="$TMP/loudnorm.json"
"$PY" "$HELPER" analyze "$VOICE" "$TARGET_I" "$TARGET_TP" > "$AN" || { say "LOI: loudnorm luot do"; mv -f "$LOG.$$" "$LOG"; exit 1; }
mi=$("$PY" "$HELPER" get "$AN" input_i)      || exit 1
mtp=$("$PY" "$HELPER" get "$AN" input_tp)    || exit 1
mlra=$("$PY" "$HELPER" get "$AN" input_lra)  || exit 1
mth=$("$PY" "$HELPER" get "$AN" input_thresh) || exit 1
moff=$("$PY" "$HELPER" get "$AN" target_offset) || exit 1
say "do loudness: I=${mi} TP=${mtp} LRA=${mlra} thresh=${mth} offset=${moff}"

VOICE2="$TMP/voice2.wav"
# Nguon im lang / khong co tieng: loudnorm tra input_i = -inf, khong do duoc -> bo qua chuan hoa
if ! awk -v i="$mi" 'BEGIN{exit !(i ~ /^-?[0-9.]+$/ && i+0 > -70)}'; then
  say "canh bao: do duoc I=${mi} (im lang/khong co tieng) -> bo qua loudnorm"
  cp "$VOICE" "$VOICE2" || { say "LOI: khong chep duoc voice"; mv -f "$LOG.$$" "$LOG"; exit 1; }
else
ffmpeg -hide_banner -nostdin -y -i "$VOICE" -af \
  "loudnorm=I=${TARGET_I}:TP=${TARGET_TP}:LRA=${LRA}:measured_I=${mi}:measured_TP=${mtp}:measured_LRA=${mlra}:measured_thresh=${mth}:offset=${moff}:linear=true,aresample=48000" \
  -ac 2 -ar 48000 -c:a pcm_s16le "$VOICE2" \
  || { say "LOI: loudnorm luot ap"; mv -f "$LOG.$$" "$LOG"; exit 1; }

m2=$("$PY" "$HELPER" measure "$VOICE2") || { say "LOI: ebur128 khong do duoc"; mv -f "$LOG.$$" "$LOG"; exit 1; }
I="${m2#*I=}"; I="${I%% *}"
TPF="${m2##*TP=}"
say "sau loudnorm luot 1: I=${I} TP=${TPF}"
# Vuot true peak thi ha gain (lib_audio.py:35-40 ha TP xuong -1.9 khi > -1.45)
if awk -v p="$TPF" -v t="$TARGET_TP" 'BEGIN{exit !(p > t)}'; then
  GAIN=$(awk -v p="$TPF" -v t="$TARGET_TP" 'BEGIN{printf "%.2f", t - p}')
  say "true peak ${TPF} > ${TARGET_TP}: ha gain ${GAIN} dB"
  ffmpeg -hide_banner -nostdin -y -i "$VOICE2" -af "volume=${GAIN}dB,aresample=48000" \
    -ac 2 -ar 48000 -c:a pcm_s16le "$VOICE" \
    || { say "LOI: ha gain"; mv -f "$LOG.$$" "$LOG"; exit 1; }
  m3=$("$PY" "$HELPER" measure "$VOICE") || { say "LOI: ebur128 sau ha gain"; mv -f "$LOG.$$" "$LOG"; exit 1; }
  say "sau ha gain: $m3"
  cp "$VOICE" "$VOICE2" || exit 1
fi
fi

# --- mux: hinh + AAC 48k, cat theo hinh -------------------------------------
ADUR=$("$PY" "$HELPER" audio_dur "$VOICE2")
[ -n "$ADUR" ] || ADUR=0
say "audio tho dai ${ADUR}s"
ffmpeg -hide_banner -nostdin -y -i "$SEG" -i "$VOICE2" \
  -map 0:v:0 -map 1:a:0 -c:v copy \
  -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -af "aresample=48000:async=1:first_pts=0" \
  -shortest -movflags +faststart \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  "$TMP/master.mp4" \
  || { say "LOI: mux"; mv -f "$LOG.$$" "$LOG"; exit 1; }

# --- kiem tra nhanh truoc khi giao -----------------------------------------
CHK=$("$PY" "$HELPER" probe "$TMP/master.mp4")
echo "$CHK" >> "$LOG.$$"
dm=$(printf '%s\n' "$CHK" | sed -n 's/^duration=//p')
say "master tam: ${dm}s"
ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels \
  -of csv=p=0 "$TMP/master.mp4" >> "$LOG.$$" 2>&1
mv -f "$TMP/master.mp4" "$MASTER" || { say "LOI: khong chuyen duoc master"; mv -f "$LOG.$$" "$LOG"; exit 1; }
say "GHI $MASTER ($(du -h "$MASTER" | cut -f1))"

# --- don trung gian --------------------------------------------------------
case "$TMP" in "$JOB"/tmp*) rm -f "$SEG" "$VOICE" "$VOICE2" "$AN" ;; esac
rmdir "$TMP" 2>/dev/null || true
mv -f "$LOG.$$" "$LOG"
say "xong"
exit 0
