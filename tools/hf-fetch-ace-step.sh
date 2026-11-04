#!/usr/bin/env bash
# Tải weights ACE-Step v1 3.5B bằng nhiều kết nối song song.
# Lý do: HF throttle 1 kết nối ~0.5 MB/s → 8.3GB mất ~5h. Song song 8 luồng đo được ~6.7 MB/s → ~25 phút.
# Dùng: bash tools/hf-fetch-ace-step.sh   (log: ace-step-local/logs/hf-parallel.log)
set -uo pipefail

WS="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$WS/ace-step-local/models/ace-step"
LOG="$WS/ace-step-local/logs/hf-parallel.log"
BASE="https://huggingface.co/ACE-Step/ACE-Step-v1-3.5B/resolve/main"
CHUNK=$((48 * 1024 * 1024))
PAR=8
mkdir -p "$DEST" "$(dirname "$LOG")"
exec >>"$LOG" 2>&1

log() { echo "[$(date +%H:%M:%S)] $*"; }
fsize() { stat -f%z "$1" 2>/dev/null || echo 0; }

FILES=(
  "ace_step_transformer/config.json:639"
  "ace_step_transformer/diffusion_pytorch_model.safetensors:6611422728"
  "config.json:639"
  "music_dcae_f8c8/config.json:1034"
  "music_dcae_f8c8/diffusion_pytorch_model.safetensors:313646516"
  "music_vocoder/config.json:940"
  "music_vocoder/diffusion_pytorch_model.safetensors:206350988"
  "umt5-base/config.json:848"
  "umt5-base/model.safetensors:1127460248"
  "umt5-base/special_tokens_map.json:7079"
  "umt5-base/tokenizer.json:16837459"
  "umt5-base/tokenizer_config.json:61728"
)

chunk_fetch() {
  local i="$1"
  local start=$((i * CHUNK))
  local end=$((start + CHUNK - 1))
  [ "$end" -ge "$SIZE" ] && end=$((SIZE - 1))
  curl -sL --retry 3 --retry-delay 2 --max-time 900 \
       -r "$start-$end" -o "$PARTS/$i.part" "$BASE/$REL"
}
export -f chunk_fetch

get_file() {
  local rel="$1" size="$2" out="$DEST/$1"
  mkdir -p "$(dirname "$out")"
  if [ -f "$out" ] && [ "$(fsize "$out")" = "$size" ]; then log "skip  $rel"; return 0; fi
  if [ "$size" -le "$CHUNK" ]; then
    log "tải   $rel (${size}B, 1 kết nối)"
    curl -sL --retry 3 --max-time 600 -o "$out" "$BASE/$rel" && [ "$(fsize "$out")" = "$size" ] && return 0
    log "FAIL  $rel"; return 1
  fi
  local n=$(( (size + CHUNK - 1) / CHUNK ))
  PARTS="$DEST/.parts/$(echo "$rel" | tr '/' '_')"
  REL="$rel" SIZE="$size" PARTS="$PARTS" CHUNK="$CHUNK" BASE="$BASE"
  export REL SIZE PARTS CHUNK BASE
  rm -rf "$PARTS"; mkdir -p "$PARTS"
  log "tải   $rel (${size}B → $n chunk, PAR=$PAR)"
  seq 0 $((n - 1)) | xargs -P "$PAR" -I{} bash -c 'chunk_fetch "$@"' _ {}
  local tmp="$out.tmp" i total=0
  rm -f "$tmp"
  for ((i = 0; i < n; i++)); do
    [ -s "$PARTS/$i.part" ] || { log "FAIL  $rel thiếu chunk $i"; return 1; }
    cat "$PARTS/$i.part" >>"$tmp"
    total=$(( total + $(fsize "$PARTS/$i.part") ))
  done
  if [ "$total" != "$size" ]; then log "FAIL  $rel size=$total expect=$size"; return 1; fi
  mv -f "$tmp" "$out"; rm -rf "$PARTS"
  log "xong  $rel"
  return 0
}

log "=== start (dest=$DEST, CHUNK=$((CHUNK / 1048576))MB, PAR=$PAR)"
RC=0
for entry in "${FILES[@]}"; do
  get_file "${entry%:*}" "${entry##*:}" || RC=1
done
TOTAL=$(du -sk "$DEST" | awk '{print $1}')
log "=== done rc=$RC tổng $((TOTAL / 1024))MB"
echo "RESULT=$([ "$RC" = 0 ] && echo OK || echo FAIL)"
exit $RC
