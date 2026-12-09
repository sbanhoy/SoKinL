#!/usr/bin/env bash
# tools/itops/upgrade-sre-live.sh — Lệnh 1 chạm để DSH kích hoạt SRE 24/7 + Reload Studio 4317 + Google Flow Music Cache
set -uo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
WS="/Users/luongthanhvanlong/VScode/Content Creater"
cd "$WS" || exit 1

echo "=== [1/4] Cài đặt & nạp LaunchAgent 24/7 (Studio 4317, Tunnel, SRE Daemon) ==="
bash tools/studio-launchd.sh

echo "=== [2/4] Kiểm tra & nạp kho nhạc nền Google Flow Music Cache (40 kit / 6 mood) ==="
node tools/seed-flow-music-cache.mjs

echo "=== [3/4] Chạy vòng tuần tra đầu tiên của Kỹ sư Hệ thống AI (sre-daemon.mjs --once) ==="
node tools/itops/sre-daemon.mjs --once

echo "=== [4/4] Kiểm tra sức khoẻ 13 tiêu chí & chạy bộ test SRE + Auto-Rescue ==="
node tools/itops/health.mjs
node --test sokinl-ai/app/error-map.test.mjs tools/itops/test-sre-rescue.mjs
echo "=== HOÀN TẤT NÂNG CẤP SRE 24/7 ==="
