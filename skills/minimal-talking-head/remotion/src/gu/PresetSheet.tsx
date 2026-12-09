// gu-kit · PresetSheet.tsx — L14: ảnh "preset" = CÙNG bộ chữ đặt trên 3 nền thật của video
// (A-roll, B-roll, nền đồ hoạ tối), in kèm số đo nền sau chữ và tỉ lệ tương phản.
// Anh duyệt ảnh này ở điểm dừng D1; sau khi duyệt, cả video dùng đúng bộ chữ này, cảnh nào lệch thì chỉnh NỀN.
// Số đo KHÔNG tính ở đây: src/gu/preset.mjs dựng mỗi khung ở chế độ guBare (chữ trong suốt), lấy mẫu điểm ảnh
// thật sau từng hộp chữ, rồi truyền kết quả vào prop `measure` để tờ này in ra.
//
// Chạy trong remotion/:  node src/gu/preset.mjs [props.json] [thư-mục-ra]
//   props.json = một phần PresetProps của video thật (aroll, broll, màu nhấn, chữ mẫu…). Bỏ trống = vật mẫu trưng bày.
import React, {useEffect} from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {BRollText, Pill} from './BRoll';
import {DarkStage, Depth, FSTitle} from './DarkStage';
import {ARoll, BottomGradient, BRollClip, BRollImage} from './Footage';
import {GuScene, MANIFEST_MODE, SceneCode} from './manifest';
import {NAME_CARD_H, NameCard, nameCardY} from './NameCard';
import {SpeechBlock, speechLayout} from './SpeechBlock';
import {GuText, GuWord} from './Text';
import {alpha, FONT, FPS, H, LookProvider, makeLook, POS, SAFE, TYPE, useLook, W} from './tokens';

export type PresetMeasure = Record<string, {ok: boolean; lines: string[]}>;
export type PresetProps = {
  accentBright: string; // màu nhấn của video (L02, L03)
  accentDark?: string; // tông tối có sẵn trong cảnh (L03); bỏ trống thì makeLook tự suy
  lead: string; // chữ mẫu: 1 dòng dẫn …
  accent: string; // … + 1 cụm nhấn (cả hai ≤ 6 từ, N10)
  name: string; // thẻ tên (3.13)
  title: string;
  label: string; // nhãn viên thuốc trên B-roll (BR2) và nhãn trên nền tối
  note: string; // nhãn phụ mờ trên nền tối (L09)
  aroll: {src: string; startFrom: number; chinY: number; gradient: number};
  broll: {src: string; startFrom?: number; image?: boolean; crop?: {scale: number; x: number; y: number}};
  depth: Depth; // lớp chiều sâu đã chọn cho cả video (L08)
  placeholder?: boolean; // true = nền B-roll là vật giữ chỗ → in nhãn "giữ chỗ"
  measure?: PresetMeasure; // do preset.mjs truyền vào
  date?: string;
};

/** Vật mẫu của trang trưng bày: clip thử 5 s của anh Long (quay cận, cằm ~Y 58 %) + ảnh B-roll giữ chỗ. */
export const PRESET_DEFAULT: PresetProps = {
  accentBright: '#E8611E',
  accentDark: '#613E29',
  lead: 'Every effect needs',
  accent: 'a reason',
  name: 'Long',
  title: 'Makes videos with AI',
  label: 'Raw clip',
  note: 'before the edit',
  aroll: {src: 'aroll.mp4', startFrom: 45, chinY: 1110, gradient: 0.5},
  broll: {src: 'gu/broll_placeholder.jpg', image: true},
  depth: 'grain',
  placeholder: true,
};

const DUR = 30; // mọi động tác vào (≤ 600 ms) đã xong ở khung cuối; preset.mjs xuất khung cuối
/** Chữ mẫu có sẵn từ khung 0 (ảnh preset là ảnh tĩnh, không cần mốc lời nói). */
const now = (t: string): GuWord[] => t.split(' ').map((w) => ({t: w, f: 0}));

/** Hộp đo cho một chi tiết màu nhấn (vạch, gạch chân). Đặt SÁT BÊN chi tiết, không đè lên nó: preset.mjs lấy
 *  nền thật trong hộp này rồi tính tương phản với `color` (L14 bước 4: ≥ 4,5:1). Không vẽ gì. */
const Probe: React.FC<{id: string; x: number; y: number; w: number; h: number}> = (b) => {
  const look = useLook();
  useEffect(() => {
    if (MANIFEST_MODE) console.log('GU_PRESET_PROBE ' + JSON.stringify({...b, color: look.ACCENT_BRIGHT}));
  }, []);
  return null;
};

