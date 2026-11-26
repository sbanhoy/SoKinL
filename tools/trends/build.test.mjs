// Test keywords + build + fetch: thuần fixture, KHÔNG gọi mạng.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { normalize, nicheHits, excludeHit, NICHE, EXCLUDE, WEAK } from './keywords.mjs';
import { SOURCES, buildDoc, summaryLine, validDate, parseArgs, localDate } from './build.mjs';
import { loadSource, dedupeKey, truncateErr } from './fetch.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FX = path.join(HERE, 'fixtures');

test('normalize bỏ dấu, đ→d, chữ thường', () => {
  assert.equal(normalize('Trí Tuệ Nhân Tạo'), 'tri tue nhan tao');
  assert.equal(normalize('Đầu tư  vàng'), 'dau tu vang');
});

test('nicheHits khớp không phân biệt dấu, không khớp giữa từ', () => {
  assert.deepEqual(nicheHits('Ngân hàng dùng AI thẩm định'), ['ai', 'ngân hàng']);
  assert.deepEqual(nicheHits('LÃI SUẤT tiết kiệm'), ['lãi suất', 'tiết kiệm']);
  assert.deepEqual(nicheHits('thời tiết Hà Nội'), []);
  // "ai" không được khớp bên trong "hải" / "mai"
  assert.deepEqual(nicheHits('Mai Phương'), []);
});

test('nicheHits: "AI" chỉ khớp khi viết HOA đúng, không bắt đại từ "ai"', () => {
  // Đại từ tiếng Việt: không phải chủ đề AI.
  assert.deepEqual(nicheHits('Tôi Chỉ Muốn Học Toán, Ai Ngờ Hoa Khôi Tài Phiệt'), []);
  assert.deepEqual(nicheHits('ai cũng nên biết điều này'), []);
  assert.deepEqual(nicheHits('Tưởng Chàng Ngốc Không Ai Muốn Lấy'), []);
  // Đúng tên riêng AI, kể cả đứng cạnh từ khoá khác.
  assert.ok(nicheHits('Dùng AI tính lãi vay trong 3 phút').includes('ai'));
  assert.ok(nicheHits('ChatGPT đọc hợp đồng vay có chuẩn không').includes('chatgpt'));
  // Từ khoá khác vẫn không phân biệt hoa thường.
  assert.ok(nicheHits('LÃI SUẤT tiết kiệm').includes('lãi suất'));
  assert.ok(nicheHits('TRÍ TUỆ NHÂN TẠO trong ngân hàng').includes('trí tuệ nhân tạo'));
});

test('excludeHit trả từ khoá loại trừ đầu tiên', () => {
  assert.equal(excludeHit('kết quả bóng đá hôm nay'), 'bóng đá');
  assert.equal(excludeHit('Phim chiếu rạp'), 'phim');
  assert.equal(excludeHit('lãi suất ngân hàng'), null);
});

// trends-niche-v3: "tiền" là từ yếu, đứng riêng thì không đủ là ngách.
test('nicheHits: "tiền" đứng riêng KHÔNG tính là ngách', () => {
  assert.ok(WEAK.includes('tiền'), 'tiền phải nằm trong WEAK');
  assert.ok(NICHE.includes('tiền'), 'tiền vẫn phải nằm trong NICHE (bộ kiểm cũ cần)');
  for (const t of [
    'Thập Niên 80 Đôi Vợ Chồng Trẻ Âm Thầm Kiếm Tiền Làm Giàu',
    'Cú lừa lịch sử: Nuôi chuột để kiếm tiền ở Hà Nội',
    'Cô gái nghèo kiếm tiền nuôi bà',
  ]) {
    assert.deepEqual(nicheHits(t), [], `"tiền" đứng riêng không được tính: ${t}`);
  }
});

