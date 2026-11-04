#!/usr/bin/env bash
# ACE-Step local music engine — cài đặt detached (Apache-2.0, local, 0đ).
# v2: tải weights SONG SONG (tools/hf-fetch-ace-step.sh) chạy cùng lúc với pip deps → nhanh hơn ~10x.
# Log: ace-step-local/logs/install.log · Server: ace-step-local/logs/server.log · Weights: ace-step-local/logs/hf-parallel.log
# Chạy:  nohup bash tools/ace-step-install.sh >/dev/null 2>&1 &
set -uo pipefail

WS="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT="$WS/ace-step-local"
mkdir -p "$ROOT"/logs "$ROOT"/vendor "$ROOT"/models
LOG="$ROOT/logs/install.log"
exec >>"$LOG" 2>&1

stage() { echo "[$(date +%H:%M:%S)] STAGE $*"; }
fail()  { echo "[$(date +%H:%M:%S)] FAIL $*"; echo "RESULT=FAIL"; exit "${2:-1}"; }

stage start
FREE_GB=$(( $(df -k "$WS" | tail -1 | awk '{print $4}') / 1048576 ))
echo "workspace=$WS disk_free=${FREE_GB}G"
[ "$FREE_GB" -lt 12 ] && fail "cần >=12G trống (model 8.3G + venv ~2G), đang có ${FREE_GB}G" 10

export PIP_CACHE_DIR="$ROOT/.pipcache" \
       HF_HOME="$ROOT/models/hf" TORCH_HOME="$ROOT/models/torch" \
       MPLCONFIGDIR="$ROOT/.mpl" HF_HUB_DISABLE_TELEMETRY=1 \
       CKPT="$ROOT/models/ace-step"
PY=/opt/homebrew/bin/python3.12   # torch chưa có wheel cho 3.15

stage clone
if [ ! -d "$ROOT/vendor/ACE-Step/.git" ]; then
  git clone --depth 1 https://github.com/ace-step/ACE-Step.git "$ROOT/vendor/ACE-Step" || fail clone 11
fi
cd "$ROOT/vendor/ACE-Step" || fail cd 12

stage venv
[ -x "$ROOT/venv/bin/python" ] || { "$PY" -m venv "$ROOT/venv" || fail venv 13; }
"$ROOT/venv/bin/python" -m pip install -q --upgrade pip || fail pip-upgrade 14

stage torch
if "$ROOT/venv/bin/python" -c "import torch" 2>/dev/null; then
  echo "torch đã có, bỏ qua"
else
  "$ROOT/venv/bin/pip" install -q torch torchaudio || fail torch 15
fi

# weights tải song song, chạy nền để pip deps làm cùng lúc
stage weights-parallel
nohup bash "$WS/tools/hf-fetch-ace-step.sh" >/dev/null 2>&1 &
WPID=$!
echo "hf-fetch pid=$WPID"

stage install-acestep
"$ROOT/venv/bin/pip" install -q -e . || fail acestep-install 16

stage verify-import
"$ROOT/venv/bin/python" - <<'PY' || fail import 17
import torch, sys
print("python", sys.version.split()[0], "torch", torch.__version__, "mps", torch.backends.mps.is_available())
PY

stage wait-weights
wait "$WPID" || fail weights 18
tail -3 "$ROOT/logs/hf-parallel.log"
du -sh "$CKPT"

stage load-test
"$ROOT/venv/bin/acestep" --port 7865 --bf16 false --checkpoint_path "$CKPT" >"$ROOT/logs/server.log" 2>&1 &
SRV=$!
UP=0
for _ in $(seq 1 150); do   # tối đa 25 phút
  sleep 10
  if grep -qiE "Running on local URL|Uvicorn running|listening on" "$ROOT/logs/server.log" 2>/dev/null; then UP=1; break; fi
  kill -0 "$SRV" 2>/dev/null || { echo "server chết sớm"; break; }
done
tail -15 "$ROOT/logs/server.log"
kill "$SRV" 2>/dev/null; sleep 2; kill -9 "$SRV" 2>/dev/null
echo "server_up=$UP"
[ "$UP" -eq 1 ] || fail load-test 19

stage done
du -sh "$ROOT"
echo "RESULT=OK"
