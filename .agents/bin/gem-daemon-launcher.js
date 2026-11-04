#!/usr/bin/env node
/* gem-daemon-launcher.js — "xe chở" TCC cho LaunchAgent.
 *
 * LaunchAgent chạy file này bằng binary của DeepSeek Harness ở chế độ node
 * (ELECTRON_RUN_AS_NODE=1). Lý do: macOS TCC chặn tiến trình do launchd sinh ra
 * đọc thư mục Documents (Operation not permitted), kể cả khi cấp Full Disk Access
 * cho /bin/bash. Binary DSH đã có quyền nên các tiến trình con (bash → agy) thừa hưởng.
 *
 * Nhiệm vụ: spawn .agents/bin/gem-daemon, giữ nó là con, thoát theo nó để launchd
 * restart cả cặp nếu daemon chết (KeepAlive).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const DAEMON = path.join(ROOT, '.agents', 'bin', 'gem-daemon');
const LOG = path.join(ROOT, '.agents', 'logs', 'daemon.log');

function log(msg) {
  try {
    fs.appendFileSync(LOG, '[' + new Date().toISOString() + '] [launcher] ' + msg + '\n');
  } catch (_) {
    /* ignore logging errors */
  }
}

if (!fs.existsSync(DAEMON)) {
  log('không thấy daemon: ' + DAEMON + ' — thoát');
  process.exit(1);
}

log('start pid=' + process.pid + ' root=' + ROOT);

const child = spawn('/bin/bash', [DAEMON], {
  cwd: ROOT,
  stdio: 'inherit',
  env: process.env,
});

child.on('error', (err) => {
  log('spawn error: ' + err.message);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  log('daemon exit code=' + code + ' signal=' + signal);
  process.exit(code === null ? 1 : code);
});

for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP']) {
  process.on(sig, () => {
    log('nhận ' + sig + ' — dừng daemon');
    try {
      child.kill(sig);
    } catch (_) {
      /* ignore */
    }
  });
}
