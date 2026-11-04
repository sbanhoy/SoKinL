#!/usr/bin/env bash
# Bước 2: chuẩn bị browser rasterizer + render probe 8s, đo thời gian.
set -uo pipefail
CD="/Users/luongthanhvanlong/VScode/Content Creater/hypit-lab/probe"
LOG=/tmp/hypit-runtime.log
exec > >(tee "$LOG") 2>&1
set -x
cd "$CD" || exit 1

time npx --no-install hypit runtime up --runtime hypit.runtime.json --project . 2>&1 | tail -20
time npx --no-install hypit doctor --runtime hypit.runtime.json --project . 2>&1 | tail -20
npx --no-install hypit check chat.svml --project .
time npx --no-install hypit build chat.svrun --project . --runtime hypit.runtime.json --follow 2>&1 | tail -30
echo "DONE-RUNTIME"
