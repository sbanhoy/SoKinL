// kin2/kc — cảnh Kallaway viết riêng (thay Fs.tsx kem phẳng). Tên cảnh dùng trong canh.py → fsmap.json.
import {KC_PHONE} from './phone';
import {KC_SO} from './so';
import {LaiKepChartGrowH} from './chartgrow-h';
import {arrow, coverWord, CuonChieu2, doodle, glassWord, HaiBay2, HaiCach2, loop, NhacThe2, pullBack, punch, ThangNo2, under, XaiLo2} from './fx';
// v6 (07/12): cảnh 26 LaiKep thay bằng Chart Grow qua luật sàn hallmark + lửa năm 3 (anh Long duyệt 07/12, commit cab457b).
// v7 (08/12, anh: «17 hiệu ứng thì ứng dụng nhiều hơn»): mỗi cảnh B-roll mang ≥ 1 hiệu ứng, 12/17 hiệu ứng + Flow, không hiệu ứng nào quá 2 cảnh liền.
const P = KC_PHONE, S = KC_SO;
const shift = (x: number, z: number) => ({transform: `translateX(${x}px) scale(${z})`, transformOrigin: '540px 700px'});
export const FX_NAME: Record<number, string> = {
  2: '6 Phone Mockup', 3: '8 Headline Wall', 4: '6 Phone Mockup', 5: '6 Phone Mockup', 7: '14 Doodle', 9: '5 Digital Zoom', 10: '11 Pull-back Reveal',
  11: '14 Doodle', 12: '6 Phone Mockup', 14: '6 Phone Mockup', 16: '5 Digital Zoom', 17: '17 Glass Typography + 5 + 6', 18: '16 Cover Story + 6',
  20: '2 Couch Wall', 21: '14 Doodle', 23: '5 Digital Zoom', 24: '1 Orbit', 26: '10 Chart Grow', 27: '14 Doodle + 5', 29: '8 Headline Wall', 30: 'Flow (FS)',
  32: '11 Pull-back Reveal', 33: '5 Digital Zoom', 35: '14 Doodle', 37: '4 Frame Break', 38: '5 Digital Zoom', 41: '7 Animated Checklist', 42: '14 Doodle', 44: '16 Cover Story + 6',
};
export const KC = {
  ...P, ...S,
  NhacThe: NhacThe2,
  HanMuc: doodle(S.HanMuc, [{d: loop(540, 300, 215, 140, 1), w: '5'}]),
  KhongLai: punch(S.KhongLai, 'không', 430, 560, 1.22, 1),
  AppHanMuc: pullBack(P.AppHanMuc, 'app', 540, 560, 2.4),
  HetLuong: doodle(S.HetLuong, [{d: under(170, 900, 672), w: 'hết'}, {d: under(230, 860, 696), w: 'rồi', nth: 1}]),
  ChuyenDan: punch(S.ChuyenDan, '10', 540, 1080, 1.12),
  AppBao: punch(punch(glassWord(P.AppBao, '10', 'triệu', 'ví'), 'thấu', 540, 760, 1.1, 0, 'ví'), 'sử', 540, 760, 1.12, 0, 'ví'),
  ImLang: coverWord(P.ImLang, ['Im', 'lặng.'], {size: 330, top: 200, fg: shift(200, 0.84)}),
  ThangNo: ThangNo2,
  CongDon: doodle(S.CongDon, [{d: arrow(900, 330, 740, 600, -0.3), w: 'cộng'}]),
  TruHanMuc: punch(S.TruHanMuc, 'trừ', 540, 760, 1.18),
  CuonChieu: CuonChieu2,
  LaiKep: LaiKepChartGrowH,
  GocLai: punch(doodle(S.GocLai, [{d: arrow(960, 420, 780, 560, 0.3), w: 'trả'}, {d: loop(530, 1040, 270, 165, 2), w: 'gốc'}]), 'trả', 560, 640, 1.14),
  HaiBay: HaiBay2,
  TaiCap: pullBack(S.TaiCap, 'năm', 540, 700, 1.9),
  LuongGiam: punch(S.LuongGiam, 'lương', 800, 900, 1.25),
  GiamHanMuc: doodle(S.GiamHanMuc, [{d: arrow(960, 600, 640, 600, 0.35), w: 'giảm'}]),
  XaiLo: XaiLo2,
  Bu20: punch(S.Bu20, '20', 540, 420, 1.2),
  HaiCach: HaiCach2,
  TraSom: doodle(S.TraSom, [{d: loop(540, 352, 300, 82, 3), w: 'tốt'}]),
  TienVay: coverWord(P.TienVay, ['Tiền', 'vay.'], {w: 'ngân', size: 260, top: 230, fg: shift(250, 0.78)}),
};
