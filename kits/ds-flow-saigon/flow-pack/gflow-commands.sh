#!/usr/bin/env bash
set -euo pipefail

echo "== 01-street (8s, 20 credits)"
gflow video t2v "$(cat flow-pack/01-street.txt)" --model veo-fast --duration 8 --aspect 9:16 --out-dir out/clips --json | tee "out/clips/01-street.json"
sleep 8

echo "== 02-coffee (8s, 20 credits)"
gflow video t2v "$(cat flow-pack/02-coffee.txt)" --model veo-fast --duration 8 --aspect 9:16 --out-dir out/clips --json | tee "out/clips/02-coffee.json"
sleep 8

echo "== 03-balcony (4s, 20 credits)"
gflow video t2v "$(cat flow-pack/03-balcony.txt)" --model veo-fast --duration 4 --aspect 9:16 --out-dir out/clips --json | tee "out/clips/03-balcony.json"
sleep 8
