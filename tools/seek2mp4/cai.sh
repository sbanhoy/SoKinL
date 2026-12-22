#!/usr/bin/env bash
# Cài seek2mp4 ghim bản cho kit SoKinL: npm ci → vá khung 0 → tải Electron + tự thử 1 giây. Chạy lại được.
set -euo pipefail
cd "$(dirname "$0")"
npm ci --cache "$PWD/node_modules/.npm-cache" --no-audit --no-fund
rm -rf node_modules/.npm-cache
node va.mjs
env -u ELECTRON_RUN_AS_NODE ./node_modules/.bin/seek2mp4 setup
