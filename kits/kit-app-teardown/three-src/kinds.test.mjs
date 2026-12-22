// node --test three-src/kinds.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import {bodyOf, guess, isHdd, KINDS, kindOf} from './kinds.js';

test('tên bộ phận tiếng Việt ra đúng loại khối', () => {
  const want = {
    'Bình nước': 'tank', 'Máy bơm': 'pump', 'Bộ gia nhiệt': 'boiler', 'Đầu pha': 'group', 'Khay hứng': 'drip', 'Màn hình': 'screen', 'Pin': 'battery',
    'Chip xử lý': 'chip', 'Cụm camera': 'camera', 'Khung đáy': 'base', 'Củ loa': 'speaker', 'Quạt tản nhiệt': 'fan', 'Buồng hơi tản nhiệt': 'cooling', 'Lưỡi dao': 'blade',
    'Bánh răng': 'gear', 'Động cơ': 'motor', 'Lõi lọc': 'filter', 'Cảm biến': 'sensor', 'Đèn LED': 'light', 'Bo mạch': 'pcb', 'Nắp vỏ': 'cover', 'Đĩa từ': 'disc', 'Đầu đọc': 'arm', 'Cổng kết nối': 'port',
  };
  for (const [name, kind] of Object.entries(want)) assert.equal(guess(name), kind, name);
});
test('từ đứng đầu quyết định, không phải vai trò phía sau', () => {
  assert.equal(guess('Vỏ ngoài bảo vệ bo mạch'), 'cover');
  assert.equal(guess('Bo mạch điều khiển động cơ'), 'pcb');
  assert.equal(guess('Pin nuôi màn hình'), 'battery');
});
test('chữ Studio thật viết cho máy pha espresso (22/12/2026)', () => {
  const L = [['Vỏ máy che các bộ phận', 'VỎ MÁY'], ['Khoang nước cấp nước', 'KHOANG NƯỚC'], ['Bộ phận pha đưa nước qua', 'BỘ PHẬN PHA'], ['Bộ phận điều khiển máy', 'ĐIỀU KHIỂN'], ['Khung đỡ giữ máy đứng', 'KHUNG ĐỠ']];
  assert.deepEqual(L.map(([label, short]) => kindOf({label, short})), ['cover', 'tank', 'group', 'pcb', 'base']);
  assert.equal(guess('Bộ pha'), 'group');
  assert.equal(guess('Nút điều khiển'), 'panel');
  assert.equal(guess('NÚT BẤM'), 'panel');
  assert.equal(guess('Bàn phím cơ'), 'keys');
});
test('tai nghe Studio dựng thật (22/12/2026): đệm, màng, củ loa là ba khối khác nhau', () => {
  assert.deepEqual(['ĐỆM TAI', 'MÀNG LOA', 'CỦ LOA', 'BO MẠCH'].map((short) => kindOf({short})), ['cushion', 'cone', 'speaker', 'pcb']);
});
test('nồi cơm và bình đun (Studio viết 22/12/2026)', () => {
  assert.deepEqual(['Lòng nồi', 'Mâm nhiệt', 'Bình đun', 'Nắp nồi', 'Nồi đun'].map((short) => kindOf({short})), ['pot', 'boiler', 'boiler', 'cover', 'boiler']);
});
test('không nhận nhầm chữ nằm trong từ khác', () => {
  assert.equal(guess('Phần nền'), null);
  assert.equal(kindOf({label: 'Van khí'}), 'part');
});
test('kind của mẫu cũ không thắng tên mới, kind ghi tay thì thắng', () => {
  assert.equal(kindOf({kind: 'chip', short: 'Bình nước'}), 'tank');
  assert.equal(kindOf({kind: 'gear', short: 'Cụm lạ'}), 'gear');
  assert.equal(kindOf({kind: 'shield', short: 'Cụm lạ'}), 'cover');
});
test('mô hình ổ cứng chỉ dùng cho ổ đĩa quay có đủ lớp', () => {
  const L = ['Nắp vỏ', 'Đĩa từ', 'Cần đọc', 'Khung đế', 'Bo mạch'].map((short) => ({short}));
  assert.equal(isHdd('Ổ cứng 3,5 inch', L), true);
  assert.equal(isHdd('Ổ cứng SSD', L), false);
  assert.equal(isHdd('Máy pha cà phê', L), false);
  assert.equal(isHdd('Ổ cứng', [...L.slice(0, 4), {short: 'Pin'}]), false);
});
test('chuỗi rỗng và Unicode tách dấu vẫn chạy', () => {
  assert.equal(kindOf({}), 'part');
  assert.equal(guess('Bình nước'.normalize('NFD')), 'tank');
  assert.ok(KINDS.includes('part') && bodyOf('').w > 0);
});
