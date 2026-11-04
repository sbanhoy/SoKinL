#!/usr/bin/env node
/**
 * Studio CLI — Trợ lý kiểm tra môi trường, quản lý cấu hình và phản hồi lỗi
 * Phiên bản: 1.2.0
 * Node.js ESM thuần — Không phụ thuộc thư viện bên ngoài
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const STUDIO_VERSION = '1.2.0';

/**
 * Lấy đường dẫn thư mục lưu trữ ~/.studio
 */
export function getStudioHome(customPath) {
  if (customPath) return path.resolve(customPath);
  if (process.env.STUDIO_HOME) return path.resolve(process.env.STUDIO_HOME);
  return path.join(os.homedir(), '.studio');
}

/**
 * Đảm bảo các thư mục ~/.studio tồn tại
 */
export function ensureStudioDirs(studioHome) {
  const targetHome = studioHome || getStudioHome();
  const dirs = [
    targetHome,
    path.join(targetHome, 'bin'),
    path.join(targetHome, 'keys'),
    path.join(targetHome, 'feedback'),
    path.join(targetHome, 'reports'),
  ];
  for (const d of dirs) {
    if (!fs.existsSync(d)) {
      fs.mkdirSync(d, { recursive: true, mode: 0o700 });
    }
  }
}

/**
 * Chạy lệnh shell an toàn với timeout
 */
export function execCmd(cmd, args = [], timeoutMs = 3000) {
  try {
    const res = spawnSync(cmd, args, {
      encoding: 'utf8',
      timeout: timeoutMs,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    });
    if (res.error) {
      return { ok: false, output: '', error: res.error.message };
    }
    const stdout = (res.stdout || '').trim();
    const stderr = (res.stderr || '').trim();
    if (res.status !== 0) {
      return { ok: false, output: stdout || stderr, code: res.status };
    }
    return { ok: true, output: stdout };
  } catch (err) {
    return { ok: false, output: '', error: err.message };
  }
}

/**
 * Kiểm tra xem binary có trong PATH không
 */
export function commandExists(cmd) {
  const isWin = process.platform === 'win32';
  const lookupCmd = isWin ? 'where' : 'which';
  const res = execCmd(lookupCmd, [cmd]);
  if (res.ok && res.output) {
    return res.output.split('\n')[0].trim();
  }
  return null;
}

/**
 * Phân tích chuỗi phiên bản thành các số semver
 */
export function parseVersion(str) {
  if (!str || typeof str !== 'string') {
    return { raw: '', major: 0, minor: 0, patch: 0 };
  }
  const trimmed = str.trim();
  const match = trimmed.match(/(\d+)\.(\d+)(?:\.(\d+))?/);
  if (match) {
    return {
      raw: trimmed,
      major: parseInt(match[1], 10),
      minor: parseInt(match[2], 10),
      patch: match[3] ? parseInt(match[3], 10) : 0,
    };
  }
  return { raw: trimmed, major: 0, minor: 0, patch: 0 };
}

/**
 * Xếp hạng độ ưu tiên của trạng thái
 */
export function rankStatus(status) {
  switch (status) {
    case 'fail': return 3;
    case 'warn': return 2;
    case 'skip': return 1;
    case 'ok': return 0;
    default: return -1;
  }
}

/**
 * Tính tổng quan các trạng thái check
 */
export function computeSummary(checks) {
  const summary = { ok: 0, warn: 0, fail: 0, skip: 0, total: checks.length };
  for (const c of checks) {
    if (c.status in summary) {
      summary[c.status]++;
    }
  }
  return summary;
}

// ============================================================================
// 18 HÀM KIỂM TRA MÔI TRƯỜNG (DOCTOR CHECKS)
// ============================================================================

export function checkNode() {
  const rawVer = process.versions.node;
  const major = parseInt(rawVer.split('.')[0], 10);
  if (major >= 18) {
    return {
      id: 'node',
      group: 'runtime',
      label: 'Node.js (>= 18)',
      status: 'ok',
      detail: `v${rawVer} (${process.execPath})`,
      fix: '',
    };
  }
  return {
    id: 'node',
    group: 'runtime',
    label: 'Node.js (>= 18)',
    status: 'fail',
    detail: `v${rawVer} (yêu cầu >= 18)`,
    fix: 'Cài đặt Node.js >= 18 từ https://nodejs.org hoặc: brew install node',
  };
}

export function checkPython() {
  const bin = commandExists('python3');
  if (bin) {
    const res = execCmd('python3', ['--version']);
    const ver = res.ok ? res.output : 'Python 3';
    return {
      id: 'python',
      group: 'runtime',
      label: 'Python 3',
      status: 'ok',
      detail: `${ver} (${bin})`,
      fix: '',
    };
  }
  return {
    id: 'python',
    group: 'runtime',
    label: 'Python 3',
    status: 'warn',
    detail: 'chưa tìm thấy python3 trong PATH',
    fix: 'Cài đặt Python 3: brew install python@3.12',
  };
}

export function checkGit() {
  const bin = commandExists('git');
  if (bin) {
    const res = execCmd('git', ['--version']);
    return {
      id: 'git',
      group: 'runtime',
      label: 'Git version control',
      status: 'ok',
      detail: res.ok ? res.output : `git (${bin})`,
      fix: '',
    };
  }
  return {
    id: 'git',
    group: 'runtime',
    label: 'Git version control',
    status: 'fail',
    detail: 'chưa cài đặt git',
    fix: 'Cài đặt Git: xcode-select --install hoặc brew install git',
  };
}

export function checkJq() {
  const bin = commandExists('jq');
  if (bin) {
    const res = execCmd('jq', ['--version']);
    return {
      id: 'jq',
      group: 'runtime',
      label: 'jq JSON processor',
      status: 'ok',
      detail: res.ok ? res.output : `jq (${bin})`,
      fix: '',
    };
  }
  return {
    id: 'jq',
    group: 'runtime',
    label: 'jq JSON processor',
    status: 'warn',
    detail: 'chưa cài đặt jq',
    fix: 'Cài đặt jq: brew install jq',
  };
}

export function checkFfmpeg() {
  const bin = commandExists('ffmpeg');
  if (bin) {
    const res = execCmd('ffmpeg', ['-version']);
    const firstLine = res.ok ? res.output.split('\n')[0] : 'ffmpeg';
    return {
      id: 'ffmpeg',
      group: 'media',
      label: 'FFmpeg media encoder',
      status: 'ok',
      detail: firstLine,
      fix: '',
    };
  }
  return {
    id: 'ffmpeg',
    group: 'media',
    label: 'FFmpeg media encoder',
    status: 'fail',
    detail: 'chưa cài đặt ffmpeg trong PATH',
    fix: 'Cài đặt FFmpeg: brew install ffmpeg',
  };
}

export function checkFfprobe() {
  const bin = commandExists('ffprobe');
  if (bin) {
    const res = execCmd('ffprobe', ['-version']);
    const firstLine = res.ok ? res.output.split('\n')[0] : 'ffprobe';
    return {
      id: 'ffprobe',
      group: 'media',
      label: 'FFprobe media analyzer',
      status: 'ok',
      detail: firstLine,
      fix: '',
    };
  }
  return {
    id: 'ffprobe',
    group: 'media',
    label: 'FFprobe media analyzer',
    status: 'fail',
    detail: 'chưa cài đặt ffprobe trong PATH',
    fix: 'Cài đặt FFmpeg (bao gồm ffprobe): brew install ffmpeg',
  };
}

export function checkLoudnorm() {
  const res = execCmd('ffmpeg', ['-hide_banner', '-filters']);
  if (res.ok && res.output.includes('loudnorm')) {
    return {
      id: 'loudnorm',
      group: 'media',
      label: 'FFmpeg loudnorm filter',
      status: 'ok',
      detail: 'hỗ trợ chuẩn EBU R128 loudness normalization',
      fix: '',
    };
  }
  return {
    id: 'loudnorm',
    group: 'media',
    label: 'FFmpeg loudnorm filter',
    status: 'warn',
    detail: 'không tìm thấy filter loudnorm trong ffmpeg',
    fix: 'Cài bản ffmpeg đầy đủ có hỗ trợ filter loudnorm: brew install ffmpeg',
  };
}

export function checkChrome() {
  if (process.platform === 'darwin') {
    const macApps = [
      '/Applications/Google Chrome.app',
      '/Applications/Chromium.app',
      '/Applications/Microsoft Edge.app',
      '/Applications/Brave Browser.app',
      path.join(os.homedir(), 'Applications/Google Chrome.app'),
    ];
    for (const app of macApps) {
      if (fs.existsSync(app)) {
        return {
          id: 'chrome',
          group: 'render',
          label: 'Chrome / Chromium browser',
          status: 'ok',
          detail: path.basename(app),
          fix: '',
        };
      }
    }
  }

  const binaries = ['google-chrome', 'google-chrome-stable', 'chromium-browser', 'chromium', 'brave-browser'];
  for (const bin of binaries) {
    const p = commandExists(bin);
    if (p) {
      return {
        id: 'chrome',
        group: 'render',
        label: 'Chrome / Chromium browser',
        status: 'ok',
        detail: `${bin} (${p})`,
        fix: '',
      };
    }
  }

  return {
    id: 'chrome',
    group: 'render',
    label: 'Chrome / Chromium browser',
    status: 'warn',
    detail: 'chưa tìm thấy Chrome hoặc Chromium (cần cho render video Remotion)',
    fix: 'Cài đặt Chrome: brew install --cask google-chrome',
  };
}

