// Danh sách từ khoá ngách + loại trừ cho kênh "Kin" (AI + tiền bạc, tiếng Việt).
// Nguồn: map/cong-cu/trend.md (mục "Lọc đề") + .agents/tasks/trends-pull-2611.md.
// So khớp KHÔNG phân biệt dấu / hoa-thường. Không phụ thuộc mạng.

export const NICHE = [
  'ai',
  'trí tuệ nhân tạo',
  'chatgpt',
  'ngân hàng',
  'lãi suất',
  'vay',
  'thẻ tín dụng',
  'nợ xấu',
  'cic',
  'tiết kiệm',
  'lương',
  'thuế',
  'bảo hiểm',
  'đầu tư',
  'tiền',
  'chứng khoán',
  'cổ phiếu',
  'bất động sản',
  'giá vàng',
  'tỷ giá',
  'lạm phát',
  'startup',
  'mô hình ngôn ngữ',
];

// Từ khoá YẾU: đứng một mình KHÔNG đủ coi là ngách. "tiền" trúng cả phim truyện
// ("kiếm tiền", "làm giàu"), sử Việt tạp nham; chỉ tính khi có từ mạnh đi kèm.
export const WEAK = ['tiền'];

export const EXCLUDE = [
  // Phim truyện / review phim dài kỳ: hay trùng "tiền" nhưng không phải tin tài chính.
  // KHÔNG thêm 'thập niên', 'kiếm tiền', 'review': loại nhầm tin thật.
  'trọn bộ',
  'tổng tài',
  'xuyên không',
  'bóng đá',
  'bóng rổ',
  'phim',
  'trailer',
  'mv',
  'ca nhạc',
  'nhạc',
  'showbiz',
  'sao việt',
  'hoa hậu',
  'vụ án',
  'phạm tội',
  'chính trị',
  'chính phủ',
  'bầu cử',
  'quốc hội',
  'esports',
  'liên quân',
  'tử vong',
];

// Truy vấn ngách cho nguồn YouTube Data API v3 (search.list). Tiếng Việt, ngách AI + tiền.
export const YT_QUERIES = [
  'AI kiếm tiền',
  'lãi suất ngân hàng',
  'vay tiêu dùng',
  'thẻ tín dụng',
  'đầu tư chứng khoán',
  'giá vàng hôm nay',
  'tiết kiệm online',
  'nợ xấu CIC',
  'thuế thu nhập cá nhân',
  'ChatGPT tiếng Việt',
  'bảo hiểm nhân thọ',
  'tỷ giá đô la',
];

const MARKS = /[\u0300-\u036f]/g;

// Bỏ dấu tiếng Việt, đ→d, chữ thường. Dùng cho so khớp, không dùng để hiển thị.
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(MARKS, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Một từ khoá trúng khi đứng trọn từ (biên là ký tự không phải chữ/số).
function hits(haystack, keyword) {
  const needle = normalize(keyword);
  if (!needle) return false;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(needle)}(?![\\p{L}\\p{N}])`, 'u');
  return re.test(haystack);
}

// "AI" là tên riêng viết hoa: đại từ "ai" ("Ai ngờ", "không ai") không được tính.
// Chỉ từ khoá này phân biệt hoa thường; xét trên văn bản gốc vì normalize() đã hạ chữ.
const STRICT_UPPER = new Set(['ai']);

function hitsUpper(rawText, keyword) {
  const needle = String(keyword).toUpperCase();
  if (!needle) return false;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(needle)}(?![\\p{L}\\p{N}])`, 'u');
  return re.test(rawText);
}

// Trả về danh sách từ khoá (giữ nguyên dấu gốc) trúng trong text.
export function matchKeywords(text, list) {
  const raw = String(text ?? '');
  const hay = normalize(raw);
  const found = [];
  for (const kw of list) {
    const ok = STRICT_UPPER.has(normalize(kw)) ? hitsUpper(raw, kw) : hits(hay, kw);
    if (ok && !found.includes(kw)) found.push(kw);
  }
  return found;
}

// Từ yếu không tự mình xác nhận ngách: phải có ít nhất 1 từ mạnh đi kèm.
export function nicheHits(text) {
  const found = matchKeywords(text, NICHE);
  const weak = new Set(WEAK.map(normalize));
  return found.some((kw) => !weak.has(normalize(kw))) ? found : [];
}

export function excludeHit(text) {
  const found = matchKeywords(text, EXCLUDE);
  return found.length ? found[0] : null;
}
