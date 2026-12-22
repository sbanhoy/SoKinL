// Tên bộ phận (Studio điền tiếng Việt) → loại khối 3D. Không import three: dùng được cả trong bài kiểm bằng node.
const RULES = [
  ['arm', /đầu đọc|cần đọc|tay đọc|cần gạt/],
  ['tank', /bình nước|bể nước|bình chứa|khoang nước|hộp bụi|khoang bụi|cốc xay|tank|reservoir/],
  ['pump', /(^|\s)(máy )?bơm|pump/],
  ['cooling', /tản nhiệt|buồng hơi|ống đồng|heatsink|cooling|vapor/],
  ['fan', /quạt|(^|\s)fan(\s|$)/],
  ['portafilter', /tay cầm|tay pha|portafilter|lọc bột/],
  ['group', /đầu pha|(bộ|bộ phận|cụm|họng|khối) pha(\s|,|$)|group head/],
  ['wand', /vòi|đánh sữa|steam wand/],
  ['drip', /khay (hứng|nước)|drip/],
  ['pot', /lòng nồi|nồi con|ruột nồi|xoong|(^|\s)cối(\s|,|$)|inner pot/],
  ['boiler', /gia nhiệt|nồi hơi|nồi đun|bình đun|bình nhiệt|buồng đun|thermoblock|boiler|làm nóng|thanh nhiệt|dây nhiệt|mâm nhiệt|điện trở/],
  ['cushion', /(^|\s)(miếng |vành )?đệm|mút tai|ear ?pad|cushion/],
  ['cone', /màng (loa|rung)|diaphragm/],
  ['speaker', /(^|\s)(củ )?loa(\s|,|$)|driver|speaker/],
  ['camera', /camera|ống kính|thấu kính|(^|\s)lens/],
  ['coil', /sạc không dây|cuộn sạc|cuộn dây|nam châm|(^|\s)coil/],
  ['battery', /(^|\s)pin(\s|,|$)|ắc quy|battery/],
  ['chip', /(^|\s)chip|vi xử lý|bộ xử lý|(^|\s)(cpu|gpu|soc|npu)(\s|,|$)/],
  ['sensor', /cảm biến|sensor|mắt đọc|radar|lidar/],
  ['light', /(^|\s)đèn|(^|\s)led(\s|,|$)/],
  ['panel', /(^|\s)nút|núm|công tắc|bảng (điều khiển|nút)/],
  ['keys', /phím|keycap|switch/],
  ['blade', /lưỡi|(^|\s)dao(\s|,|$)|cánh khuấy/],
  ['gear', /bánh răng|hộp số|truyền động/],
  ['motor', /động cơ|mô-tơ|mô tơ|motor/],
  ['disc', /(^|\s)đĩa|platter/],
  ['filter', /(^|\s)(lõi |màng |lưới )?lọc|filter/],
  ['screen', /màn hình|(^|\s)kính|display|oled|screen|mặt cảm ứng/],
  ['pcb', /bo mạch|(^|\s)mạch|mainboard|pcb|bo chủ|điều khiển|bộ nguồn/],
  ['port', /(^|\s)cổng|khe cắm|jack|đầu nối|giắc/],
  ['base', /(^|\s)đế|(^|\s)đáy|vỏ đáy|vỏ dưới|khung|chassis|(^|\s)base/],
  ['cover', /(^|\s)nắp|(^|\s)vỏ|mặt lưng|giáp|(^|\s)ốp|thân máy|cover|shield|casing|shell/],
];
export const KINDS = [...new Set([...RULES.map(([k]) => k), 'part'])];
// loại có sẵn trong mẫu cũ (trước 22/12/2026): Studio giữ nguyên dù chữ đã đổi, nên tên bộ phận thắng
const STALE = {shield: 'cover', cooling: 'cooling', chip: 'chip', pcb: 'pcb', casing: 'base', body: 'cover'};

/** Từ khoá đứng sớm nhất trong chuỗi quyết định: «Vỏ ngoài bảo vệ bo mạch» là vỏ. */
export function guess(text) {
  const s = String(text || '').toLowerCase().normalize('NFC');
  let best = null;
  for (const [k, re] of RULES) {
    const m = re.exec(s);
    if (m && (!best || m.index < best.at)) best = {k, at: m.index};
  }
  return best?.k || null;
}
export const kindOf = (L = {}) => {
  if (L.kind && !STALE[L.kind] && KINDS.includes(L.kind)) return L.kind;
  return guess(L.short) || guess(L.label) || STALE[L.kind] || 'part';
};

const HDD_SLOT = {cover: 'lid', disc: 'disc', arm: 'arm', base: 'base', motor: 'base', pcb: 'pcb'};
export const hddSlot = (kind) => HDD_SLOT[kind] || null;
/** Mô hình ổ cứng chỉ dùng khi đúng là ổ đĩa quay và mọi lớp đều có thật trong mô hình. */
export function isHdd(name, layers) {
  const s = String(name || '').toLowerCase().normalize('NFC');
  if (!/ổ (đĩa )?cứng|hard (disk|drive)|(^|\s)hdd(\s|$)/.test(s) || /ssd|thể rắn|nvme/.test(s)) return false;
  const slots = layers.map((L) => hddSlot(kindOf(L)));
  return slots.length > 0 && slots.every(Boolean) && new Set(slots).size === slots.length;
}

/** Dáng máy theo tên thiết bị: phẳng, hộp cao, hoặc tròn. mm. slim: ép mỏng lúc lắp, bung ra thì đủ dày để nhìn rõ. */
export function bodyOf(name) {
  const s = String(name || '').toLowerCase().normalize('NFC');
  if (/điện thoại|smartphone|(^|\s)phone/.test(s)) return {w: 74, d: 150, r: 11, thick: 0.8, slim: 0.36, front: null};
  if (/laptop|máy tính xách tay|bàn phím|máy tính bảng|tablet/.test(s)) return {w: 150, d: 104, r: 6, thick: 0.9, slim: 0.5, front: null};
  if (/tai nghe|headphone/.test(s)) return {w: 108, d: 108, r: 54, round: true, thick: 0.8, slim: 0.62, front: null};
  if (/đồng hồ|robot hút bụi|camera an ninh|bếp từ|loa (tròn|thông minh|bluetooth)/.test(s)) return {w: 108, d: 108, r: 54, round: true, thick: 1.1, front: null};
  if (/nồi (cơm|áp suất|chiên|nấu|lẩu)|ấm (đun|siêu tốc)/.test(s)) return {w: 112, d: 112, r: 56, round: true, thick: 1.5, front: null};
  if (/máy pha|cà phê|espresso|máy xay|máy ép|nồi|ấm|lò |máy lọc|máy hút|máy giặt|máy in|(^|\s)loa|máy tính|console|bộ lưu điện/.test(s)) return {w: 104, d: 96, r: 9, thick: 1.7, front: 'panel'};
  return {w: 100, d: 140, r: 7, thick: 1, front: null};
}
