import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

import {
  STUDIO_VERSION,
  parseVersion,
  rankStatus,
  computeSummary,
  buildReportBundle,
  renderDoctorTable,
  appendFeedbackEntry,
  readFeedbackEntries,
  buildFeedbackEntry,
  updateFeedbackEntrySent,
  formatTelegramMessage,
  truncateByCodePoints,
  maskKey,
  formatKeyListItem,
  runChecks,
  runSetup,
  ensureStudioDirs,
  getStudioHome,
  pickTtsEngine,
  resolveTelegramConfig,
  sendTelegram,
  readConfigFile,
  writeConfigFile,
  getConfigValue,
  compareVersions,
  pickUpdateStrategy,
  buildTtsStatus,
  checkModelsCached,
  checkTtsVi,
  checkTtsVieneu,
  buildTtsMap,
  voiceMapPath,
} from '../bin/studio.mjs';

test('1. parseVersion: phân tích chính xác phiên bản semver từ các chuỗi output', () => {
  const v1 = parseVersion('v20.10.0');
  assert.equal(v1.major, 20);
  assert.equal(v1.minor, 10);
  assert.equal(v1.patch, 0);

  const v2 = parseVersion('Python 3.12.2');
  assert.equal(v2.major, 3);
  assert.equal(v2.minor, 12);
  assert.equal(v2.patch, 2);

  const v3 = parseVersion('git version 2.39.5 (Apple Git-154)');
  assert.equal(v3.major, 2);
  assert.equal(v3.minor, 39);
  assert.equal(v3.patch, 5);

  const v4 = parseVersion('ffmpeg version 7.1-iOS');
  assert.equal(v4.major, 7);
  assert.equal(v4.minor, 1);
  assert.equal(v4.patch, 0);

  const empty = parseVersion('');
  assert.equal(empty.major, 0);
  assert.equal(empty.minor, 0);
});

test('2. rankStatus & computeSummary: xếp hạng trạng thái và tổng hợp kết quả chuẩn xác', () => {
  assert.ok(rankStatus('fail') > rankStatus('warn'));
  assert.ok(rankStatus('warn') > rankStatus('skip'));
  assert.ok(rankStatus('skip') > rankStatus('ok'));
  assert.equal(rankStatus('ok'), 0);
  assert.equal(rankStatus('unknown'), -1);

  const mockChecks = [
    { id: 'c1', status: 'ok' },
    { id: 'c2', status: 'ok' },
    { id: 'c3', status: 'warn' },
    { id: 'c4', status: 'fail' },
    { id: 'c5', status: 'skip' },
  ];
  const summary = computeSummary(mockChecks);
  assert.deepEqual(summary, {
    ok: 2,
    warn: 1,
    fail: 1,
    skip: 1,
    total: 5,
  });
});

test('3. buildReportBundle: dựng bundle report đúng schema studio.report/1 và metadata', () => {
  const mockChecks = [
    { id: 'node', group: 'runtime', label: 'Node.js', status: 'ok', detail: 'v20.0.0', fix: '' },
    { id: 'ffmpeg', group: 'media', label: 'FFmpeg', status: 'warn', detail: 'chưa có loudnorm', fix: 'brew install ffmpeg' },
  ];
  const summary = computeSummary(mockChecks);
  const bundle = buildReportBundle({
    checks: mockChecks,
    summary,
    feedbackCount: 3,
    studioVersion: '1.0.0',
    platform: { os: 'darwin', arch: 'arm64', node: 'v20.0.0' },
  });

  assert.equal(bundle.schema, 'studio.report/1');
  assert.equal(bundle.studioVersion, '1.0.0');
  assert.equal(bundle.feedbackCount, 3);
  assert.equal(bundle.platform.os, 'darwin');
  assert.equal(bundle.doctor.summary.total, 2);
  assert.equal(bundle.doctor.summary.ok, 1);
  assert.equal(bundle.doctor.summary.warn, 1);
  assert.equal(bundle.doctor.checks.length, 2);
  assert.ok(bundle.createdAt);
});