export function checkVnFonts() {
  const fcRes = execCmd('fc-list', [':lang=vi'], 3000);
  if (fcRes.ok && fcRes.output.trim().length > 0) {
    const lines = fcRes.output.trim().split('\n').filter(Boolean);
    return {
      id: 'vn_fonts',
      group: 'render',
      label: 'Font tiếng Việt',
      status: 'ok',
      detail: `đã phát hiện ${lines.length} font hỗ trợ tiếng Việt (fc-list)`,
      fix: '',
    };
  }

  const fontDirs = [
    '/System/Library/Fonts',
    '/Library/Fonts',
    path.join(os.homedir(), 'Library/Fonts'),
    '/usr/share/fonts',
    '/usr/local/share/fonts',
    path.join(os.homedir(), '.local/share/fonts'),
    path.join(os.homedir(), '.fonts'),
  ];

  const targetFonts = ['arial unicode', 'helvetica', 'sfns', 'sf-pro', 'sfpro', 'inter', 'be vietnam', 'roboto'];
  const foundFonts = [];

  for (const dir of fontDirs) {
    if (fs.existsSync(dir)) {
      try {
        const files = fs.readdirSync(dir);
        for (const file of files) {
          const lower = file.toLowerCase();
          for (const target of targetFonts) {
            if (lower.includes(target) && !foundFonts.includes(target)) {
              foundFonts.push(target);
            }
          }
        }
      } catch {
        // bỏ qua lỗi đọc thư mục
      }
    }
  }

  if (foundFonts.length > 0) {
    return {
      id: 'vn_fonts',
      group: 'render',
      label: 'Font tiếng Việt',
      status: 'ok',
      detail: `tìm thấy font hệ thống (${foundFonts.slice(0, 3).join(', ')})`,
      fix: '',
    };
  }

  return {
    id: 'vn_fonts',
    group: 'render',
    label: 'Font tiếng Việt',
    status: 'warn',
    detail: 'chưa phát hiện font tiếng Việt phổ biến (Inter, Be Vietnam Pro, Helvetica)',
    fix: 'Cài font tiếng Việt: brew install --cask font-inter font-be-vietnam-pro',
  };
}

/**
 * Lấy thư mục venv của VieNeu
 */
export function getVieneuVenvDir() {
  const agentvidHome = process.env.AGENTVID_HOME || path.join(os.homedir(), '.agentvid');
  return path.join(agentvidHome, 'vieneu-env');
}

/**
 * Lấy đường dẫn python trong venv của VieNeu
 */
export function getVieneuPythonPath() {
  const venvDir = getVieneuVenvDir();
  const isWin = process.platform === 'win32';
  return isWin ? path.join(venvDir, 'Scripts', 'python.exe') : path.join(venvDir, 'bin', 'python');
}

/**
 * Hàm thuần lựa chọn engine TTS tiếng Việt theo thứ tự ưu tiên
 */
export function pickTtsEngine(candidates = {}) {
  const vieneu = candidates.vieneu ?? candidates.hasVieneu;
  const edgeTts = candidates.edgeTts ?? candidates.hasEdge ?? candidates.hasEdgeTts;
  const gtts = candidates.gtts ?? candidates.hasGtts;
  const sayLinh = candidates.sayLinh ?? candidates.hasSayLinh;

  const isVieneuOk = typeof vieneu === 'object' ? Boolean(vieneu?.ok) : Boolean(vieneu);
  const isEdgeOk = typeof edgeTts === 'object' ? Boolean(edgeTts?.ok) : Boolean(edgeTts);
  const isGttsOk = typeof gtts === 'object' ? Boolean(gtts?.ok) : Boolean(gtts);
  const isSayOk = typeof sayLinh === 'object' ? Boolean(sayLinh?.ok) : Boolean(sayLinh);

  if (isVieneuOk) {
    const detailInfo = (typeof vieneu === 'object' && vieneu?.detail)
      ? vieneu.detail
      : 'VieNeu (offline, venv)';
    return {
      status: 'ok',
      engine: 'vieneu',
      label: 'VieNeu TTS',
      detail: detailInfo,
      fix: '',
    };
  }

  if (isEdgeOk) {
    const detailInfo = (typeof edgeTts === 'object' && edgeTts?.detail)
      ? edgeTts.detail
      : (typeof edgeTts === 'object' && edgeTts?.version)
        ? `edge-tts v${edgeTts.version} (cloud)`
        : 'edge-tts (cloud)';
    return {
      status: 'ok',
      engine: 'edge-tts',
      label: 'edge-tts',
      detail: detailInfo,
      fix: 'Cài đặt VieNeu để đọc offline: python3 scripts/setup-vieneu.py (~1,1 GB, 2–5 phút)',
    };
  }

  if (isGttsOk) {
    const detailInfo = (typeof gtts === 'object' && gtts?.detail)
      ? gtts.detail
      : (typeof gtts === 'object' && gtts?.version)
        ? `gtts-cli v${gtts.version} (cloud)`
        : 'gtts-cli (cloud)';
    return {
      status: 'warn',
      engine: 'gtts-cli',
      label: 'gtts-cli',
      detail: detailInfo,
      fix: 'Cài đặt VieNeu (python3 scripts/setup-vieneu.py) hoặc edge-tts (pip install edge-tts)',
    };
  }

  if (isSayOk) {
    return {
      status: 'warn',
      engine: 'say',
      label: 'macOS say',
      detail: 'macOS say (giọng Linh / vi_VN, offline giọng máy)',
      fix: 'Cài đặt VieNeu (python3 scripts/setup-vieneu.py) hoặc edge-tts (pip install edge-tts)',
    };
  }

  return {
    status: 'fail',
    engine: null,
    label: 'chưa có',
    detail: 'chưa phát hiện engine TTS tiếng Việt nào',
    fix: 'Cài đặt VieNeu (python3 scripts/setup-vieneu.py) hoặc edge-tts (pip install edge-tts)',
  };
}

/**
 * Lấy phiên bản VieNeu đã cài đặt trong venv qua importlib.metadata
 */
export function getInstalledVieneuVersion(pythonPath = getVieneuPythonPath()) {
  if (!fs.existsSync(pythonPath)) return null;
  const res = execCmd(pythonPath, ['-c', 'import importlib.metadata as m; print(m.version("vieneu"))'], 15000);
  if (res.ok && res.output) {
    const trimmed = res.output.trim();
    if (/^\d+\.\d+(?:\.\d+)?/.test(trimmed)) {
      return trimmed;
    }
  }
  return null;
}

/**
 * So sánh 2 chuỗi phiên bản semver (trả về 1 nếu a > b, -1 nếu a < b, 0 nếu bằng nhau)
 */
export function compareVersions(a, b) {
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;

  const cleanA = String(a).replace(/^v/i, '').trim();
  const cleanB = String(b).replace(/^v/i, '').trim();

  const partsA = cleanA.split('.').map(p => parseInt(p, 10) || 0);
  const partsB = cleanB.split('.').map(p => parseInt(p, 10) || 0);
  const maxLen = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < maxLen; i++) {
    const numA = partsA[i] ?? 0;
    const numB = partsB[i] ?? 0;
    if (numA > numB) return 1;
    if (numA < numB) return -1;
  }
  return 0;
}

/**
 * Lựa chọn chiến lược cài đặt/cập nhật gói theo công cụ có sẵn
 */
export function pickUpdateStrategy({ hasPip, hasUv, hasEnsurepip } = {}) {
  if (hasPip) {
    return 'pip';
  }
  if (hasEnsurepip) {
    return 'ensurepip';
  }
  if (hasUv) {
    return 'uv';
  }
  return 'none';
}

/**
 * Kiểm tra cache mô hình HuggingFace của VieNeu trên máy
 */
export function checkModelsCached() {
  const hfHubDir = path.join(os.homedir(), '.cache', 'huggingface', 'hub');
  if (!fs.existsSync(hfHubDir)) return false;
  try {
    const entries = fs.readdirSync(hfHubDir);
    return entries.some(entry => /vieneu/i.test(entry));
  } catch {
    return false;
  }
}

/**
 * Dựng cấu trúc trạng thái TTS chuẩn schema studio.tts/1
 */
export function buildTtsStatus(options = {}) {
  const venvPath = options.venvPath || getVieneuVenvDir();
  const pythonPath = options.pythonPath || getVieneuPythonPath();
  return {
    schema: 'studio.tts/1',
    engine: 'vieneu',
    vieneu: {
      installed: Boolean(options.installed),
      version: options.version || null,
      venvPath,
      pythonPath,
      hasPip: Boolean(options.hasPip),
      hasUv: Boolean(options.hasUv),
    },
    modelsCached: Boolean(options.modelsCached),
  };
}

/**
 * Thu thập trạng thái TTS từ hệ thống hiện tại (không gọi mạng)
 */
