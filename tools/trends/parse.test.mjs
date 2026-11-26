// Test parse: RSS/HTML/ký tự, thuần fixture, KHÔNG gọi mạng.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  decodeEntities,
  stripCdata,
  parseTraffic,
  toIsoDate,
  parseTrendsRss,
  parseNewsRss,
  parseKworbHtml,
  looksLikeRss,
} from './parse.mjs';

test('decodeEntities giải mã entity cơ bản và số', () => {
  assert.equal(decodeEntities('a &amp; b &lt;c&gt; &quot;d&quot; &#39;e&#39;'), 'a & b <c> "d" \'e\'');
  assert.equal(decodeEntities('&#273;'), 'đ');
  assert.equal(decodeEntities('&#x111;'), 'đ');
  assert.equal(decodeEntities('không đổi'), 'không đổi');
});

test('stripCdata bóc CDATA, giữ nguyên dấu', () => {
  assert.equal(stripCdata('<![CDATA[ trí tuệ nhân tạo ]]>'), ' trí tuệ nhân tạo ');
  assert.equal(stripCdata('thường'), 'thường');
});

test('parseTraffic thành số nguyên, bỏ dấu phẩy và +', () => {
  assert.equal(parseTraffic('20,000+'), 20000);
  assert.equal(parseTraffic('200,000+'), 200000);
  assert.equal(parseTraffic('5.000+'), 5000);
  assert.equal(parseTraffic(''), null);
});

test('toIsoDate trả ISO hoặc null', () => {
  assert.equal(toIsoDate('Thu, 26 Nov 2026 01:00:00 -0800'), '2026-11-26T09:00:00.000Z');
  assert.equal(toIsoDate('rác'), null);
});

test('looksLikeRss phân biệt XML rác', () => {
  assert.equal(looksLikeRss('<?xml version="1.0"?><rss/>'), true);
  assert.equal(looksLikeRss('<<<không phải xml>>>'), false);
});

test('parseTrendsRss giữ dấu, traffic, rank theo thứ tự nguồn', () => {
  const xml = `<?xml version="1.0"?><rss xmlns:ht="https://trends.google.com/trending/rss"><channel>
    <item><title>vinhomes</title><ht:approx_traffic>2000+</ht:approx_traffic></item>
    <item><title>Ngân hàng dùng AI &amp; rủi ro</title><ht:approx_traffic>20,000+</ht:approx_traffic>
      <link>https://example.com/a?x=1&amp;y=2</link><pubDate>Thu, 26 Nov 2026 00:30:00 -0800</pubDate></item>
    <item><title><![CDATA[ trí tuệ nhân tạo ]]></title><ht:approx_traffic>5,000+</ht:approx_traffic></item>
  </channel></rss>`;
  const items = parseTrendsRss(xml);
  assert.equal(items.length, 3);
  assert.equal(items[0].title, 'vinhomes');
  assert.equal(items[0].traffic, 2000);
  assert.equal(items[1].title, 'Ngân hàng dùng AI & rủi ro');
  assert.equal(items[1].traffic, 20000);
  assert.equal(items[1].url, 'https://example.com/a?x=1&y=2');
  assert.equal(items[1].published, '2026-11-26T08:30:00.000Z');
  assert.equal(items[2].title, 'trí tuệ nhân tạo');
});

test('parseNewsRss đọc title/link/pubDate', () => {
  const xml = `<rss><channel><item><title>Lãi suất tiết kiệm tăng</title>
    <link>https://news.example/1</link><pubDate>Thu, 26 Nov 2026 08:10:00 GMT</pubDate></item></channel></rss>`;
  const [it] = parseNewsRss(xml);
  assert.equal(it.title, 'Lãi suất tiết kiệm tăng');
  assert.equal(it.url, 'https://news.example/1');
  assert.equal(it.published, '2026-11-26T08:10:00.000Z');
});

test('parseKworbHtml lấy rank, title, url', () => {
  const html = `<table><thead><tr><th></th><th></th><th>Video</th></tr></thead><tbody>
    <tr><td>4</td><td>+7</td><td class="text"><div><a href="https://youtu.be/abc">Lối Về Đất Mẹ</a></div></td></tr>
    <tr><td>5</td><td>=</td><td class="text"><div><a href="https://youtu.be/def">GTA &amp; VI</a></div></td></tr>
    </tbody></table>`;
  const rows = parseKworbHtml(html);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { rank: 4, title: 'Lối Về Đất Mẹ', url: 'https://youtu.be/abc' });
  assert.equal(rows[1].title, 'GTA & VI');
});
