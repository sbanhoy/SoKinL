// Gazetteer for MapScene (CONTRACTS §2.6): no coordinates needed in data, we resolve place names here.
// lon/lat are approximate centres used for the equirectangular projection.
export const GAZETTEER = {
  'đông phi': {lon: 36.5, lat: 2.0, name: 'Đông Phi'},
  'east africa': {lon: 36.5, lat: 2.0, name: 'Đông Phi'},
  ethiopia: {lon: 39.5, lat: 8.6, name: 'Ethiopia'},
  chad: {lon: 18.7, lat: 15.0, name: 'Chad'},
  'trung phi': {lon: 18.7, lat: 15.0, name: 'Trung Phi'},
  'nam phi': {lon: 25.0, lat: -29.0, name: 'Nam Phi'},
  'south africa': {lon: 25.0, lat: -29.0, name: 'Nam Phi'},
  dmanisi: {lon: 44.3, lat: 41.3, name: 'Dmanisi'},
  'dmanisi, georgia': {lon: 44.3, lat: 41.3, name: 'Dmanisi'},
  georgia: {lon: 44.3, lat: 41.3, name: 'Georgia'},
  'tây á': {lon: 44.0, lat: 33.0, name: 'Tây Á'},
  'west asia': {lon: 44.0, lat: 33.0, name: 'Tây Á'},
  'đông á': {lon: 113.0, lat: 34.0, name: 'Đông Á'},
  'east asia': {lon: 113.0, lat: 34.0, name: 'Đông Á'},
  'trung đông': {lon: 43.0, lat: 31.0, name: 'Trung Đông'},
  'middle east': {lon: 43.0, lat: 31.0, name: 'Trung Đông'},
  'châu âu': {lon: 15.0, lat: 49.0, name: 'Châu Âu'},
  europe: {lon: 15.0, lat: 49.0, name: 'Châu Âu'},
  australia: {lon: 134.0, lat: -25.0, name: 'Australia'},
  'úc': {lon: 134.0, lat: -25.0, name: 'Australia'},
  beringia: {lon: -168.0, lat: 65.0, name: 'Beringia'},
  'châu mỹ': {lon: -95.0, lat: 40.0, name: 'Châu Mỹ'},
  'america': {lon: -95.0, lat: 40.0, name: 'Châu Mỹ'},
  'bắc mỹ': {lon: -100.0, lat: 45.0, name: 'Bắc Mỹ'},
  'nam mỹ': {lon: -60.0, lat: -15.0, name: 'Nam Mỹ'},
  'châu đại dương': {lon: 160.0, lat: -10.0, name: 'Châu Đại Dương'},
  oceania: {lon: 160.0, lat: -10.0, name: 'Châu Đại Dương'},
  siberia: {lon: 100.0, lat: 60.0, name: 'Siberia'},
  israel: {lon: 35.0, lat: 31.5, name: 'Israel'},
  'đức': {lon: 9.0, lat: 51.0, name: 'Đức'},
  germany: {lon: 9.0, lat: 51.0, name: 'Đức'},
  'pháp': {lon: 2.3, lat: 46.5, name: 'Pháp'},
  france: {lon: 2.3, lat: 46.5, name: 'Pháp'},
  indonesia: {lon: 120.0, lat: -2.0, name: 'Indonesia'},
  maroc: {lon: -7.0, lat: 31.5, name: 'Maroc'},
  morocco: {lon: -7.0, lat: 31.5, name: 'Maroc'},
  kenya: {lon: 37.9, lat: 0.2, name: 'Kenya'},
  tanzania: {lon: 34.9, lat: -6.4, name: 'Tanzania'},
  iraq: {lon: 44.0, lat: 33.2, name: 'Iraq'},
  'trung quốc': {lon: 105.0, lat: 35.0, name: 'Trung Quốc'},
  china: {lon: 105.0, lat: 35.0, name: 'Trung Quốc'},
  'Ấn Độ': {lon: 78.0, lat: 21.0, name: 'Ấn Độ'},
  india: {lon: 78.0, lat: 21.0, name: 'Ấn Độ'},
  'lưỡi liềm màu mỡ': {lon: 42.0, lat: 34.0, name: 'Lưỡi liềm Màu mỡ'},
  'fertile crescent': {lon: 42.0, lat: 34.0, name: 'Lưỡi liềm Màu mỡ'},
  'lưỡng hà': {lon: 44.0, lat: 33.0, name: 'Lưỡng Hà'},
  sumer: {lon: 45.5, lat: 31.5, name: 'Sumer'},
  'anh': {lon: -2.0, lat: 54.0, name: 'Anh'},
  britain: {lon: -2.0, lat: 54.0, name: 'Anh'},
  'đảo wrangel': {lon: 179.5, lat: 71.2, name: 'Đảo Wrangel'},
  wrangel: {lon: 179.5, lat: 71.2, name: 'Đảo Wrangel'},
};

const normalizeKey = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

export const lookupPlace = (name) => {
  const key = normalizeKey(name);
  if (GAZETTEER[key]) return GAZETTEER[key];
  // loose match: strip parenthetical notes ("Dmanisi (Georgia)")
  const base = key.replace(/\s*\(.*?\)\s*/g, '').trim();
  if (GAZETTEER[base]) return GAZETTEER[base];
  const hit = Object.keys(GAZETTEER).find((candidate) => base.includes(candidate));
  return hit ? GAZETTEER[hit] : null;
};

// Coarse continent glow blobs so the fallback map reads as Earth, not an empty grid.
export const CONTINENT_GLOWS = [
  {lon: 20, lat: 2, rx: 17, ry: 19},
  {lon: 15, lat: 50, rx: 11, ry: 9},
  {lon: 95, lat: 47, rx: 44, ry: 23},
  {lon: 113, lat: 5, rx: 16, ry: 12},
  {lon: 78, lat: 21, rx: 9, ry: 9},
  {lon: 134, lat: -25, rx: 13, ry: 9},
  {lon: -100, lat: 48, rx: 27, ry: 17},
  {lon: -60, lat: -15, rx: 13, ry: 19},
  {lon: -168, lat: 65, rx: 11, ry: 7},
];
