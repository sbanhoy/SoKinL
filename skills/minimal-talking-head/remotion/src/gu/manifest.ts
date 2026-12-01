// gu-kit · manifest.ts — mỗi cảnh và mỗi lớp chữ TỰ KHAI BÁO để xuất scene_manifest.json
// (bộ kiểm check-mth-p3.py đọc file này: Q03–Q12, Q19, Q25, Q33…; xem KHUNG-OPUS.md mục check-mth-p3).
//
// Cách chạy:  node src/gu/export-manifest.mjs <CompositionId> [out/scene_manifest.json]
// Script dựng 1 ảnh tĩnh với inputProps {guManifest:true}. Ở chế độ đó <GuScene> hiện MỌI cảnh cùng lúc,
// đóng băng ở khung cuối của từng cảnh (chữ đã ra hết), <GuText> đo hộp bao THẬT bằng getBoundingClientRect
// sau khi font nạp xong rồi console.log một dòng JSON; script gom các dòng đó thành file.
import React, {createContext, useContext, useEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, Freeze, getInputProps, Sequence, useCurrentFrame} from 'remotion';
import {fontsReady} from './fonts';
import {FPS, W} from './tokens';

export type SceneCode =
  | 'HOOK' | 'BODY' | 'BR1' | 'BR2' | 'BR3' | 'BR4' | 'IMG1' | 'IMG2'
  | 'FS1' | 'FS2' | 'FS3' | 'FS4' | 'SPK' | 'TRANS';
export type TransitionIn = 'cut' | 'blur' | 'blur2' | 'shape'; // T01–T05

export type SceneEntry = {
  id: string;
  code: SceneCode;
  kind?: string; // biến thể: 'cta' (T07), 't04', 'floating'…
  from: number; // khung bắt đầu (tuyệt đối)
  durationInFrames: number;
  t0_ms: number;
  t1_ms: number;
  dark: boolean; // nền tối L07 (Q27)
  behindSubject: boolean; // có chữ sau chủ thể (Q31)
  transitionIn: TransitionIn; // Q17, Q18
  reason?: string; // lý do gắn với lời nói (Q21)
  punch?: number; // thêm 17/11 (P3): cỡ khung A-roll 1 / 1.1 / 1.2 (Q15 bắt buộc, Q13 căn footage)
};
/** Thêm 17/11 (P3): đồ hoạ không phải chữ (vạch thẻ tên, viên thuốc, vạch ngưỡng…) — Q06 lấy mép trái thẻ tên từ kind chứa "bar". */
export type GraphicEntry = {id: string; scene: string; kind: string; box: {x: number; y: number; w: number; h: number}};
export type TextEntry = {
  id: string; // "<cảnh>/<lớp>"
  scene: string;
  role: string; // lead | accent | hook | name | role | label | fsTitle | number | caption | ghost | cta | contact
  text: string;
  box: {x: number; y: number; w: number; h: number}; // px trên khung 1080×1920, đo ở khung cuối cảnh
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  fontStyle: string;
  color: string; // token + độ rõ, vd "#FEF6F2@0.7"
  inFrame: number; // khung vào (tuyệt đối)
  inMs: number;
  words?: {w: string; inFrame: number; inMs: number}[]; // mốc vào từng từ (Q19)
  bleed: boolean; // được tràn mép có chủ ý (V03, Q03)
  behindSubject: boolean;
  outline: false; // F06/Q25: gu-kit không có viền chữ, hộp phụ đề, bóng cứng
  missingGlyphs: string[]; // F04: ký tự font không có → phải báo anh
  upper?: boolean; // thêm 17/11 (P3): chữ HOA bằng CSS (Q33 tính là giọng riêng)
  outFrame?: number; // thêm 17/11 (P3): khung (tuyệt đối) lúc khối bị thay giữa cảnh (GuBlock); không có = tới hết cảnh
};

/** true khi đang xuất manifest (inputProps.guManifest). */
export const MANIFEST_MODE: boolean = (() => {
  try {
    return (getInputProps() as {guManifest?: boolean}).guManifest === true;
  } catch {
    return false;
  }
})();

/** true khi dựng "nền không chữ" (inputProps.guBare): <GuText> vẫn chiếm đúng chỗ nhưng trong suốt, mọi thứ khác giữ nguyên.
 *  Dùng để lấy mẫu NỀN SAU CHỮ bằng điểm ảnh thật (L14 bước 2 + 4, Q24): xem preset.mjs. */
export const BARE_MODE: boolean = (() => {
  try {
    return (getInputProps() as {guBare?: boolean}).guBare === true;
  } catch {
    return false;
  }
})();

type Ctx = {id: string; from: number; dur?: number; origin: React.RefObject<HTMLDivElement | null>};
const SceneCtx = createContext<Ctx | null>(null);
/** Thêm 17/11 (P3): khối chữ thay tại chỗ giữa cảnh (` // ` của bản kế hoạch) → outFrame tuyệt đối. */
const BlockCtx = createContext<{outFrame?: number} | null>(null);

export type GuSceneProps = {
  id: string;
  code: SceneCode;
  kind?: string;
  from: number;
  durationInFrames: number;
  dark?: boolean;
  behindSubject?: boolean;
  transitionIn?: TransitionIn;
  reason?: string;
  punch?: number; // thêm 17/11 (P3): ghi vào manifest (Q15); không tự phóng hình — hình phóng do <ARoll>/file footage
  children: React.ReactNode;
};