test('nicheHits: có từ mạnh đi kèm "tiền" thì vẫn trả đủ danh sách', () => {
  assert.deepEqual(nicheHits('Lãi Suất Chạm Đỉnh: Tiền Gửi Sắp Đảo Chiều, Người Vay Được Lợi?'), [
    'lãi suất',
    'vay',
    'tiền',
  ]);
  assert.ok(nicheHits('Anthropic thử cách kiếm tiền mới từ AI').includes('ai'));
});

// trends-niche-v3: loại phim truyện review, nhưng không loại nhầm tin tài chính thật.
test('excludeHit: loại phim truyện "trọn bộ / tổng tài / xuyên không"', () => {
  assert.equal(
    excludeHit('Thập Niên 70 Ai Bảo Làm Góa Phụ Là Khổ? Bà Đây Sống Sướng Như Tiên! | Full Trọn Bộ'),
    'trọn bộ',
  );
  assert.equal(excludeHit('Say Rượu Đòi Cưới Tổng Tài Cô Gái Chỉ Muốn Kiếm Tiền Chữa Bệnh Cho Cha'), 'tổng tài');
  assert.equal(excludeHit('Cô Bé Mở Cổng Xuyên Không Đến Thời Hiện Đại'), 'xuyên không');
  // Ba từ khoá cấm thêm: sẽ loại nhầm tin tài chính thật.
  assert.ok(!EXCLUDE.includes('thập niên'));
  assert.ok(!EXCLUDE.includes('kiếm tiền'));
  assert.ok(!EXCLUDE.includes('review'));
  for (const t of [
    'Lãi suất tiết kiệm thấp nhất thập niên',
    'Lãi suất ngân hàng hôm nay ngày 26/11/2026',
    'Tạo Ca Sĩ AI Kiếm Tiền Facebook & YouTube',
    'Review thẻ tín dụng hoàn tiền tốt nhất 2026',
  ]) {
    assert.equal(excludeHit(t), null, `không được loại nhầm: ${t}`);
  }
});

test('NICHE/EXCLUDE có đủ mục task yêu cầu', () => {
  for (const kw of ['ai', 'trí tuệ nhân tạo', 'chatgpt', 'ngân hàng', 'lãi suất', 'vay', 'thẻ tín dụng', 'nợ xấu', 'cic', 'tiết kiệm', 'lương', 'thuế', 'bảo hiểm', 'đầu tư', 'tiền']) {
    assert.ok(NICHE.includes(kw), `thiếu NICHE: ${kw}`);
  }
  for (const kw of ['bóng đá', 'phim', 'trailer', 'mv', 'ca nhạc', 'vụ án', 'chính trị', 'chính phủ']) {
    assert.ok(EXCLUDE.includes(kw), `thiếu EXCLUDE: ${kw}`);
  }
});

test('validDate chỉ nhận YYYY-MM-DD thật', () => {
  assert.equal(validDate('2026-11-26'), true);
  assert.equal(validDate('2026-02-30'), false);
  assert.equal(validDate('26-11-2026'), false);
  assert.equal(validDate('khong-hop-le'), false);
});

test('parseArgs mặc định và đọc cờ', () => {
  const d = parseArgs([]);
  assert.equal(d.out, '.agents/state/trends');
  assert.equal(d.fixture, null);
  assert.equal(d.date, localDate());
  const o = parseArgs(['--fixture', FX, '--out', '/tmp/x', '--date', '2026-11-26']);
  assert.equal(o.fixture, FX);
  assert.equal(o.out, '/tmp/x');
  assert.equal(o.date, '2026-11-26');
  assert.throws(() => parseArgs(['--date']));
  assert.throws(() => parseArgs(['--la']));
});

test('loadSource chế độ fixture: nguồn thiếu file → skipped, không gọi mạng', async () => {
  const trends = SOURCES.find((s) => s.id === 'google_trends_rss');
  const kworb = SOURCES.find((s) => s.id === 'kworb_vn');
  const r1 = await loadSource(trends, { fixture: FX });
  assert.equal(r1.status, 'ok');
  assert.equal(r1.count, 5);
  const r2 = await loadSource(kworb, { fixture: '/tmp/thu-muc-khong-ton-tai' });
  assert.equal(r2.status, 'skipped');
  assert.equal(r2.count, 0);
});