export function getTtsStatus() {
  const venvPath = getVieneuVenvDir();
  const pythonPath = getVieneuPythonPath();
  const version = getInstalledVieneuVersion(pythonPath);
  const installed = Boolean(version);

  let hasPip = false;
  if (fs.existsSync(pythonPath)) {
    const pipBin = process.platform === 'win32'
      ? path.join(venvPath, 'Scripts', 'pip.exe')
      : path.join(venvPath, 'bin', 'pip');
    if (fs.existsSync(pipBin)) {
      hasPip = true;
    } else {
      const pipRes = execCmd(pythonPath, ['-m', 'pip', '--version'], 2000);
      hasPip = pipRes.ok;
    }
  }

  const hasUv = Boolean(commandExists('uv'));
  const modelsCached = checkModelsCached();

  return buildTtsStatus({
    installed,
    version,
    venvPath,
    pythonPath,
    hasPip,
    hasUv,
    modelsCached,
  });
}

/**
 * Cập nhật hoặc kiểm tra phiên bản mới của VieNeu
 */
export async function runTtsUpdate({ check = false, offline = false, smoke = false, json = false } = {}) {
  const currentStatus = getTtsStatus();
  const installed = currentStatus.vieneu.version;

  if (check) {
    if (offline) {
      const res = {
        schema: 'studio.tts-update/1',
        installed: installed || null,
        latest: null,
        updateAvailable: null,
      };
      if (json) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`[VieNeu] Chế độ offline: bỏ qua kiểm tra mạng.`);
        console.log(`Phiên bản đang cài đặt: ${installed ? `v${installed}` : 'chưa cài'}`);
      }
      return res;
    }

    let latest = null;
    try {
      const resp = await fetch('https://pypi.org/pypi/vieneu/json', { signal: AbortSignal.timeout(10000) });
      if (resp.ok) {
        const data = await resp.json();
        latest = data?.info?.version || null;
      }
    } catch (err) {
      if (!json) {
        console.error(`Không thể kết nối PyPI: ${err.message}`);
      }
    }

    const updateAvailable = (installed && latest) ? compareVersions(latest, installed) > 0 : null;
    const res = {
      schema: 'studio.tts-update/1',
      installed: installed || null,
      latest: latest || null,
      updateAvailable,
    };
    if (json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      if (updateAvailable) {
        console.log(`Có bản cập nhật mới: v${installed} → v${latest}. Chạy 'studio tts update' để nâng cấp.`);
      } else if (installed && latest) {
        console.log(`VieNeu đã là bản mới nhất (v${installed}).`);
      } else if (!installed) {
        console.log(`VieNeu chưa được cài đặt trong venv. Phiên bản trên PyPI: v${latest}.`);
      } else {
        console.log(`Không xác định được phiên bản mới nhất.`);
      }
    }
    return res;
  }

  // Cập nhật thật
  const py = getVieneuPythonPath();
  const venvDir = getVieneuVenvDir();
  if (!fs.existsSync(py)) {
    const errMsg = 'Không tìm thấy môi trường venv của VieNeu. Vui lòng cài đặt trước: python3 scripts/setup-vieneu.py';
    if (json) {
      console.log(JSON.stringify({ schema: 'studio.tts-update/1', success: false, error: errMsg }, null, 2));
    } else {
      console.error(`Lỗi: ${errMsg}`);
    }
    process.exit(1);
  }

  let hasPip = currentStatus.vieneu.hasPip;
  if (!hasPip) {
    console.log('Venv chưa có pip, đang thử cài đặt pip qua ensurepip...');
    const epRes = execCmd(py, ['-m', 'ensurepip', '--upgrade'], 60000);
    const pipCheck = execCmd(py, ['-m', 'pip', '--version'], 5000);
    if (!pipCheck.ok) {
      const msg = `Môi trường venv không có pip và ensurepip thất bại: ${epRes.error || epRes.output || 'Không thể cài pip'}.\nGợi ý: Cài đặt uv qua 'brew install uv' hoặc dựng lại venv bằng 'python3 scripts/setup-vieneu.py'.`;
      if (json) {
        console.log(JSON.stringify({ schema: 'studio.tts-update/1', success: false, error: msg }, null, 2));
      } else {
        console.error(`Lỗi: ${msg}`);
      }
      process.exit(1);
    }
  }

  console.log('Đang nâng cấp vieneu và onnxruntime<1.23 qua pip...');
  const installRes = execCmd(py, ['-m', 'pip', 'install', '--upgrade', 'vieneu', 'onnxruntime<1.23'], 300000);
  if (!installRes.ok) {
    const msg = `Cập nhật gói thất bại: ${installRes.error || installRes.output || 'Lỗi mạng hoặc lỗi pip'}`;
    if (json) {
      console.log(JSON.stringify({ schema: 'studio.tts-update/1', success: false, error: msg }, null, 2));
    } else {
      console.error(`Lỗi: ${msg}`);
    }
    process.exit(1);
  }

  const newVersion = getInstalledVieneuVersion(py);

  let smokePassed = null;
  if (smoke) {
    console.log('Đang chạy smoke test tổng hợp câu đọc mẫu...');
    const tmpWav = path.join(os.tmpdir(), `studio-smoke-${Date.now()}.wav`);
    const smokePy = `
import sys
from vieneu import Vieneu
try:
    tts = Vieneu()
    audio = tts.infer("Xin chào, đây là kiểm tra giọng đọc của studio.")
    tts.save(audio, "${tmpWav}")
except Exception as e:
    sys.exit(1)
`;
    const smokeRes = execCmd(py, ['-c', smokePy], 180000);
    let ok = false;
    if (smokeRes.ok && fs.existsSync(tmpWav)) {
      const stats = fs.statSync(tmpWav);
      if (stats.size > 20480) {
        ok = true;
      }
      try { fs.unlinkSync(tmpWav); } catch {}
    }
    if (!ok) {
      if (fs.existsSync(tmpWav)) {
        try { fs.unlinkSync(tmpWav); } catch {}
      }
      const msg = `Smoke test thất bại: File âm thanh sinh ra không đạt dung lượng tối thiểu 20 KB. Log: ${smokeRes.error || smokeRes.output || 'Lỗi tổng hợp âm thanh'}`;
      if (json) {
        console.log(JSON.stringify({ schema: 'studio.tts-update/1', success: false, error: msg }, null, 2));
      } else {
        console.error(`Lỗi: ${msg}`);
      }
      process.exit(1);
    }
    smokePassed = true;
  }

  const res = {
    schema: 'studio.tts-update/1',
    success: true,
    from: installed,
    to: newVersion,
    smokePassed,
  };

  if (json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    if (installed && newVersion && installed !== newVersion) {
      console.log(`Đã cập nhật VieNeu: v${installed} → v${newVersion}`);
    } else {
      console.log(`VieNeu đã là bản mới nhất (${newVersion || installed}).`);
    }
    if (smokePassed) {
      console.log('Smoke test thành công (file WAV > 20 KB).');
    }
  }
  return res;
}

/**
 * Bảng phân loại giọng theo loại video (voice-map.json của ds-tao-video) — nguồn giọng DUY NHẤT cho mọi kit.
 */
export function buildTtsMap(map = {}, mapPath = '') {
  const profiles = Object.entries(map.profiles || {}).map(([name, p]) => {
    const voice = typeof p === 'string' ? p : ((p && p.voice) || '');
    const why = p && typeof p === 'object' ? (p.why || '') : '';
    // "(giữ giọng người nói)" = loại video không dùng TTS (talking-head: footage có tiếng thật)
    return { profile: name, voice, why, tts: Boolean(voice) && !voice.startsWith('(') };
  });
  return { schema: 'studio.tts-map/1', path: mapPath, default: map.default || '', count: profiles.length, profiles };
}

/** Đường dẫn voice-map.json (env STUDIO_VOICE_MAP thắng), dùng chung với các kit. */
export function voiceMapPath() {
  return process.env.STUDIO_VOICE_MAP
    || path.join(os.homedir(), '.claude', 'skills', 'ds-tao-video', 'scripts', 'voice-map.json');
}

/** `studio tts map`: loại video -> giọng đọc (đọc voice-map.json). */
export function runTtsMap({ json = false } = {}) {
  const file = voiceMapPath();
  let map = null;
  let error = '';
  try {
    map = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    error = fs.existsSync(file)
      ? `Không đọc được ${file}: ${err.message}`
      : `Không thấy ${file}. Đặt STUDIO_VOICE_MAP trỏ tới voice-map.json của ds-tao-video.`;
  }
  if (error) {
    if (json) {
      console.log(JSON.stringify({ schema: 'studio.tts-map/1', ok: false, path: file, error, profiles: [] }, null, 2));
    } else {
      console.log(`Lưu ý: ${error}`);
    }
    process.exit(0);
  }
  const report = buildTtsMap(map, file);
  if (json) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(0);
  }
  console.log(`Phân loại giọng theo loại video (${report.count} loại) — ${file.replace(os.homedir(), '~')}`);
  console.log(`Giọng mặc định khi không có profile: ${report.default || '(không đặt)'}`);
  for (const p of report.profiles) {
    console.log(`  • ${p.profile.padEnd(18)} ${p.tts ? p.voice : `${p.voice || '-'} (không dùng TTS)`}`);
    if (p.why) console.log(`      ${p.why}`);
  }
  process.exit(0);
}

/**
 * Liệt kê danh sách giọng đọc VieNeu có sẵn
 */