/** Một cảnh của video = <Sequence> + khai báo vào manifest. Dùng thay <Sequence> trong Main.tsx. */
export const GuScene: React.FC<GuSceneProps> = (p) => {
  const origin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!MANIFEST_MODE) return;
    const e: SceneEntry = {
      id: p.id, code: p.code, kind: p.kind, from: p.from, durationInFrames: p.durationInFrames,
      t0_ms: Math.round((p.from / FPS) * 1000),
      t1_ms: Math.round(((p.from + p.durationInFrames) / FPS) * 1000),
      dark: !!p.dark, behindSubject: !!p.behindSubject, transitionIn: p.transitionIn ?? 'cut', reason: p.reason,
      ...(typeof p.punch === 'number' ? {punch: p.punch} : {}),
    };
    console.log('GU_MANIFEST_SCENE ' + JSON.stringify(e));
  }, []);
  const body = React.createElement(
    SceneCtx.Provider,
    {value: {id: p.id, from: p.from, dur: p.durationInFrames, origin}},
    React.createElement(AbsoluteFill, {ref: origin}, p.children),
  );
  if (MANIFEST_MODE) {
    return React.createElement(
      Freeze,
      {frame: p.durationInFrames - 1, children: React.createElement(Sequence, {from: 0, durationInFrames: p.durationInFrames, name: p.id}, body)},
    );
  }
  return React.createElement(Sequence, {from: p.from, durationInFrames: p.durationInFrames, name: `${p.id} ${p.code}`}, body);
};

export type TextMeta = Omit<TextEntry, 'scene' | 'box' | 'inMs' | 'words' | 'outline' | 'outFrame'> & {
  words?: {w: string; inFrame: number}[]; // khung tính từ đầu cảnh
};

/** Thêm 17/11 (P3) — khối chữ thay tại chỗ giữa cảnh (` // `). `from`/`to` là khung TÍNH TỪ ĐẦU CẢNH (to: lúc khối sau thay).
 *  Thường: chỉ hiện khi from ≤ khung < to (các từ vẫn theo mốc tính từ đầu cảnh, không reset).
 *  Chế độ manifest: luôn hiện, đóng băng ở khung cuối CỦA KHỐI (to − 1) và ghi outFrame tuyệt đối → KH2/Q20/Q24 thấy đủ khối. */
export const GuBlock: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const scene = useContext(SceneCtx);
  const frame = useCurrentFrame();
  const dur = scene?.dur ?? Infinity;
  const outFrame = to < dur && scene ? scene.from + to : undefined;
  const inner = React.createElement(BlockCtx.Provider, {value: {outFrame}}, children);
  if (MANIFEST_MODE) return React.createElement(Freeze, {frame: Math.max(from, Math.min(to, dur) - 1), children: inner});
  if (frame < from || frame >= to) return null;
  return inner;
};

/** Thêm 17/11 (P3) — đồ hoạ không phải chữ tự khai vào manifest.graphics[] (hộp đo thật ở khung cuối cảnh/khối). */
export const useGraphicLayer = (id: string, kind: string) => {
  const ref = useRef<HTMLDivElement>(null);
  const scene = useContext(SceneCtx);
  useEffect(() => {
    if (!MANIFEST_MODE || !scene) return;
    const handle = delayRender('gu-graphic ' + id);
    fontsReady.then(() =>
      setTimeout(() => {
        const el = ref.current;
        const o = scene.origin.current;
        if (el && o) {
          const r = el.getBoundingClientRect();
          const ro = o.getBoundingClientRect();
          const k = W / ro.width;
          const e: GraphicEntry = {
            id: `${scene.id}/${id}`, scene: scene.id, kind,
            box: {x: Math.round((r.left - ro.left) * k), y: Math.round((r.top - ro.top) * k), w: Math.round(r.width * k), h: Math.round(r.height * k)},
          };
          console.log('GU_MANIFEST_GRAPHIC ' + JSON.stringify(e));
        }
        continueRender(handle);
      }, 0),
    );
  }, []);
  return ref;
};

/** Gắn ref này vào phần tử bọc sát chữ (inline-block). Ngoài chế độ manifest thì không làm gì. */
export const useTextLayer = (meta: TextMeta) => {
  const ref = useRef<HTMLSpanElement>(null);
  const scene = useContext(SceneCtx);
  const block = useContext(BlockCtx);
  useEffect(() => {
    if (!MANIFEST_MODE || !scene) return;
    const handle = delayRender('gu-manifest ' + meta.id);
    fontsReady.then(() =>
      setTimeout(() => {
        const el = ref.current;
        const o = scene.origin.current;
        if (el && o) {
          const r = el.getBoundingClientRect();
          const ro = o.getBoundingClientRect();
          const k = W / ro.width; // bù tỉ lệ nếu trình dựng thu phóng khung
          const abs = (f: number) => scene.from + f;
          const ms = (f: number) => Math.round((f / FPS) * 1000);
          const e: TextEntry = {
            ...meta,
            id: `${scene.id}/${meta.id}`,
            scene: scene.id,
            box: {
              x: Math.round((r.left - ro.left) * k), y: Math.round((r.top - ro.top) * k),
              w: Math.round(r.width * k), h: Math.round(r.height * k),
            },
            inFrame: abs(meta.inFrame),
            inMs: ms(abs(meta.inFrame)),
            words: meta.words?.map((w) => ({w: w.w, inFrame: abs(w.inFrame), inMs: ms(abs(w.inFrame))})),
            outline: false,
            ...(block?.outFrame !== undefined ? {outFrame: block.outFrame} : {}),
          };
          console.log('GU_MANIFEST_TEXT ' + JSON.stringify(e));
        }
        continueRender(handle);
      }, 0),
    );
  }, []);
  return ref;
};