test('loadSource nguồn XML rác → status error, không ném', async () => {
  const news = SOURCES.find((s) => s.id === 'google_news_rss');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kin-trends-rac-'));
  try {
    fs.writeFileSync(path.join(dir, 'google-news.xml'), '<<<không phải xml>>>', 'utf8');
    const res = await loadSource(news, { fixture: dir });
    assert.equal(res.status, 'error');
    assert.equal(res.count, 0);
    assert.match(res.error, /XML rác/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('buildDoc: hợp đồng schema, rank theo nguồn, excluded có lý do', async () => {
  const results = [];
  for (const src of SOURCES) results.push({ src, res: await loadSource(src, { fixture: FX }) });
  const doc = buildDoc({ date: '2026-11-26', mode: 'fixture', results });
  assert.equal(doc.schema, 'trends.v1');
  assert.equal(doc.date, '2026-11-26');
  assert.equal(doc.mode, 'fixture');
  assert.ok(!Number.isNaN(Date.parse(doc.generated_at)));

  const g = doc.sources.find((s) => s.id === 'google_trends_rss');
  assert.deepEqual([g.id, g.status, g.count], ['google_trends_rss', 'ok', 5]);
  const kw = doc.sources.find((s) => s.id === 'kworb_vn');
  assert.equal(kw.status, 'ok');

  // rank đánh lại từ 1 trong từng nguồn
  for (const id of ['google_trends_rss', 'google_news_rss', 'kworb_vn']) {
    const ranks = doc.items.filter((i) => i.source === id).map((i) => i.rank);
    assert.deepEqual(ranks, ranks.map((_, i) => i + 1), `rank lệch ở ${id}`);
  }

  const by = (s) => doc.items.find((i) => i.title.includes(s));
  assert.equal(by('lãi suất')?.source, 'google_news_rss');
  assert.ok(by('lãi suất').niche_hits.length > 0);
  const phim = by('Phim');
  assert.equal(phim.excluded, true);
  assert.equal(phim.exclude_reason, 'phim');
  const weather = by('thời tiết');
  assert.equal(weather.excluded, false);
  assert.deepEqual(weather.niche_hits, []);
  const ai = by('thẩm định');
  assert.equal(ai.excluded, false);
  assert.ok(ai.niche_hits.includes('vay'));
  assert.equal(ai.title.includes('&'), true, 'phải giải mã &amp;');
  assert.ok(by('Chính phủ').excluded, 'Chính phủ phải bị loại');
  // kworb chỉ đối chiếu: vẫn vào items, giữ url
  assert.ok(doc.items.some((i) => i.source === 'kworb_vn' && i.url.startsWith('https://youtu.be/')));
});

test('summaryLine đúng khuôn 1 dòng của task', async () => {
  const results = [];
  for (const src of SOURCES) results.push({ src, res: await loadSource(src, { fixture: FX }) });
  const doc = buildDoc({ date: '2026-11-26', mode: 'fixture', results });
  const line = summaryLine(doc);
  assert.match(line, /^trends: 2026-11-26 fixture items=\d+ niche=\d+ excluded=\d+$/);
});

test('dedupeKey gộp tiêu đề chỉ khác khoảng trắng/hoa thường', () => {
  assert.equal(dedupeKey('  Lãi   Suất  '), dedupeKey('lãi suất'));
  assert.equal(dedupeKey('A &amp; B'), dedupeKey('a & b'));
});

test('truncateErr cắt ngắn thông điệp lỗi', () => {
  assert.equal(truncateErr(new Error('x'.repeat(300))).length, 120);
  assert.equal(truncateErr(null), 'lỗi không rõ');
});