export function runTtsVoices({ json = false } = {}) {
  const py = getVieneuPythonPath();
  if (!fs.existsSync(py)) {
    const hint = 'Chưa phát hiện môi trường venv của VieNeu. Vui lòng cài đặt: python3 scripts/setup-vieneu.py';
    if (json) {
      console.log(JSON.stringify({ schema: 'studio.tts-voices/1', ok: false, error: hint, voices: [] }, null, 2));
    } else {
      console.log(`Lưu ý: ${hint}`);
    }
    process.exit(0);
  }

  const script = `
import json, sys
try:
    import vieneu
    if hasattr(vieneu, 'list_preset_voices'):
        voices = vieneu.list_preset_voices()
    elif hasattr(vieneu, 'Vieneu'):
        tts = vieneu.Vieneu()
        voices = tts.list_preset_voices()
    else:
        voices = []
    print(json.dumps(voices, ensure_ascii=False))
except Exception as e:
    sys.exit(1)
`;

  const pyRes = execCmd(py, ['-W', 'ignore', '-c', script], 60000);
  if (!pyRes.ok || !pyRes.output) {
    const hint = 'Không thể lấy danh sách giọng đọc từ VieNeu. Gợi ý: Kiểm tra môi trường VieNeu bằng "studio doctor" hoặc "studio tts status".';
    if (json) {
      console.log(JSON.stringify({ schema: 'studio.tts-voices/1', ok: false, error: hint, voices: [] }, null, 2));
    } else {
      console.log(`Lưu ý: ${hint}`);
    }
    process.exit(0);
  }

  let rawVoices = [];
  try {
    const lines = pyRes.output.trim().split('\n');
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i].trim();
      if (line.startsWith('[') && line.endsWith(']')) {
        rawVoices = JSON.parse(line);
        break;
      }
    }
  } catch {
    rawVoices = [];
  }

  const voices = rawVoices.map(v => {
    if (Array.isArray(v)) {
      return { label: v[0], id: v[1] };
    }
    return { label: String(v), id: String(v) };
  });

  if (json) {
    console.log(JSON.stringify({ schema: 'studio.tts-voices/1', engine: 'vieneu', count: voices.length, voices }, null, 2));
  } else {
    console.log(`Danh sách giọng đọc VieNeu có sẵn (${voices.length} giọng):`);
    for (const v of voices) {
      console.log(`  • ${v.label} [ID: ${v.id}]`);
    }
  }
  process.exit(0);
}

/**
 * Kiểm tra engine giọng đọc tiếng Việt — VieNeu là engine duy nhất (bắt buộc)
 */
export function checkTtsVi() {
  const venvDir = getVieneuVenvDir();
  const py = getVieneuPythonPath();
  const shortVenv = venvDir.replace(os.homedir(), '~');

  if (!fs.existsSync(py)) {
    return {
      id: 'tts_vi',
      group: 'audio',
      label: 'Giọng đọc (VieNeu, bắt buộc)',
      status: 'fail',
      detail: `chưa cài đặt VieNeu tại ${shortVenv}`,
      fix: 'Cài đặt VieNeu: python3 scripts/setup-vieneu.py (~1,1 GB, 2–5 phút)',
    };
  }

  const ver = getInstalledVieneuVersion(py);
  if (ver) {
    return {
      id: 'tts_vi',
      group: 'audio',
      label: 'Giọng đọc (VieNeu, bắt buộc)',
      status: 'ok',
      detail: `vieneu ${ver} · ${shortVenv}`,
      fix: '',
    };
  }

  const pyCheck = execCmd(py, ['-c', 'import vieneu'], 15000);
  return {
    id: 'tts_vi',
    group: 'audio',
    label: 'Giọng đọc (VieNeu, bắt buộc)',
    status: 'fail',
    detail: `import vieneu thất bại: ${pyCheck.error || pyCheck.output || 'lỗi python'}`,
    fix: 'Cài đặt VieNeu: python3 scripts/setup-vieneu.py (~1,1 GB, 2–5 phút)',
  };
}

/**
 * Kiểm tra VieNeu TTS trong venv dùng chung
 */
export function checkTtsVieneu() {
  const venvDir = getVieneuVenvDir();
  const py = getVieneuPythonPath();
  const shortVenv = venvDir.replace(os.homedir(), '~');

  if (!fs.existsSync(py)) {
    return {
      id: 'tts_vieneu',
      group: 'audio',
      label: 'VieNeu TTS (local, offline)',
      status: 'fail',
      detail: `chưa có venv tại ${shortVenv}`,
      fix: 'Cài đặt VieNeu: python3 scripts/setup-vieneu.py (~1,1 GB, 2–5 phút)',
    };
  }

  const ver = getInstalledVieneuVersion(py);
  if (ver) {
    let size = '';
    if (process.platform !== 'win32') {
      const duRes = execCmd('du', ['-sh', venvDir], 3000);
      if (duRes.ok && duRes.output) {
        size = duRes.output.split(/\s+/)[0];
      }
    }
    const sizeStr = size ? `, ${size}` : '';
    return {
      id: 'tts_vieneu',
      group: 'audio',
      label: 'VieNeu TTS (local, offline)',
      status: 'ok',
      detail: `${shortVenv} (v${ver}${sizeStr})`,
      fix: '',
    };
  }

  const pyCheck = execCmd(py, ['-c', 'import vieneu'], 15000);
  return {
    id: 'tts_vieneu',
    group: 'audio',
    label: 'VieNeu TTS (local, offline)',
    status: 'fail',
    detail: `import vieneu thất bại: ${pyCheck.error || pyCheck.output || 'lỗi python'}`,
    fix: 'Cài đặt VieNeu: python3 scripts/setup-vieneu.py (~1,1 GB, 2–5 phút)',
  };
}

export function checkWhisper() {
  const bin = commandExists('whisper');
  if (bin) {
    return {
      id: 'whisper',
      group: 'audio',
      label: 'Whisper speech-to-text',
      status: 'ok',
      detail: `đã cài đặt CLI (${bin})`,
      fix: '',
    };
  }

  const pyCheck = execCmd('python3', ['-c', 'import whisper']);
  if (pyCheck.ok) {
    return {
      id: 'whisper',
      group: 'audio',
      label: 'Whisper speech-to-text',
      status: 'ok',
      detail: 'đã cài đặt module python whisper',
      fix: '',
    };
  }

  return {
    id: 'whisper',
    group: 'audio',
    label: 'Whisper speech-to-text',
    status: 'warn',
    detail: 'chưa cài đặt hoặc chưa có trong PATH',
    fix: 'Cài đặt Whisper: pip install openai-whisper hoặc brew install whisper',
  };
}

export function checkRam() {
  let bytes = 0;
  if (process.platform === 'darwin') {
    const res = execCmd('sysctl', ['-n', 'hw.memsize']);
    if (res.ok) {
      bytes = parseInt(res.output.trim(), 10) || 0;
    }
  } else if (process.platform === 'linux') {
    try {
      const meminfo = fs.readFileSync('/proc/meminfo', 'utf8');
      const match = meminfo.match(/MemTotal:\s+(\d+)\s+kB/);
      if (match) {
        bytes = parseInt(match[1], 10) * 1024;
      }
    } catch {
      // fallback
    }
  }
  if (!bytes) {
    bytes = os.totalmem();
  }

  const gb = Math.round((bytes / (1024 ** 3)) * 10) / 10;
  if (gb >= 8) {
    return {
      id: 'ram',
      group: 'storage',
      label: 'Dung lượng RAM',
      status: 'ok',
      detail: `${gb.toFixed(1)} GB (khuyến nghị >= 8 GB)`,
      fix: '',
    };
  }

  return {
    id: 'ram',
    group: 'storage',
    label: 'Dung lượng RAM',
    status: 'warn',
    detail: `${gb.toFixed(1)} GB (thấp hơn khuyến nghị 8 GB)`,
    fix: 'Nâng cấp RAM tối thiểu 8-16 GB để render video Remotion ổn định',
  };
}

export function checkDisk(targetPath) {
  const checkDir = targetPath || os.homedir();
  const res = execCmd('df', ['-k', checkDir]);
  if (res.ok) {
    const lines = res.output.trim().split('\n');
    if (lines.length >= 2) {
      const cols = lines[lines.length - 1].trim().split(/\s+/);
      const availKib = parseInt(cols[3], 10);
      if (!isNaN(availKib)) {
        const availGb = Math.round((availKib / (1024 * 1024)) * 10) / 10;
        if (availGb >= 10) {
          return {
            id: 'disk',
            group: 'storage',
            label: 'Dung lượng đĩa trống',
            status: 'ok',
            detail: `${availGb.toFixed(1)} GB khả dụng`,
            fix: '',
          };
        }
        return {
          id: 'disk',
          group: 'storage',
          label: 'Dung lượng đĩa trống',
          status: 'warn',
          detail: `${availGb.toFixed(1)} GB khả dụng (< 10 GB)`,
          fix: 'Dọn dẹp ổ đĩa để có ít nhất 10 GB trống cho cache video',
        };
      }
    }
  }

  return {
    id: 'disk',
    group: 'storage',
    label: 'Dung lượng đĩa trống',
    status: 'warn',
    detail: 'không thể đo dung lượng đĩa trống',
    fix: 'Kiểm tra dung lượng ổ đĩa khả dụng bằng lệnh: df -h',
  };
}