const Shell: React.FC<{id: string; code: SceneCode; p: PresetProps; dark?: boolean; children: React.ReactNode}> = ({id, code, p, dark, children}) => {
  const look = makeLook(p.accentBright, p.accentDark);
  return (
    <LookProvider look={look}>
      <AbsoluteFill style={{backgroundColor: look.WARM_BLACK}}>
        <GuScene id={id} code={code} from={0} durationInFrames={DUR} dark={dark} reason="ảnh preset L14">
          {children}
        </GuScene>
      </AbsoluteFill>
    </LookProvider>
  );
};

const PlaceholderTag: React.FC = () => (
  <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top}}>
    <GuText id="placeholder" role="note" size={TYPE.min} font="body" weight={500} dim={0.7} text="giữ chỗ" tracking="0.02em" />
  </div>
);

/** Khung 1 — A-roll: khối lời nói (dẫn nét 400 + nhấn 120 px) né cằm, thẻ tên bên dưới, chuyển sắc đáy F13. */
export const PresetARoll: React.FC<PresetProps> = (p) => {
  const sp = {lead: [now(p.lead)], accent: [now(p.accent)], chinY: p.aroll.chinY};
  const cy = nameCardY(speechLayout(sp).bottom);
  return (
    <Shell id="preset-aroll" code="BODY" p={p}>
      <ARoll src={p.aroll.src} startFrom={p.aroll.startFrom} />
      <BottomGradient strength={p.aroll.gradient} />
      <SpeechBlock id="sp" {...sp} />
      <NameCard id="spk" name={p.name} title={p.title} centerY={cy} />
      {/* vạch 4 px của thẻ tên nằm ở X 86–90: đo dải nền 22 px ngay bên trái vạch */}
      <Probe id="vach-the-ten" x={POS.nameX - 28} y={cy - NAME_CARD_H / 2 + 6} w={22} h={NAME_CARD_H - 12} />
    </Shell>
  );
};

/** Khung 2 — B-roll: chữ BR1 (nhấn 96 px) trên chuyển sắc đáy ACCENT_DARK + một nhãn viên thuốc BR2. */
export const PresetBRoll: React.FC<PresetProps> = (p) => {
  const clip = p.broll.image ? (
    <BRollImage src={p.broll.src} />
  ) : (
    <BRollClip src={p.broll.src} startFrom={p.broll.startFrom ?? 0} crop={p.broll.crop} />
  );
  return (
    <Shell id="preset-broll" code="BR1" p={p}>
      <BRollText id="br" clips={[{node: clip, frames: DUR}]} lead={[now(p.lead)]} accent={[now(p.accent)]} />
      {/* QUYẾT ĐỊNH CỦA FABLE: nhãn mẫu đặt ở mép trái, Y 30 % (vùng trên của B-roll, ngoài khối chữ Y 54 %) */}
      <Pill id="pill" item={{text: p.label, x: SAFE.left, y: 576}} />
      {p.placeholder ? <PlaceholderTag /> : null}
    </Shell>
  );
};

/** Khung 3 — nền đồ hoạ tối L07 + L08: tiêu đề (dẫn nét 300 + đậm 82 px) ở Y 26 %; nhãn, gạch màu nhấn và
 *  nhãn phụ mờ đặt ngay trên tâm quầng ACCENT_DARK, là chỗ nền SÁNG NHẤT của cảnh (trường hợp xấu nhất). */
export const PresetDark: React.FC<PresetProps> = (p) => {
  const look = makeLook(p.accentBright, p.accentDark);
  const y0 = POS.fsObjectY - 60;
  // QUYẾT ĐỊNH CỦA FABLE: gạch mẫu 120 × 4 px (cùng bề dày với vạch thẻ tên, mục 3.13)
  const BAR = {w: 120, h: 4, top: y0 + 66};
  return (
    <Shell id="preset-dark" code="FS3" p={p} dark>
      <DarkStage depth={p.depth}>
        <FSTitle id="t" lead={[now(p.lead)]} accent={[now(p.accent)]} />
        <div style={{position: 'absolute', left: 0, top: y0, width: W, textAlign: 'center'}}>
          <GuText id="label" role="label" size={TYPE.label} font="body" weight={FONT.strongWeight} tracking="-0.01em" text={p.label} shadow={false} />
        </div>
        <div style={{position: 'absolute', left: (W - BAR.w) / 2, top: BAR.top, width: BAR.w, height: BAR.h, background: look.ACCENT_BRIGHT}} />
        <div style={{position: 'absolute', left: 0, top: y0 + 90, width: W, textAlign: 'center'}}>
          <GuText id="note" role="caption" size={TYPE.role} font="body" weight={FONT.leadWeight} dim={0.7} tracking="0em" text={p.note} shadow={false} />
        </div>
        <Probe id="gach-mau-nhan" x={(W - BAR.w) / 2} y={BAR.top - 14} w={BAR.w} h={10} />
      </DarkStage>
    </Shell>
  );
};