test('4. renderDoctorTable: render bảng cho người đọc có đầy đủ nhóm, ký hiệu và hướng dẫn fix', () => {
  const mockChecks = [
    { id: 'node', group: 'runtime', label: 'Node.js', status: 'ok', detail: 'v20.0.0', fix: '' },
    { id: 'ffmpeg', group: 'media', label: 'FFmpeg', status: 'warn', detail: 'thiếu filter', fix: 'brew install ffmpeg' },
    { id: 'git', group: 'runtime', label: 'Git', status: 'fail', detail: 'chưa cài', fix: 'brew install git' },
    { id: 'network', group: 'workspace', label: 'Mạng', status: 'skip', detail: 'bỏ qua', fix: '' },
  ];

  const output = renderDoctorTable(mockChecks);
  assert.ok(output.includes('STUDIO DOCTOR REPORT'));
  assert.ok(output.includes('[ RUNTIME ]'));
  assert.ok(output.includes('[ MEDIA ]'));
  assert.ok(output.includes('[ WORKSPACE ]'));
  assert.ok(output.includes('✓'));
  assert.ok(output.includes('!'));
  assert.ok(output.includes('✗'));
  assert.ok(output.includes('–'));
  assert.ok(output.includes('Còn thiếu 2 mục cần lưu ý:'));
  assert.ok(output.includes('brew install ffmpeg'));
  assert.ok(output.includes('brew install git'));
});