export function checkStudioHome(studioHome) {
  const sh = studioHome || getStudioHome();
  if (fs.existsSync(sh)) {
    try {
      fs.accessSync(sh, fs.constants.W_OK);
      return {
        id: 'studio_home',
        group: 'storage',
        label: 'Thư mục ~/.studio',
        status: 'ok',
        detail: `${sh} (sẵn sàng, có quyền ghi)`,
        fix: '',
      };
    } catch {
      return {
        id: 'studio_home',
        group: 'storage',
        label: 'Thư mục ~/.studio',
        status: 'warn',
        detail: `${sh} (không có quyền ghi)`,
        fix: `Phân quyền lại thư mục: chmod 700 "${sh}"`,
      };
    }
  }
  return {
    id: 'studio_home',
    group: 'storage',
    label: 'Thư mục ~/.studio',
    status: 'warn',
    detail: `${sh} (chưa khởi tạo)`,
    fix: 'Khởi tạo môi trường bằng lệnh: studio setup',
  };
}

export function checkKeys(studioHome) {
  const sh = studioHome || getStudioHome();
  const keysDir = path.join(sh, 'keys');
  if (fs.existsSync(keysDir)) {
    try {
      const files = fs.readdirSync(keysDir).filter(f => !f.startsWith('.'));
      if (files.length > 0) {
        return {
          id: 'keys',
          group: 'storage',
          label: 'Kho lưu trữ key (~/.studio/keys)',
          status: 'ok',
          detail: `${files.length} key đã được cấu hình`,
          fix: '',
        };
      }
      return {
        id: 'keys',
        group: 'storage',
        label: 'Kho lưu trữ key (~/.studio/keys)',
        status: 'warn',
        detail: 'chưa cấu hình API key nào',
        fix: 'Đặt key bằng lệnh: studio keys set <NAME>',
      };
    } catch {
      // access error
    }
  }
  return {
    id: 'keys',
    group: 'storage',
    label: 'Kho lưu trữ key (~/.studio/keys)',
    status: 'warn',
    detail: 'thư mục key chưa được khởi tạo',
    fix: 'Khởi tạo bằng: studio setup và đặt key: studio keys set <NAME>',
  };
}

export function checkWorkspaceKits(workspaceRoot) {
  const root = workspaceRoot || process.cwd();
  const checks = [
    path.join(root, 'agentvid-kits-2026-10'),
    path.join(root, 'sokinl-brand'),
    path.join(os.homedir(), '.claude/skills/agentvid-motion-tech-brief-9x16'),
    path.join(os.homedir(), '.claude/skills/sokinl-video'),
  ];

  for (const p of checks) {
    if (fs.existsSync(p)) {
      return {
        id: 'workspace_kits',
        group: 'workspace',
        label: 'Kits video workspace',
        status: 'ok',
        detail: `đã tìm thấy kits video (${path.basename(p)})`,
        fix: '',
      };
    }
  }

  return {
    id: 'workspace_kits',
    group: 'workspace',
    label: 'Kits video workspace',
    status: 'warn',
    detail: 'chưa phát hiện thư mục kits video trong workspace',
    fix: 'Sao chép hoặc clone các kit video vào workspace theo COORDINATION.md',
  };
}

export function checkRenderLock(workspaceRoot) {
  const root = workspaceRoot || process.cwd();
  const lockPaths = [
    path.join(root, 'agentvid-kits-2026-10/.claims/render'),
    path.join(root, '.claims/render'),
  ];

  for (const lp of lockPaths) {
    if (fs.existsSync(lp)) {
      return {
        id: 'render_lock',
        group: 'render',
        label: 'Render lock (.claims/render)',
        status: 'warn',
        detail: `tiến trình render đang bị khoá (${path.relative(root, lp)})`,
        fix: `Kiểm tra render đang chạy hoặc xoá lock nếu bị treo: rmdir "${lp}"`,
      };
    }
  }

  return {
    id: 'render_lock',
    group: 'render',
    label: 'Render lock (.claims/render)',
    status: 'ok',
    detail: 'trống (sẵn sàng render)',
    fix: '',
  };
}

export async function checkNetwork(enabled = false) {
  if (!enabled) {
    return {
      id: 'network',
      group: 'workspace',
      label: 'Kết nối mạng',
      status: 'skip',
      detail: 'bỏ qua (chạy với --network để kiểm tra)',
      fix: '',
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('https://1.1.1.1', {
      method: 'HEAD',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok || res.status < 500) {
      return {
        id: 'network',
        group: 'workspace',
        label: 'Kết nối mạng',
        status: 'ok',
        detail: 'kết nối internet bình thường',
        fix: '',
      };
    }
  } catch (err) {
    return {
      id: 'network',
      group: 'workspace',
      label: 'Kết nối mạng',
      status: 'warn',
      detail: `lỗi kết nối: ${err.message}`,
      fix: 'Kiểm tra lại kết nối mạng internet hoặc cấu hình proxy',
    };
  }

  return {
    id: 'network',
    group: 'workspace',
    label: 'Kết nối mạng',
    status: 'warn',
    detail: 'không nhận được phản hồi mạng',
    fix: 'Kiểm tra lại kết nối mạng internet',
  };
}

/**
 * Chạy danh sách 19 kiểm tra
 */
export async function runChecks(options = {}) {
  const studioHome = getStudioHome(options.studioHome);
  const checks = [
    checkNode(),
    checkPython(),
    checkGit(),
    checkJq(),
    checkFfmpeg(),
    checkFfprobe(),
    checkLoudnorm(),
    checkChrome(),
    checkVnFonts(),
    checkTtsVi(),
    checkTtsVieneu(),
    checkWhisper(),
    checkRam(),
    checkDisk(options.diskPath),
    checkStudioHome(studioHome),
    checkKeys(studioHome),
    checkWorkspaceKits(options.workspaceRoot),
    checkRenderLock(options.workspaceRoot),
    await checkNetwork(options.network),
  ];
  return checks;
}

/**
 * Định dạng bảng kết quả Doctor cho người đọc
 */
export function renderDoctorTable(checks, options = {}) {
  const groups = [
    { id: 'runtime', title: 'RUNTIME' },
    { id: 'media', title: 'MEDIA' },
    { id: 'render', title: 'RENDER' },
    { id: 'audio', title: 'AUDIO' },
    { id: 'storage', title: 'STORAGE' },
    { id: 'workspace', title: 'WORKSPACE' },
  ];

  const statusIcons = {
    ok: '✓',
    warn: '!',
    fail: '✗',
    skip: '–',
  };

  const lines = [];
  lines.push('================================================================');
  lines.push('                     STUDIO DOCTOR REPORT                      ');
  lines.push('================================================================');

  for (const g of groups) {
    const groupChecks = checks.filter(c => c.group === g.id);
    if (groupChecks.length === 0) continue;
    lines.push(`\n─── [ ${g.title} ] ──────────────────────────────────────────`);
    for (const c of groupChecks) {
      const icon = statusIcons[c.status] || '?';
      const labelPadded = c.label.padEnd(28, ' ');
      lines.push(`  ${icon}  ${labelPadded}  ${c.detail}`);
    }
  }

  const summary = computeSummary(checks);
  lines.push('\n────────────────────────────────────────────────────────────────');
  lines.push(`Tổng quan: ${summary.ok} ok, ${summary.warn} warn, ${summary.fail} fail, ${summary.skip} skip (tổng cộng ${summary.total} mục)`);

  const missing = checks.filter(c => c.status === 'fail' || c.status === 'warn');
  if (missing.length > 0) {
    lines.push(`\nCòn thiếu ${missing.length} mục cần lưu ý:`);
    for (const c of missing) {
      if (c.fix) {
        lines.push(`  • [${c.id}] ${c.label}: ${c.fix}`);
      }
    }
  }

  return lines.join('\n');
}

/**
 * Tạo cấu trúc báo cáo bundle
 */
export function buildReportBundle({ checks, summary, feedbackCount = 0, studioVersion = STUDIO_VERSION, platform }) {
  return {
    schema: 'studio.report/1',
    createdAt: new Date().toISOString(),
    studioVersion,
    platform: platform || {
      os: process.platform,
      arch: process.arch,
      node: process.version,
    },
    doctor: {
      summary: summary || computeSummary(checks),
      checks,
    },
    feedbackCount,
  };
}

/**
 * Cắt chuỗi an toàn theo số lượng Unicode Code Points
 */
export function truncateByCodePoints(str, maxCodePoints = 3900) {
  if (!str) return '';
  const codePoints = Array.from(String(str));
  if (codePoints.length <= maxCodePoints) {
    return String(str);
  }
  return codePoints.slice(0, maxCodePoints).join('');
}

/**
 * Định dạng nội dung tin nhắn gửi tới Telegram
 */
export function formatTelegramMessage({ text, studioVersion = STUDIO_VERSION, platform }) {
  const ver = studioVersion || STUDIO_VERSION;
  const osArch = `${platform?.os || process.platform}/${platform?.arch || process.arch}`;
  const header = `🎬 Góp ý studio v${ver}`;
  const footer = `· ${osArch}`;
  const full = `${header}\n\n${text}\n\n${footer}`;
  return truncateByCodePoints(full, 3900);
}

/**
 * Dựng cấu trúc entry phản hồi chuẩn
 */
export function buildFeedbackEntry(text, meta = {}) {
  return {
    id: meta.id || `fb_${crypto.randomUUID()}`,
    ts: meta.ts || new Date().toISOString(),
    text,
    studioVersion: meta.studioVersion || STUDIO_VERSION,
    platform: meta.platform || {
      os: process.platform,
      arch: process.arch,
      node: process.version,
    },
    sent: meta.sent ?? false,
  };
}

/**
 * Ghi nhận góp ý vào file JSONL
 */
export function appendFeedbackEntry(inboxPath, textOrEntry, meta = {}) {
  let entry;
  if (typeof textOrEntry === 'object' && textOrEntry !== null) {
    entry = textOrEntry;
  } else {
    entry = buildFeedbackEntry(textOrEntry, meta);
  }
  const dir = path.dirname(inboxPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  }
  fs.appendFileSync(inboxPath, JSON.stringify(entry) + '\n', { encoding: 'utf8', mode: 0o644 });
  return entry;
}

/**
 * Cập nhật trạng thái sent của một entry trong inbox.jsonl
 */
export function updateFeedbackEntrySent(inboxPath, id, sentStatus = true) {
  if (!fs.existsSync(inboxPath)) return false;
  try {
    const content = fs.readFileSync(inboxPath, 'utf8');
    const lines = content.split('\n');
    let updated = false;
    const newLines = lines.map(line => {
      if (!line.trim()) return line;
      try {
        const item = JSON.parse(line);
        if (item.id === id) {
          item.sent = sentStatus;
          updated = true;
          return JSON.stringify(item);
        }
      } catch {}
      return line;
    });
    if (updated) {
      fs.writeFileSync(inboxPath, newLines.join('\n'), 'utf8');
    }
    return updated;
  } catch {
    return false;
  }
}

/**
 * Đọc tất cả góp ý từ file JSONL, hỗ trợ limit
 */
export function readFeedbackEntries(inboxPath, options = {}) {
  const limit = typeof options === 'number' ? options : (options?.limit ?? 0);
  if (!fs.existsSync(inboxPath)) return [];
  try {
    const content = fs.readFileSync(inboxPath, 'utf8');
    const lines = content.split('\n').filter(l => l.trim().length > 0);
    const entries = [];
    for (const line of lines) {
      try {
        entries.push(JSON.parse(line));
      } catch {
        // bỏ qua dòng lỗi định dạng
      }
    }
    if (limit > 0 && entries.length > limit) {
      return entries.slice(-limit);
    }
    return entries;
  } catch {
    return [];
  }
}

/**
 * Đọc file config.json của studio
 */
export function readConfigFile(studioHome) {
  const home = getStudioHome(studioHome);
  const cfgPath = path.join(home, 'config.json');
  if (!fs.existsSync(cfgPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  } catch {
    return {};
  }
}

/**
 * Ghi file config.json của studio
 */
export function writeConfigFile(studioHome, data) {
  const home = getStudioHome(studioHome);
  ensureStudioDirs(home);
  const cfgPath = path.join(home, 'config.json');
  fs.writeFileSync(cfgPath, JSON.stringify(data, null, 2), 'utf8');
}

/**
 * Lấy giá trị cấu hình theo key (hỗ trợ flat key hoặc dot-notation)
 */
export function getConfigValue(config, key) {
  if (!config || typeof config !== 'object') return undefined;
  if (key in config) return config[key];
  const parts = key.split('.');
  let cur = config;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && p in cur) {
      cur = cur[p];
    } else {
      return undefined;
    }
  }
  return cur;
}

/**
 * Tìm kiếm và xác định cấu hình Telegram từ env var hoặc file cấu hình
 */
export function resolveTelegramConfig(studioHome) {
  const home = getStudioHome(studioHome);
  let token = (process.env.STUDIO_TG_TOKEN || '').trim() || null;
  if (!token) {
    const tokenFile = path.join(home, 'keys', 'telegram.token');
    if (fs.existsSync(tokenFile)) {
      try {
        const val = fs.readFileSync(tokenFile, 'utf8').trim();
        if (val) token = val;
      } catch {}
    }
  }

  let chat = (process.env.STUDIO_TG_CHAT || '').trim() || null;
  if (!chat) {
    const config = readConfigFile(home);
    const val = getConfigValue(config, 'telegram.chat');
    if (val !== undefined && val !== null && String(val).trim()) {
      chat = String(val).trim();
    }
  }

  return {
    token: token || null,
    chat: chat || null,
    isComplete: Boolean(token && chat),
  };
}

/**
 * Gửi tin nhắn qua Telegram Bot API
 */
export async function sendTelegram({
  token,
  chatId,
  text,
  fetchImpl = globalThis.fetch,
  timeoutMs = 8000,
}) {
  if (!token || !chatId) {
    return { ok: false, error: 'Thiếu cấu hình token hoặc chatId' };
  }

  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const body = JSON.stringify({
    chat_id: chatId,
    text,
  });

  let signal;
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    signal = AbortSignal.timeout(timeoutMs);
  }

  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body,
      signal,
    });

    if (!res.ok) {
      return { ok: false, status: res.status, error: `HTTP ${res.status}` };
    }

    const data = await res.json().catch(() => ({}));
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