const PANELS: {id: string; title: string; C: React.FC<PresetProps>}[] = [
  {id: 'Preset-ARoll', title: 'A-roll', C: PresetARoll},
  {id: 'Preset-BRoll', title: 'B-roll', C: PresetBRoll},
  {id: 'Preset-Dark', title: 'Nền đồ hoạ tối', C: PresetDark},
];
const S = 2 / 3; // mỗi khung 1080×1920 thu còn 720×1280 trên tờ
const PW = Math.round(W * S); // 720 (làm tròn: kích thước composition phải là số nguyên)
const PH = Math.round(H * S); // 1280
const GAP = 40;
const HEAD = 150;
const FOOT = 400;
export const SHEET_W = 3 * PW + 4 * GAP; // 2320
export const SHEET_H = HEAD + PH + FOOT; // 1830

/** Tờ preset: 3 khung cạnh nhau + số đo. Phần chú thích của tờ KHÔNG phải chữ của video nên không đi qua GuText. */
export const PresetSheet: React.FC<PresetProps> = (p) => {
  const look = makeLook(p.accentBright, p.accentDark);
  const cap: React.CSSProperties = {fontFamily: `'${FONT.body.family}'`, color: look.WARM_WHITE, letterSpacing: '-0.01em'};
  const fontLine =
    FONT.body.family === FONT.accent.family
      ? `${FONT.body.family}: dẫn nét ${FONT.leadWeight}/${FONT.leadWeightBusy}, nhấn nét ${FONT.accentWeight}`
      : `${FONT.body.family} (dẫn ${FONT.leadWeight}/${FONT.leadWeightBusy}) + ${FONT.accent.family} (nhấn ${FONT.accentWeight})`;
  const chips: [string, string][] = [
    ['ACCENT_BRIGHT', look.ACCENT_BRIGHT], ['ACCENT_DARK', look.ACCENT_DARK], ['WARM_WHITE', look.WARM_WHITE], ['WARM_BLACK', look.WARM_BLACK],
  ];
  return (
    <AbsoluteFill style={{backgroundColor: look.WARM_BLACK}}>
      <div style={{position: 'absolute', left: GAP, top: 34, ...cap}}>
        <div style={{fontSize: 46, fontWeight: 700}}>Preset chữ theo nền{p.date ? ` · ${p.date}` : ''}</div>
        <div style={{fontSize: 27, fontWeight: 400, marginTop: 10, opacity: 0.7}}>Font {fontLine} · chữ trắng ấm trên cả 3 nền (L06, L14)</div>
      </div>
      <div style={{position: 'absolute', right: GAP, top: 40, display: 'flex', gap: 26, ...cap}}>
        {chips.map(([name, hex]) => (
          <div key={name} style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 58, height: 58, borderRadius: 12, background: hex, boxShadow: `inset 0 0 0 1px ${alpha(look.WARM_WHITE, 0.25)}`}} />
            <div style={{fontSize: 21, fontWeight: 500, lineHeight: 1.3}}>
              {name}
              <br />
              <span style={{opacity: 0.7}}>{hex}</span>
            </div>
          </div>
        ))}
      </div>
      {PANELS.map((pn, i) => {
        const m = p.measure?.[pn.id];
        return (
          <div key={pn.id} style={{position: 'absolute', left: GAP + i * (PW + GAP), top: HEAD, width: PW}}>
            <div style={{position: 'relative', width: PW, height: PH, overflow: 'hidden', borderRadius: 18, boxShadow: `0 0 0 1px ${alpha(look.WARM_WHITE, 0.16)}`}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${S})`, transformOrigin: '0 0'}}>
                <pn.C {...p} />
              </div>
            </div>
            <div style={{...cap, marginTop: 22, fontSize: 34, fontWeight: 700}}>
              {pn.title}
              {m ? <span style={{color: m.ok ? look.WARM_WHITE : look.ACCENT_BRIGHT}}>{m.ok ? ' · ĐẠT' : ' · CHƯA ĐẠT'}</span> : null}
            </div>
            {(m?.lines ?? ['Chưa đo: chạy node src/gu/preset.mjs']).map((l, k) => (
              <div key={k} style={{...cap, fontSize: 24, fontWeight: 400, lineHeight: 1.38, marginTop: k ? 0 : 8, opacity: 0.85}}>
                {l}
              </div>
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const PresetCompositions: React.FC = () => (
  <>
    {PANELS.map((pn) => (
      <Composition key={pn.id} id={pn.id} component={pn.C} defaultProps={PRESET_DEFAULT} durationInFrames={DUR} fps={FPS} width={W} height={H} />
    ))}
    <Composition id="PresetSheet" component={PresetSheet} defaultProps={PRESET_DEFAULT} durationInFrames={DUR} fps={FPS} width={SHEET_W} height={SHEET_H} />
  </>
);