test('5. appendFeedbackEntry & readFeedbackEntries: đọc/ghi file inbox.jsonl cách ly và an toàn', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-fb-test-'));
  const inboxFile = path.join(tmpDir, 'feedback', 'inbox.jsonl');

  const emptyList = readFeedbackEntries(inboxFile);
  assert.equal(emptyList.length, 0);

  appendFeedbackEntry(inboxFile, 'Góp ý lần 1: Giao diện rất trực quan', { studioVersion: '1.0.0' });
  appendFeedbackEntry(inboxFile, 'Góp ý lần 2: Thêm tùy chọn xuất PDF', { studioVersion: '1.0.0' });

  const entries = readFeedbackEntries(inboxFile);
  assert.equal(entries.length, 2);
  assert.equal(entries[0].text, 'Góp ý lần 1: Giao diện rất trực quan');
  assert.equal(entries[1].text, 'Góp ý lần 2: Thêm tùy chọn xuất PDF');
  assert.equal(entries[0].studioVersion, '1.0.0');
  assert.ok(entries[0].ts);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('6. maskKey & formatKeyListItem: bảo vệ tuyệt đối bí mật key, không bao giờ lộ giá trị', () => {
  const masked = maskKey('GEMINI_API_KEY', 'AIzaSySecretValue123456');
  assert.equal(masked, '[đã cấu hình]');
  assert.equal(masked.includes('AIzaSy'), false);

  const formatted = formatKeyListItem('GEMINI_API_KEY');
  assert.equal(formatted.trim(), '• GEMINI_API_KEY: [đã cấu hình]');
  assert.equal(formatted.includes('AIzaSy'), false);
});

test('7. runChecks: sinh đúng 19 mục check thuộc 6 nhóm chuẩn', async () => {
  const checks = await runChecks({ network: false });
  assert.equal(checks.length, 19, 'Phải có đúng 19 mục check');

  const expectedIds = [
    'node', 'python', 'git', 'jq', 'ffmpeg', 'ffprobe',
    'loudnorm', 'chrome', 'vn_fonts', 'tts_vi', 'tts_vieneu', 'whisper',
    'ram', 'disk', 'studio_home', 'keys', 'workspace_kits',
    'render_lock', 'network',
  ];

  for (const id of expectedIds) {
    const found = checks.find(c => c.id === id);
    assert.ok(found, `Check id "${id}" phải tồn tại`);
    assert.ok(['ok', 'warn', 'fail', 'skip'].includes(found.status), `Status của ${id} phải hợp lệ`);
    assert.ok(found.group, `Check ${id} phải có group`);
    assert.ok(found.label, `Check ${id} phải có label`);
  }

  // Network khi không truyền flag phải là skip
  const netCheck = checks.find(c => c.id === 'network');
  assert.equal(netCheck.status, 'skip');
});

test('8. runSetup: kiểm tra cấu trúc dữ liệu setup và file setup.json cách ly', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-setup-test-'));
  const setupResult = await runSetup({ studioHome: tmpDir });

  assert.equal(setupResult.schema, 'studio.setup/1');
  assert.ok(typeof setupResult.ready === 'boolean');
  assert.ok(setupResult.groups);
  assert.ok(Array.isArray(setupResult.checks));
  assert.ok(Array.isArray(setupResult.nextSteps));
  assert.equal(setupResult.checks.length, 19);

  const setupFile = path.join(tmpDir, 'setup.json');
  assert.ok(fs.existsSync(setupFile));

  const saved = JSON.parse(fs.readFileSync(setupFile, 'utf8'));
  assert.equal(saved.schema, 'studio.setup/1');
  assert.ok(Array.isArray(saved.nextSteps));

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('9. resolveTelegramConfig: phân giải cấu hình Telegram từ env hoặc file cách ly', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-tg-cfg-'));
  const origToken = process.env.STUDIO_TG_TOKEN;
  const origChat = process.env.STUDIO_TG_CHAT;

  try {
    delete process.env.STUDIO_TG_TOKEN;
    delete process.env.STUDIO_TG_CHAT;

    // Trường hợp 1: Thư mục trống -> thiếu cả token và chat
    const cfg1 = resolveTelegramConfig(tmpDir);
    assert.equal(cfg1.token, null);
    assert.equal(cfg1.chat, null);
    assert.equal(cfg1.isComplete, false);

    // Trường hợp 2: Chỉ có token trong ~/.studio/keys/telegram.token
    const keysDir = path.join(tmpDir, 'keys');
    fs.mkdirSync(keysDir, { recursive: true });
    fs.writeFileSync(path.join(keysDir, 'telegram.token'), 'bot123456:TOKEN_VALUE', 'utf8');

    const cfg2 = resolveTelegramConfig(tmpDir);
    assert.equal(cfg2.token, 'bot123456:TOKEN_VALUE');
    assert.equal(cfg2.chat, null);
    assert.equal(cfg2.isComplete, false);

    // Trường hợp 3: Có thêm chat trong config.json (hỗ trợ flat key)
    writeConfigFile(tmpDir, { 'telegram.chat': '-100987654321' });
    const cfg3 = resolveTelegramConfig(tmpDir);
    assert.equal(cfg3.token, 'bot123456:TOKEN_VALUE');
    assert.equal(cfg3.chat, '-100987654321');
    assert.equal(cfg3.isComplete, true);

    // Trường hợp 4: Có thêm chat trong config.json (hỗ trợ nested object)
    writeConfigFile(tmpDir, { telegram: { chat: '9876543210' } });
    const cfg3b = resolveTelegramConfig(tmpDir);
    assert.equal(cfg3b.chat, '9876543210');
    assert.equal(cfg3b.isComplete, true);

    // Trường hợp 5: Biến môi trường ưu tiên ghi đè
    process.env.STUDIO_TG_TOKEN = 'env_bot_token_override';
    process.env.STUDIO_TG_CHAT = 'env_chat_id_override';
    const cfg4 = resolveTelegramConfig(tmpDir);
    assert.equal(cfg4.token, 'env_bot_token_override');
    assert.equal(cfg4.chat, 'env_chat_id_override');
    assert.equal(cfg4.isComplete, true);
  } finally {
    if (origToken !== undefined) process.env.STUDIO_TG_TOKEN = origToken;
    else delete process.env.STUDIO_TG_TOKEN;
    if (origChat !== undefined) process.env.STUDIO_TG_CHAT = origChat;
    else delete process.env.STUDIO_TG_CHAT;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('10. sendTelegram: gửi payload Telegram dùng fetchImpl giả lập (zero network)', async () => {
  // Trường hợp 1: Thiếu tham số bắt buộc
  const emptyRes = await sendTelegram({ token: '', chatId: '' });
  assert.equal(emptyRes.ok, false);
  assert.ok(emptyRes.error.includes('Thiếu cấu hình'));

  // Trường hợp 2: Gửi thành công với mock fetch
  let capturedUrl = '';
  let capturedBody = null;
  let capturedHeaders = null;

  const mockFetchSuccess = async (url, options) => {
    capturedUrl = url;
    capturedHeaders = options.headers;
    capturedBody = JSON.parse(options.body);
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, result: { message_id: 42 } }),
    };
  };

  const successRes = await sendTelegram({
    token: '123456:TEST_TOKEN',
    chatId: '-100123456',
    text: 'Tin nhắn thử nghiệm',
    fetchImpl: mockFetchSuccess,
  });

  assert.equal(successRes.ok, true);
  assert.equal(successRes.status, 200);
  assert.equal(capturedUrl, 'https://api.telegram.org/bot123456:TEST_TOKEN/sendMessage');
  assert.equal(capturedBody.chat_id, '-100123456');
  assert.equal(capturedBody.text, 'Tin nhắn thử nghiệm');
  assert.equal(capturedHeaders['Content-Type'], 'application/json');

  // Trường hợp 3: Telegram trả lỗi HTTP 400
  const mockFetchError = async () => ({
    ok: false,
    status: 400,
    json: async () => ({ ok: false, description: 'Bad Request: chat not found' }),
  });

  const failRes = await sendTelegram({
    token: '123456:TEST_TOKEN',
    chatId: 'bad_chat',
    text: 'Lỗi',
    fetchImpl: mockFetchError,
  });

  assert.equal(failRes.ok, false);
  assert.equal(failRes.status, 400);

  // Trường hợp 4: Lỗi mạng / timeout ném exception
  const mockFetchThrow = async () => {
    throw new Error('connect ECONNREFUSED 127.0.0.1:443');
  };

  const throwRes = await sendTelegram({
    token: '123456:TEST_TOKEN',
    chatId: '123',
    text: 'Timeout',
    fetchImpl: mockFetchThrow,
  });

  assert.equal(throwRes.ok, false);
  assert.ok(throwRes.error.includes('ECONNREFUSED'));
});

test('11. buildFeedbackEntry & formatTelegramMessage: cấu trúc dữ liệu và cắt text an toàn', () => {
  const entry = buildFeedbackEntry('Góp ý thử nghiệm', { sent: false });
  assert.ok(entry.id);
  assert.ok(entry.ts);
  assert.equal(entry.text, 'Góp ý thử nghiệm');
  assert.equal(entry.sent, false);
  assert.equal(entry.studioVersion, STUDIO_VERSION);
  assert.ok(entry.platform.os);

  // Kiểm tra format tin nhắn Telegram
  const msg = formatTelegramMessage({
    text: 'Cải tiến Remotion rendering',
    studioVersion: '1.1.0',
    platform: { os: 'darwin', arch: 'arm64' },
  });
  assert.ok(msg.includes('🎬 Góp ý studio v1.1.0'));
  assert.ok(msg.includes('Cải tiến Remotion rendering'));
  assert.ok(msg.includes('· darwin/arm64'));

  // Kiểm tra cắt text theo Unicode code point (tối đa 3900 ký tự)
  const longText = '🔥'.repeat(4500);
  const truncated = truncateByCodePoints(longText, 3900);
  assert.equal(Array.from(truncated).length, 3900);

  const longMsg = formatTelegramMessage({
    text: 'A'.repeat(5000),
    studioVersion: '1.1.0',
    platform: { os: 'darwin', arch: 'arm64' },
  });
  assert.ok(Array.from(longMsg).length <= 3900);
});

test('12. readFeedbackEntries với --limit: lấy chính xác số mục mới nhất', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-limit-test-'));
  const inboxFile = path.join(tmpDir, 'feedback', 'inbox.jsonl');

  for (let i = 1; i <= 6; i++) {
    appendFeedbackEntry(inboxFile, `Phản hồi thứ ${i}`);
  }

  // Đọc toàn bộ
  const allEntries = readFeedbackEntries(inboxFile);
  assert.equal(allEntries.length, 6);

  // Đọc với limit = 2 (2 mục mới nhất ở cuối file)
  const limit2 = readFeedbackEntries(inboxFile, { limit: 2 });
  assert.equal(limit2.length, 2);
  assert.equal(limit2[0].text, 'Phản hồi thứ 5');
  assert.equal(limit2[1].text, 'Phản hồi thứ 6');

  // Đọc với tham số số nguyên limit = 3
  const limit3 = readFeedbackEntries(inboxFile, 3);
  assert.equal(limit3.length, 3);
  assert.equal(limit3[0].text, 'Phản hồi thứ 4');
  assert.equal(limit3[2].text, 'Phản hồi thứ 6');

  // Đọc với limit lớn hơn tổng số mục
  const limitBig = readFeedbackEntries(inboxFile, { limit: 100 });
  assert.equal(limitBig.length, 6);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('13. pickTtsEngine: ánh xạ thứ tự ưu tiên chính xác của các engine TTS tiếng Việt', () => {
  // Ưu tiên 1: VieNeu venv (local, offline)
  const p1 = pickTtsEngine({
    hasVieneu: { ok: true, detail: 'vieneu (~/.agentvid/vieneu-env)' },
    hasEdge: { ok: true, version: '6.1.0' },
    hasGtts: true,
    hasSayLinh: true,
  });
  assert.equal(p1.status, 'ok');
  assert.equal(p1.engine, 'vieneu');
  assert.equal(p1.fix, '');
  assert.ok(p1.detail.includes('vieneu'));

  // Ưu tiên 2: edge-tts (cloud) khi không có VieNeu
  const p2 = pickTtsEngine({
    hasVieneu: false,
    hasEdge: { ok: true, version: '6.1.12' },
    hasGtts: true,
    hasSayLinh: true,
  });
  assert.equal(p2.status, 'ok');
  assert.equal(p2.engine, 'edge-tts');
  assert.ok(p2.fix.includes('setup-vieneu.py'));

  // Ưu tiên 3: gtts-cli khi không có VieNeu và edge-tts
  const p3 = pickTtsEngine({
    hasVieneu: false,
    hasEdge: false,
    hasGtts: { ok: true, version: '2.5.0' },
    hasSayLinh: true,
  });
  assert.equal(p3.status, 'warn');
  assert.equal(p3.engine, 'gtts-cli');
  assert.ok(p3.fix.includes('setup-vieneu.py'));

  // Ưu tiên 4: macOS say giọng Linh
  const p4 = pickTtsEngine({
    hasVieneu: false,
    hasEdge: false,
    hasGtts: false,
    hasSayLinh: { ok: true },
  });
  assert.equal(p4.status, 'warn');
  assert.equal(p4.engine, 'say');
  assert.ok(p4.fix.includes('setup-vieneu.py'));

  // Không có gì -> fail
  const p5 = pickTtsEngine({});
  assert.equal(p5.status, 'fail');
  assert.equal(p5.engine, null);
  assert.ok(p5.fix.includes('setup-vieneu.py'));
});

test('14. updateFeedbackEntrySent: cập nhật trạng thái đã gửi trong inbox.jsonl', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-fb-sent-'));
  const inboxFile = path.join(tmpDir, 'feedback', 'inbox.jsonl');

  const e1 = appendFeedbackEntry(inboxFile, 'Góp ý A', { sent: false });
  const e2 = appendFeedbackEntry(inboxFile, 'Góp ý B', { sent: false });

  assert.equal(e1.sent, false);
  assert.equal(e2.sent, false);

  const updated = updateFeedbackEntrySent(inboxFile, e1.id, true);
  assert.equal(updated, true);

  const entries = readFeedbackEntries(inboxFile);
  assert.equal(entries.length, 2);
  assert.equal(entries[0].sent, true);
  assert.equal(entries[1].sent, false);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('15. compareVersions: so sánh chính xác phiên bản semver theo thứ tự số (3.8.3 vs 3.10.0)', () => {
  // 3.8.3 vs 3.10.0: số 8 < số 10 nên 3.8.3 phải nhỏ hơn 3.10.0
  assert.equal(compareVersions('3.8.3', '3.10.0'), -1);
  assert.equal(compareVersions('3.10.0', '3.8.3'), 1);

  // Phiên bản bằng nhau
  assert.equal(compareVersions('3.8.3', '3.8.3'), 0);
  assert.equal(compareVersions('v3.8.3', '3.8.3'), 0);
  assert.equal(compareVersions('3.8.3', 'v3.8.3'), 0);

  // So sánh patch
  assert.equal(compareVersions('3.8.4', '3.8.3'), 1);
  assert.equal(compareVersions('3.8.3', '3.8.4'), -1);

  // So sánh major
  assert.equal(compareVersions('4.0.0', '3.99.99'), 1);
  assert.equal(compareVersions('3.99.99', '4.0.0'), -1);

  // Trường hợp khuyết/null
  assert.equal(compareVersions(null, '1.0.0'), -1);
  assert.equal(compareVersions('1.0.0', null), 1);
  assert.equal(compareVersions(null, null), 0);
});

test('16. pickUpdateStrategy: ưu tiên pip -> ensurepip -> uv -> none', () => {
  // Đã có pip trong venv -> dùng pip
  assert.equal(pickUpdateStrategy({ hasPip: true, hasUv: false, hasEnsurepip: true }), 'pip');
  assert.equal(pickUpdateStrategy({ hasPip: true, hasUv: true, hasEnsurepip: false }), 'pip');

  // Chưa có pip nhưng có ensurepip -> dùng ensurepip
  assert.equal(pickUpdateStrategy({ hasPip: false, hasUv: true, hasEnsurepip: true }), 'ensurepip');
  assert.equal(pickUpdateStrategy({ hasPip: false, hasUv: false, hasEnsurepip: true }), 'ensurepip');

  // Không có pip lẫn ensurepip, nhưng có uv -> dùng uv
  assert.equal(pickUpdateStrategy({ hasPip: false, hasUv: true, hasEnsurepip: false }), 'uv');

  // Không có công cụ nào -> none
  assert.equal(pickUpdateStrategy({ hasPip: false, hasUv: false, hasEnsurepip: false }), 'none');
  assert.equal(pickUpdateStrategy(), 'none');
});

test('17. buildTtsStatus: cấu trúc schema studio.tts/1 thuần nhất không phụ thuộc mạng', () => {
  const statusInstalled = buildTtsStatus({
    installed: true,
    version: '3.8.3',
    venvPath: '/fake/path/vieneu-env',
    pythonPath: '/fake/path/vieneu-env/bin/python',
    hasPip: false,
    hasUv: false,
    modelsCached: true,
  });

  assert.equal(statusInstalled.schema, 'studio.tts/1');
  assert.equal(statusInstalled.engine, 'vieneu');
  assert.equal(statusInstalled.vieneu.installed, true);
  assert.equal(statusInstalled.vieneu.version, '3.8.3');
  assert.equal(statusInstalled.vieneu.venvPath, '/fake/path/vieneu-env');
  assert.equal(statusInstalled.vieneu.pythonPath, '/fake/path/vieneu-env/bin/python');
  assert.equal(statusInstalled.vieneu.hasPip, false);
  assert.equal(statusInstalled.vieneu.hasUv, false);
  assert.equal(statusInstalled.modelsCached, true);

  const statusUninstalled = buildTtsStatus({
    installed: false,
    version: null,
    modelsCached: false,
  });

  assert.equal(statusUninstalled.schema, 'studio.tts/1');
  assert.equal(statusUninstalled.engine, 'vieneu');
  assert.equal(statusUninstalled.vieneu.installed, false);
  assert.equal(statusUninstalled.vieneu.version, null);
  assert.equal(statusUninstalled.modelsCached, false);
});

test('18. checkTtsVi & checkTtsVieneu: bảo đảm VieNeu là engine duy nhất, không nhắc edge/gtts/say', () => {
  const ttsVi = checkTtsVi();
  assert.equal(ttsVi.id, 'tts_vi');
  assert.equal(ttsVi.group, 'audio');
  assert.equal(ttsVi.label, 'Giọng đọc (VieNeu, bắt buộc)');
  assert.ok(['ok', 'fail'].includes(ttsVi.status));
  if (ttsVi.status === 'ok') {
    assert.ok(ttsVi.detail.includes('vieneu'));
    assert.ok(/\d+\.\d+\.\d+/.test(ttsVi.detail));
  }
  // Tuyệt đối không nhắc tới edge-tts, gtts hay say trong nhãn hoặc chi tiết
  assert.equal(/edge-tts|gtts|macos say/i.test(ttsVi.label), false);
  assert.equal(/edge-tts|gtts|macos say/i.test(ttsVi.detail), false);

  const ttsVieneu = checkTtsVieneu();
  assert.equal(ttsVieneu.id, 'tts_vieneu');
  assert.equal(ttsVieneu.group, 'audio');
  assert.equal(ttsVieneu.label, 'VieNeu TTS (local, offline)');
  assert.ok(['ok', 'fail'].includes(ttsVieneu.status));
  if (ttsVieneu.status === 'ok') {
    assert.ok(/\d+\.\d+\.\d+/.test(ttsVieneu.detail));
  }
});

test('19. parseVersion: bổ sung kiểm thử các định dạng phiên bản phong phú', () => {
  const v1 = parseVersion('3.8.3');
  assert.equal(v1.major, 3);
  assert.equal(v1.minor, 8);
  assert.equal(v1.patch, 3);

  const v2 = parseVersion('vieneu-3.10.0-py3-none-any.whl');
  assert.equal(v2.major, 3);
  assert.equal(v2.minor, 10);
  assert.equal(v2.patch, 0);

  const v3 = parseVersion('onnxruntime 1.22.2');
  assert.equal(v3.major, 1);
  assert.equal(v3.minor, 22);
  assert.equal(v3.patch, 2);
});

test('20. buildTtsMap: phân loại giọng theo loại video, giữ đúng profile không dùng TTS', () => {
  const map = {
    default: 'Hải Đăng',
    profiles: {
      'tech-brief': { voice: 'Mai Anh', why: 'giọng bản tin' },
      explainer: 'Hải Đăng',
      'talking-head': { voice: '(giữ giọng người nói)' },
    },
  };
  const r = buildTtsMap(map, '/x/voice-map.json');
  assert.equal(r.schema, 'studio.tts-map/1');
  assert.equal(r.default, 'Hải Đăng');
  assert.equal(r.count, 3);
  assert.deepEqual(r.profiles[0], { profile: 'tech-brief', voice: 'Mai Anh', why: 'giọng bản tin', tts: true });
  // dạng chuỗi ngắn ("explainer": "Hải Đăng") vẫn đọc được
  assert.deepEqual(r.profiles[1], { profile: 'explainer', voice: 'Hải Đăng', why: '', tts: true });
  // profile cố ý không dùng TTS thì báo tts=false, không lọt tên giá trị vào giọng đọc
  assert.equal(r.profiles[2].tts, false);
  assert.equal(buildTtsMap({}).count, 0);
  assert.match(voiceMapPath(), /voice-map\.json$/);
});