/**
 * Hàm che giấu giá trị key bí mật
 */
export function maskKey(keyName, secretValue) {
  return '[đã cấu hình]';
}

export function formatKeyListItem(keyName) {
  return `  • ${keyName}: [đã cấu hình]`;
}

/**
 * Nhập key ẩn không hiển thị ra terminal
 */
export async function promptSecret(promptText = 'Nhập giá trị: ') {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    stdout.write(promptText);

    if (stdin.isTTY) {
      stdin.setRawMode(true);
      stdin.resume();
      stdin.setEncoding('utf8');

      let input = '';
      const onData = (char) => {
        if (char === '\n' || char === '\r' || char === '\u0004') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener('data', onData);
          stdout.write('\n');
          resolve(input);
        } else if (char === '\u0003') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener('data', onData);
          stdout.write('\n');
          reject(new Error('Hủy bởi người dùng'));
        } else if (char === '\u007F' || char === '\b') {
          input = input.slice(0, -1);
        } else {
          input += char;
        }
      };
      stdin.on('data', onData);
    } else {
      let input = '';
      stdin.setEncoding('utf8');
      const onData = (chunk) => { input += chunk; };
      const onEnd = () => {
        resolve(input.trim());
      };
      stdin.on('data', onData);
      stdin.once('end', onEnd);
    }
  });
}

/**
 * Gửi payload qua mạng (chỉ khi có --send)
 */
export async function sendPayload(payload, customUrl) {
  let url = customUrl || process.env.STUDIO_REPORT_URL;
  if (!url) {
    const configPath = path.join(getStudioHome(), 'config.json');
    if (fs.existsSync(configPath)) {
      try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        if (config && config.reportUrl) {
          url = config.reportUrl;
        }
      } catch {
        // bỏ qua
      }
    }
  }

  if (!url) {
    console.log('Chưa cấu hình URL nhận báo cáo (hãy đặt biến môi trường STUDIO_REPORT_URL hoặc cấu hình "reportUrl" trong ~/.studio/config.json).');
    return { ok: false, unconfigured: true };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      console.log(`Đã gửi thành công tới: ${url}`);
      return { ok: true, status: res.status };
    } else {
      console.error(`Gửi thất bại (HTTP ${res.status})`);
      return { ok: false, status: res.status };
    }
  } catch (err) {
    console.error(`Lỗi kết nối khi gửi: ${err.message}`);
    return { ok: false, error: err.message };
  }
}

/**
 * Thực thi lệnh studio setup
 */
export async function runSetup(options = {}) {
  const studioHome = getStudioHome(options.studioHome);
  ensureStudioDirs(studioHome);

  const checks = await runChecks({
    network: false,
    studioHome,
    workspaceRoot: options.workspaceRoot,
    diskPath: options.diskPath,
  });

  const groupNames = ['runtime', 'media', 'render', 'audio', 'storage', 'workspace'];
  const groups = {};
  for (const g of groupNames) {
    const groupChecks = checks.filter(c => c.group === g);
    groups[g] = {
      ok: groupChecks.filter(c => c.status === 'ok').length,
      warn: groupChecks.filter(c => c.status === 'warn').length,
      fail: groupChecks.filter(c => c.status === 'fail').length,
      skip: groupChecks.filter(c => c.status === 'skip').length,
      total: groupChecks.length,
    };
  }

  const ready = checks.every(c => c.status !== 'fail');

  const nextSteps = [];
  const needsFix = checks.filter(c => c.status === 'fail' || c.status === 'warn');
  for (const c of needsFix) {
    if (c.fix) {
      nextSteps.push({
        id: c.id,
        label: c.label,
        command: c.fix,
      });
    }
  }

  const keysDir = path.join(studioHome, 'keys');
  const hasKeys = fs.existsSync(keysDir) && fs.readdirSync(keysDir).filter(f => !f.startsWith('.')).length > 0;
  if (!hasKeys) {
    nextSteps.push({
      id: 'keys',
      label: 'Cấu hình API key (Gemini)',
      command: 'studio keys set GEMINI_API_KEY',
    });
  }

  nextSteps.push({
    id: 'doctor',
    label: 'Kiểm tra chi tiết môi trường',
    command: 'studio doctor',
  });

  const setupData = {
    schema: 'studio.setup/1',
    ready,
    groups,
    checks,
    nextSteps,
  };

  const setupFile = path.join(studioHome, 'setup.json');
  fs.writeFileSync(setupFile, JSON.stringify(setupData, null, 2), 'utf8');

  return setupData;
}

