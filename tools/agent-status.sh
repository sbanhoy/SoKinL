#!/usr/bin/env bash
# tools/agent-status.sh — 1 lệnh duy nhất để DSH biết queue + worker đang làm gì
cd "$(dirname "$0")/.." || exit 2
echo "== QUEUE =="
if [ -f .agents/logs/qbuild-queue.log ]; then tail -6 .agents/logs/qbuild-queue.log; else echo "  (chưa có log)"; fi
echo "== QODER =="
echo "  worker free: Gemini (gem-task, 2 account) + Gemma local · Qoder ĐÃ XOÁ 2026-10-27"
ps aux | grep -E "[q]oder-task run" | sed -E 's/.*tasks\/([^ ]+)\.md.*/  RUN \1/' | head -3
echo "== GEMINI =="
bash .agents/bin/gem-task health 2>/dev/null | grep -E "khả dụng *:|slot [0-9]|song song|STOP " | sed 's/^ */  /' | head -6
