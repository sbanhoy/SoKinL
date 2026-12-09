#!/bin/bash
# chay-vong.sh [--thu N] [--gia-lap] [--v-dir DIR]
# Thả vòng DSH tự học chạy nền (detached). Log: /tmp/vong-mnc.log · pid: <v_dir>/pid
# Không tự chạy đợt thật: chỉ chạy khi người dùng gõ lệnh.
set -uo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
P="$(cd "$SELF/../../.." && pwd -P)"
VDIR="$P/vong"
THU=""
GIA_LAP=0

su_dung() {
  sed -n '2,4p' "$SELF/$(basename "${BASH_SOURCE[0]}")"
}

while [ $# -gt 0 ]; do
  case "$1" in
    --thu)
      [ $# -ge 2 ] || { echo "chay-vong: --thu can mot so" >&2; exit 2; }
      THU="$2"; shift 2 ;;
    --gia-lap)
      GIA_LAP=1; shift ;;
    --v-dir)
      [ $# -ge 2 ] || { echo "chay-vong: --v-dir can mot thu muc" >&2; exit 2; }
      VDIR="$2"; shift 2 ;;
    -h|--help)
      su_dung; exit 0 ;;
    *)
      echo "chay-vong: tham so la: $1" >&2; su_dung >&2; exit 2 ;;
  esac
done

mkdir -p "$VDIR" || { echo "chay-vong: khong tao duoc $VDIR" >&2; exit 1; }

ARGS=(--v-dir "$VDIR")
if [ -n "$THU" ]; then ARGS+=(--thu "$THU"); fi
if [ "$GIA_LAP" -eq 1 ]; then ARGS+=(--gia-lap); fi

nohup python3 "$SELF/vong.py" "${ARGS[@]}" > /tmp/vong-mnc.log 2>&1 &
PID=$!
echo "$PID" > "$VDIR/pid"
echo "chay-vong: pid $PID · log /tmp/vong-mnc.log · v-dir $VDIR"