// ============================================================================
// CLI ENTRYPOINT VÀ ĐIỀU PHỐI LỆNH
// ============================================================================

export function printHelp() {
  console.log(`
Studio CLI v${STUDIO_VERSION} — Trợ lý kiểm tra môi trường và quản lý Studio

CÁC LỆNH HỖ TRỢ:
  studio doctor [--json] [--brief] [--network]
      Kiểm tra 19 thành phần môi trường (runtime, media, render, audio, storage, workspace).
  
  studio setup [--json]
      Khởi tạo cấu trúc ~/.studio, đánh giá độ sẵn sàng và lưu setup.json.
  
  studio tts <status|update|voices|map> [FLAGS]
      Quản lý engine giọng đọc chuẩn VieNeu TTS (100% offline).
      • status [--json]
          Kiểm tra trạng thái cài đặt, đường dẫn venv, python, pip/uv và model cache.
      • update [--check] [--offline] [--json] [--smoke]
          Cập nhật hoặc kiểm tra phiên bản mới của VieNeu trên PyPI.
      • voices [--json]
          Liệt kê danh sách các giọng đọc VieNeu có sẵn.
      • map [--json]
          Bảng phân loại giọng theo loại video (voice-map.json): loại nào đọc giọng nào, vì sao.
  
  studio keys <set|list|rm> [NAME]
      Quản lý API key ẩn an toàn trong ~/.studio/keys/ (phân quyền 600, không bao giờ in giá trị).
      • set <NAME> : Nhập key ẩn từ bàn phím.
      • list       : Liệt kê các key đã lưu.
      • rm <NAME>  : Xoá key chỉ định.

  studio config <set|get|list> [KEY] [VALUE]
      Đọc/ghi file cấu hình ~/.studio/config.json.
      • set <KEY> <VALUE> : Đặt giá trị cấu hình.
      • get <KEY>         : Lấy giá trị cấu hình.
      • list              : Liệt kê tất cả cấu hình.
  
  studio feedback "<nội dung>" [--no-send] [--json]
      Ghi nhận phản hồi/góp ý vào ~/.studio/feedback/inbox.jsonl và chuyển tiếp về Telegram nếu có cấu hình.
      • --no-send : Chỉ lưu cục bộ, không gửi qua Telegram.
      • --json    : Xuất kết quả dạng JSON ({saved, path, sent, reason}).

  studio feedback --list [--json] [--limit N]
      Xem danh sách các góp ý đã lưu (mặc định 20 mục mới nhất).
  
  studio report [--dry-run] [--send]
      Đóng gói tình trạng hệ thống và feedback thành bundle JSON chuẩn studio.report/1.
  
  studio help / --help / -h
      Hiển thị hướng dẫn sử dụng này.

  studio version / --version / -v
      Hiển thị phiên bản hiện tại.
`);
}

