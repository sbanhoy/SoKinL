#!/bin/bash
# Bộ kiểm độc lập cho engine tools/vfx/long16 v0 (task long16-v0-2611).
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Chạy: bash tools/night/checks/check-long16-v0.sh   (exit 0 = xanh)
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$WS" || exit 2
L="$WS/tools/vfx/long16"
J="$WS/work/2026-11-26-long16-v0"
M="$J/out/master-16x9.mp4"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
# so sánh số thực: cmp A OP B
num() { awk -v a="$1" -v b="$3" "BEGIN{exit !(a $2 b)}"; }

# 1. Engine tồn tại
[ -x "$L/make.sh" ] || [ -f "$L/make.sh" ] && ok engine-make || bad "engine-make (thiếu tools/vfx/long16/make.sh)"
bash -n "$L/make.sh" 2>/dev/null && ok make-syntax || bad make-syntax

# 2. Luật 0b: F1 sạch; §16: long16 không đụng minimal-talking-head
[ -z "$(git status --porcelain -- tools/vfx/footage)" ] && ok f1-untouched || bad "f1-untouched (tools/vfx/footage có thay đổi)"
# skills/minimal-talking-head vốn là '?? ' (untracked) do Pro cá nhân; chỉ chấp nhận đúng trạng thái nền đó
mth=$(git status --porcelain -- skills/minimal-talking-head | grep -v '^?? skills/minimal-talking-head/$')
[ -z "$mth" ] && ok mth-untouched || bad "mth-untouched ($mth)"
if [ -d "$L" ]; then
  grep -rIl 'minimal-talking-head' "$L" >/dev/null 2>&1 && bad "long16-khong-tham-chieu-mth" || ok long16-khong-tham-chieu-mth
  grep -rIlE 'tools/vfx/footage/.*(import|source|exec)|from +footage|import +footage' "$L" >/dev/null 2>&1 && bad "khong-import-f1" || ok khong-import-f1
else bad "thu-muc-long16-ton-tai"; fi

# 3. Khoá render
grep -rIqE 'claims/render|render-lock' "$L" 2>/dev/null && ok render-lock-ref || bad "render-lock-ref (make.sh không dùng .claims/render)"
grep -rIq 'trap' "$L/make.sh" 2>/dev/null && ok lock-trap || bad "lock-trap (không có trap nhả khoá)"
if bash tools/core/render-lock.sh status 2>/dev/null | grep -i 'long16' | grep -qi 'live'; then bad "khong-con-khoa-song"; else ok khong-con-khoa-song; fi

# 4. Master
if [ ! -f "$M" ]; then
  bad "master-ton-tai ($M)"
else
  ok master-ton-tai
  v=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,pix_fmt,width,height,avg_frame_rate,r_frame_rate -of csv=p=0 "$M" </dev/null)
  IFS=, read -r vc w h pf rfr afr <<<"$v"
  [ "$w,$h" = "1920,1080" ] && ok size-1920x1080 || bad "size ($w,$h)"
  [ "$vc" = "h264" ] && [ "$pf" = "yuv420p" ] && ok codec-h264-yuv420p || bad "codec ($vc/$pf)"
  fps=$(awk -F/ '{ if ($2>0) printf "%.3f", $1/$2; else print 0 }' <<<"$afr")
  num "$fps" ">=" 29.97 && num "$fps" "<=" 30.03 && ok fps-30 || bad "fps ($fps)"
  [ "$afr" = "$rfr" ] && ok fps-cfr || bad "fps-cfr ($afr vs $rfr)"
  a=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of csv=p=0 "$M" </dev/null)
  IFS=, read -r ac ar ach <<<"$a"
  [ "$ac" = "aac" ] && [ "$ar" = "48000" ] && [ "${ach:-0}" -ge 1 ] && ok audio-aac-48k || bad "audio ($a)"
  vd=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$M" </dev/null)
  ad=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$M" </dev/null)
  case "$vd$ad" in *N/A*|'') bad "duration-na";; *)
    num "$vd" ">=" 40 && num "$vd" "<=" 50 && ok duration-40-50s || bad "duration ($vd)"
    d=$(awk -v a="$vd" -v b="$ad" 'BEGIN{x=a-b; if(x<0)x=-x; print x}')
    num "$d" "<" 0.15 && ok av-duration-diff || bad "av-duration-diff ($d)";;
  esac
  # Loudness (ebur128) nếu đo được
  lg=$(ffmpeg -nostats -hide_banner -i "$M" -vn -af ebur128=peak=true -f null - 2>&1 </dev/null)
  I=$(echo "$lg" | awk '/Integrated loudness:/{f=1} f&&/I:/{print $2; exit}')
  P=$(echo "$lg" | awk '/True peak:/{f=1} f&&/Peak:/{print $2; exit}')
  if [ -n "$I" ] && [ -n "$P" ]; then
    num "$I" ">=" -17.5 && num "$I" "<=" -14.5 && ok "loudness-16LUFS ($I)" || bad "loudness ($I LUFS, cần -16 +-1.5)"
    num "$P" "<=" -1.0 && ok "true-peak ($P)" || bad "true-peak ($P dBTP, cần <= -1.0)"
  else bad "loudness-do-duoc (ebur128 không ra số)"; fi
  # Hình có thật: khung giữa không phải đen
  ym=$(ffmpeg -nostats -hide_banner -ss 20 -i "$M" -frames:v 1 -vf signalstats,metadata=print:file=- -an -f null - 2>/dev/null </dev/null | awk -F= '/YAVG/{print $2; exit}')
  [ -n "$ym" ] && num "$ym" ">" 20 && ok "khung-khong-den ($ym)" || bad "khung-khong-den (YAVG=${ym:-n/a})"
  # Không ghi đè bản cũ: nếu có file prev thì phải còn đọc được
  for p in "$J"/out/master-16x9.v*-prev.mp4; do [ -e "$p" ] || continue
    ffprobe -v error "$p" </dev/null && ok "ban-cu-doc-duoc $(basename "$p")" || bad "ban-cu-hong $p"; done
fi

[ $fail -eq 0 ] && { echo "== long16-v0: XANH =="; exit 0; } || { echo "== long16-v0: ĐỎ =="; exit 1; }