export async function main(rawArgs = process.argv.slice(2)) {
  const cmd = rawArgs[0] || 'help';
  const subArgs = rawArgs.slice(1);

  const flags = {
    json: rawArgs.includes('--json'),
    brief: rawArgs.includes('--brief'),
    network: rawArgs.includes('--network'),
    dryRun: rawArgs.includes('--dry-run'),
    send: rawArgs.includes('--send'),
  };

  const studioHome = getStudioHome();

  switch (cmd) {
    case 'doctor': {
      const checks = await runChecks({ network: flags.network });
      const summary = computeSummary(checks);

      if (flags.json) {
        const payload = {
          schema: 'studio.doctor/1',
          generatedAt: new Date().toISOString(),
          platform: {
            os: process.platform,
            arch: process.arch,
            node: process.version,
          },
          summary,
          checks,
        };
        console.log(JSON.stringify(payload, null, 2));
        process.exit(0);
      }

      const tableText = renderDoctorTable(checks, { brief: flags.brief });
      console.log(tableText);
      if (summary.fail > 0) {
        process.exit(1);
      }
      process.exit(0);
      break;
    }

    case 'setup': {
      const setupData = await runSetup({ studioHome });

      if (flags.json) {
        console.log(JSON.stringify(setupData, null, 2));
        process.exit(0);
      }

      console.log('================================================================');
      console.log('                    STUDIO SETUP SUMMARY                        ');
      console.log('================================================================');
      console.log(`Trạng thái: ${setupData.ready ? 'SẴN SÀNG' : 'CHƯA ĐẠT (có mục fail)'}`);
      console.log(`Thư mục lưu trữ: ${studioHome}`);
      console.log('\nThống kê nhóm:');
      for (const [g, st] of Object.entries(setupData.groups)) {
        console.log(`  • ${g.padEnd(12, ' ')}: ${st.ok}/${st.total} ok (${st.warn} warn, ${st.fail} fail)`);
      }
      console.log('\nCác bước tiếp theo đề xuất:');
      for (let i = 0; i < setupData.nextSteps.length; i++) {
        const step = setupData.nextSteps[i];
        console.log(`  ${i + 1}. [${step.id}] ${step.label} -> ${step.command}`);
      }
      console.log('================================================================');
      process.exit(0);
      break;
    }

    case 'tts': {
      const sub = (!subArgs[0] || subArgs[0].startsWith('--')) ? 'status' : subArgs[0];
      const isCheck = rawArgs.includes('--check');
      const isOffline = rawArgs.includes('--offline');
      const isSmoke = rawArgs.includes('--smoke');
      const isJson = flags.json || rawArgs.includes('--json');

      if (sub === 'status') {
        const status = getTtsStatus();
        if (isJson) {
          console.log(JSON.stringify(status, null, 2));
          process.exit(0);
        }
        console.log('================================================================');
        console.log('                    STUDIO TTS TRẠNG THÁI                       ');
        console.log('================================================================');
        console.log(`Engine: ${status.engine} (100% bắt buộc, offline)`);
        console.log(`Cài đặt: ${status.vieneu.installed ? `Đã cài (v${status.vieneu.version})` : 'Chưa cài'}`);
        console.log(`Đường dẫn venv: ${status.vieneu.venvPath}`);
        console.log(`Python: ${status.vieneu.pythonPath}`);
        console.log(`Công cụ quản trị gói: pip=${status.vieneu.hasPip ? 'có' : 'không'}, uv=${status.vieneu.hasUv ? 'có' : 'không'}`);
        console.log(`Mô hình đã cache: ${status.modelsCached ? 'Có' : 'Chưa'}`);
        console.log('================================================================');
        process.exit(0);
      } else if (sub === 'update') {
        await runTtsUpdate({ check: isCheck, offline: isOffline, smoke: isSmoke, json: isJson });
        process.exit(0);
      } else if (sub === 'voices') {
        runTtsVoices({ json: isJson });
      } else if (sub === 'map') {
        runTtsMap({ json: isJson });
      } else {
        console.error(`Lỗi: Hành động tts không hợp lệ: "${sub}". Hỗ trợ: status, update, voices, map`);
        process.exit(1);
      }
      break;
    }

    case 'keys': {
      ensureStudioDirs(studioHome);
      const action = subArgs[0] || 'list';
      const keyName = subArgs[1];
      const keysDir = path.join(studioHome, 'keys');

      if (action === 'set') {
        if (!keyName) {
          console.error('Lỗi: Vui lòng chỉ định tên key. Ví dụ: studio keys set GEMINI_API_KEY');
          process.exit(1);
        }
        if (!/^[A-Za-z0-9_.-]+$/.test(keyName)) {
          console.error('Lỗi: Tên key chỉ được chứa chữ cái, chữ số, gạch dưới (_), gạch nối (-) và dấu chấm (.)');
          process.exit(1);
        }
        try {
          const secret = await promptSecret(`Nhập giá trị cho key "${keyName}": `);
          if (!secret || !secret.trim()) {
            console.error('Lỗi: Giá trị key không được để trống.');
            process.exit(1);
          }
          const targetFile = path.join(keysDir, keyName);
          fs.writeFileSync(targetFile, secret.trim(), { encoding: 'utf8', mode: 0o600 });
          fs.chmodSync(targetFile, 0o600);
          console.log(`Đã lưu key "${keyName}" vào ~/.studio/keys/${keyName} (mode 600).`);
        } catch (err) {
          console.error(`Thao tác thất bại: ${err.message}`);
          process.exit(1);
        }
      } else if (action === 'list') {
        if (!fs.existsSync(keysDir)) {
          console.log('Chưa có key nào được lưu trong ~/.studio/keys/');
          process.exit(0);
        }
        const files = fs.readdirSync(keysDir).filter(f => !f.startsWith('.'));
        if (files.length === 0) {
          console.log('Chưa có key nào được lưu trong ~/.studio/keys/');
          process.exit(0);
        }
        console.log('Danh sách key đã cấu hình:');
        for (const file of files) {
          console.log(formatKeyListItem(file));
        }
      } else if (action === 'rm') {
        if (!keyName) {
          console.error('Lỗi: Vui lòng chỉ định tên key cần xoá. Ví dụ: studio keys rm GEMINI_API_KEY');
          process.exit(1);
        }
        const targetFile = path.join(keysDir, keyName);
        if (fs.existsSync(targetFile)) {
          fs.unlinkSync(targetFile);
          console.log(`Đã xoá key "${keyName}".`);
        } else {
          console.log(`Không tìm thấy key "${keyName}".`);
        }
      } else {
        console.error(`Lỗi: Hành động không hợp lệ: "${action}". Hỗ trợ: set, list, rm`);
        process.exit(1);
      }
      process.exit(0);
      break;
    }

    case 'config': {
      ensureStudioDirs(studioHome);
      const action = subArgs[0] || 'list';
      const key = subArgs[1];
      const valArgs = subArgs.slice(2);
      const isJson = subArgs.includes('--json') || rawArgs.includes('--json');

      if (action === 'set') {
        if (!key || valArgs.length === 0) {
          console.error('Lỗi: Vui lòng chỉ định khóa và giá trị. Ví dụ: studio config set telegram.chat 123456789');
          process.exit(1);
        }
        const value = valArgs.join(' ').trim();
        const cfg = readConfigFile(studioHome);
        cfg[key] = value;
        writeConfigFile(studioHome, cfg);
        if (isJson) {
          console.log(JSON.stringify({ saved: true, key, value }, null, 2));
        } else {
          console.log(`Đã lưu cấu hình "${key}" = "${value}".`);
        }
        process.exit(0);
      } else if (action === 'get') {
        if (!key) {
          console.error('Lỗi: Vui lòng chỉ định khóa cần đọc. Ví dụ: studio config get telegram.chat');
          process.exit(1);
        }
        const cfg = readConfigFile(studioHome);
        const val = getConfigValue(cfg, key);
        if (isJson) {
          console.log(JSON.stringify({ key, value: val ?? null }, null, 2));
        } else {
          if (val === undefined || val === null) {
            console.log('(chưa cấu hình)');
          } else {
            console.log(typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val));
          }
        }
        process.exit(0);
      } else if (action === 'list') {
        const cfg = readConfigFile(studioHome);
        if (isJson) {
          console.log(JSON.stringify(cfg, null, 2));
        } else {
          const keys = Object.keys(cfg);
          if (keys.length === 0) {
            console.log('Chưa có cấu hình nào trong config.json.');
          } else {
            console.log('Cấu hình hiện tại:');
            for (const k of keys) {
              console.log(`  • ${k}: ${JSON.stringify(cfg[k])}`);
            }
          }
        }
        process.exit(0);
      } else {
        console.error(`Lỗi: Hành động không hợp lệ: "${action}". Hỗ trợ: set, get, list`);
        process.exit(1);
      }
      break;
    }

    case 'feedback': {
      ensureStudioDirs(studioHome);
      const isList = subArgs.includes('--list') || rawArgs.includes('--list');
      const isNoSend = subArgs.includes('--no-send') || rawArgs.includes('--no-send');
      const isJson = subArgs.includes('--json') || rawArgs.includes('--json');
      const inboxPath = path.join(studioHome, 'feedback', 'inbox.jsonl');

      if (isList) {
        let limit = 20;
        const limitArgIdx = subArgs.findIndex(a => a === '--limit');
        if (limitArgIdx !== -1 && subArgs[limitArgIdx + 1]) {
          const parsed = parseInt(subArgs[limitArgIdx + 1], 10);
          if (!isNaN(parsed) && parsed > 0) limit = parsed;
        } else {
          const limitEqualArg = subArgs.find(a => a.startsWith('--limit='));
          if (limitEqualArg) {
            const parsed = parseInt(limitEqualArg.split('=')[1], 10);
            if (!isNaN(parsed) && parsed > 0) limit = parsed;
          }
        }

        const entries = readFeedbackEntries(inboxPath, { limit });
        if (isJson) {
          console.log(JSON.stringify(entries, null, 2));
          process.exit(0);
        }
        if (entries.length === 0) {
          console.log('Chưa có góp ý nào trong inbox.');
          process.exit(0);
        }
        for (const item of entries) {
          console.log(`${item.ts} · ${item.text}`);
        }
        process.exit(0);
      }

      // Nhận nội dung góp ý
      const textArgs = subArgs.filter((a, idx) => {
        if (a.startsWith('--')) return false;
        if (idx > 0 && subArgs[idx - 1] === '--limit') return false;
        return true;
      });
      const text = textArgs.join(' ').trim();
      if (!text) {
        console.error('Lỗi: Vui lòng nhập nội dung góp ý. Ví dụ: studio feedback "Cần thêm hỗ trợ font Roboto"');
        process.exit(1);
      }

      const entry = appendFeedbackEntry(inboxPath, text, {
        studioVersion: STUDIO_VERSION,
        sent: false,
      });

      if (isNoSend) {
        if (isJson) {
          console.log(JSON.stringify({ saved: true, path: inboxPath, sent: false, reason: 'no-send' }, null, 2));
        } else {
          console.log(`Đã ghi nhận góp ý vào: ${inboxPath} (không gửi qua mạng)`);
        }
        process.exit(0);
      }

      const tgConfig = resolveTelegramConfig(studioHome);
      if (!tgConfig.isComplete) {
        if (isJson) {
          console.log(JSON.stringify({ saved: true, path: inboxPath, sent: false, reason: 'unconfigured' }, null, 2));
        } else {
          console.log(`Đã ghi nhận góp ý vào: ${inboxPath}`);
          console.log('Chưa cấu hình Telegram. Để tự động chuyển tiếp góp ý, vui lòng thiết lập:');
          if (!tgConfig.token) {
            console.log('  studio keys set telegram.token');
          }
          if (!tgConfig.chat) {
            console.log('  studio config set telegram.chat <id>');
          }
        }
        process.exit(0);
      }

      // Đã đủ cấu hình -> gửi Telegram
      const msg = formatTelegramMessage({
        text,
        studioVersion: STUDIO_VERSION,
        platform: { os: process.platform, arch: process.arch },
      });

      try {
        const sendRes = await sendTelegram({
          token: tgConfig.token,
          chatId: tgConfig.chat,
          text: msg,
        });

        if (sendRes.ok) {
          updateFeedbackEntrySent(inboxPath, entry.id, true);
          if (isJson) {
            console.log(JSON.stringify({ saved: true, path: inboxPath, sent: true }, null, 2));
          } else {
            console.log(`Đã ghi nhận góp ý vào: ${inboxPath}`);
            console.log('Đã gửi góp ý tới Telegram thành công.');
          }
        } else {
          const reason = sendRes.error || `HTTP ${sendRes.status}`;
          if (isJson) {
            console.log(JSON.stringify({ saved: true, path: inboxPath, sent: false, reason }, null, 2));
          } else {
            console.log(`Đã ghi nhận góp ý vào: ${inboxPath}`);
            console.warn(`Lưu ý: Không thể gửi tới Telegram (${reason}). Góp ý vẫn được lưu cục bộ.`);
          }
        }
      } catch (err) {
        if (isJson) {
          console.log(JSON.stringify({ saved: true, path: inboxPath, sent: false, reason: err.message }, null, 2));
        } else {
          console.log(`Đã ghi nhận góp ý vào: ${inboxPath}`);
          console.warn(`Lỗi kết nối khi gửi Telegram: ${err.message}. Góp ý vẫn được lưu cục bộ.`);
        }
      }
      process.exit(0);
      break;
    }

    case 'report': {
      const checks = await runChecks({ network: flags.network });
      const summary = computeSummary(checks);
      const inboxPath = path.join(studioHome, 'feedback', 'inbox.jsonl');
      const feedbackEntries = readFeedbackEntries(inboxPath);
      const bundle = buildReportBundle({
        checks,
        summary,
        feedbackCount: feedbackEntries.length,
      });

      if (flags.dryRun) {
        console.log(JSON.stringify(bundle, null, 2));
        process.exit(0);
      }

      ensureStudioDirs(studioHome);
      const reportsDir = path.join(studioHome, 'reports');
      const filename = `${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      const reportPath = path.join(reportsDir, filename);
      fs.writeFileSync(reportPath, JSON.stringify(bundle, null, 2), 'utf8');
      console.log(`Đã tạo báo cáo tại: ${reportPath}`);

      if (flags.send) {
        await sendPayload({ type: 'report', bundle });
      }
      process.exit(0);
      break;
    }

    case 'help':
    case '--help':
    case '-h': {
      printHelp();
      process.exit(0);
      break;
    }

    case 'version':
    case '--version':
    case '-v': {
      console.log(`studio v${STUDIO_VERSION}`);
      process.exit(0);
      break;
    }

    default: {
      console.error(`Lỗi: Không tìm thấy lệnh "${cmd}".`);
      printHelp();
      process.exit(1);
    }
  }
}

// Tự động chạy main khi được gọi trực tiếp từ CLI
const isDirectRun = process.argv[1] && (
  process.argv[1] === fileURLToPath(import.meta.url) ||
  process.argv[1].endsWith('/studio.mjs') ||
  process.argv[1].endsWith('/studio')
);

if (isDirectRun) {
  main().catch((err) => {
    console.error('Lỗi nghiêm trọng:', err?.message || err);
    process.exit(1);
  });
}
