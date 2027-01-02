// teardown v3 (bylucus 05, Task 6 đợt 1B). Phiếu: art-direction-hieu-ung/dot1/THIET-KE-teardown.md
// Điện thoại tự vẽ 7 lớp (CSS 3D), nhìn từ mặt lưng như khi tháo máy; lao vào ống kính → A-roll mở từ ống kính.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ChuThan, ChuTieuDe, FontHeThong, Grain, QuangSang, TOKEN, Vignette, ease, hexA, mauTheo, msToF, nhip } from "./he-thong";
import { LocLo, NenToi, clamp, lo } from "./dot1-chung";
import type { Chung } from "./chung";
import { MoARoll, NhanBy, chieu } from "./by-chung";

export const TEARDOWN_DURATION = 135;
const M = mauTheo("dem");
const LW = 300;
const LH = 600;
const BK = 46;
const CX = 320;
const CY = 1080;
const P = 1600;
const BAT = 16; // lớp đầu bật lên
const BAY = [80, 94]; // mặt lưng bay đi để lộ cụm camera
const LAO = [94, 110]; // lao vào ống kính
const ONG = { x: -LW / 2 + 84, y: -LH / 2 + 74 }; // tâm ống kính chính trên lớp camera

// điểm neo đường dẫn (toạ độ trong lớp, gốc ở tâm lớp): chọn chỗ không bị lớp trên che
const NEO: Array<[number, number]> = [
  [LW * 0.28, -LH * 0.05], // mặt lưng: giữa tấm trắng
  [-LW / 2 + 84, -LH / 2 + 142], // cụm camera: ống kính phụ (phần thò ra dưới mặt lưng)
  [-LW / 2 + 90, LH / 2 - 80], // pin: góc dưới trái khối Li-ion (thò ra)
  [LW / 2 - 14, LH * 0.44], // bo mạch: góc dưới phải thò ra
  [LW / 2 - 6, LH * 0.46], // khung: cạnh phải dưới
  [LW / 2 - 30, LH / 2 - 8], // màn: mép dưới
  [LW / 2 - 60, LH / 2 - 2], // kính: mép dưới cùng
];
export type Lop = { ten: string; phu: string };
/** Hình 7 lớp là ĐIỆN THOẠI vẽ bằng mã: đổi được chữ; vật khác (máy ảnh, tai nghe…) phải vẽ lại NoiDung. */
export type TeardownProps = Chung & { nhan: string; tieuDe: string; phuDe: string; /** đúng 7 lớp, từ lưng ra kính */ lop: Lop[] };
const LOP: Lop[] = [
  { ten: "Mặt lưng", phu: "kính mờ, lỗ camera" },
  { ten: "Cụm camera", phu: "ống kính chính + phụ" },
  { ten: "Pin", phu: "lithium-ion" },
  { ten: "Bo mạch", phu: "chip xử lý, bộ nhớ" },
  { ten: "Khung", phu: "nhôm, chịu lực" },
  { ten: "Màn OLED", phu: "điểm ảnh tự phát sáng" },
  { ten: "Kính", phu: "cường lực, cảm ứng" },
];

export const TEARDOWN_MAU: TeardownProps = { nhan: "THÁO RỜI", tieuDe: "7 lớp", phuDe: "trong một chiếc điện thoại", lop: LOP };

const mix = (a: string, pa: number, b: string) => `color-mix(in srgb, ${a} ${pa}%, ${b})`;

const NoiDung: React.FC<{ i: number }> = ({ i }) => {
  const kim = mix(M.muc, 55, M.nen);
  if (i === 0)
    return (
      <div style={{ position: "absolute", inset: 0, borderRadius: BK, background: `linear-gradient(150deg, ${mix(M.muc, 86, M.nen)}, ${mix(M.muc, 70, M.nen)})` }}>
        <div style={{ position: "absolute", left: 22, top: 22, width: 124, height: 160, borderRadius: 30, border: `2px solid ${hexA(M.nen, 0.35)}` }} />
      </div>
    );
  if (i === 1)
    return (
      <div style={{ position: "absolute", left: 22, top: 22, width: 124, height: 160, borderRadius: 30, background: mix(M.nen, 80, M.muc), boxShadow: `inset 0 0 0 2px ${hexA(M.muc, 0.25)}` }}>
        {[{ x: 62, y: 52, r: 36 }, { x: 62, y: 120, r: 24 }].map((o, k) => (
          <div key={k} style={{ position: "absolute", left: o.x - o.r, top: o.y - o.r, width: o.r * 2, height: o.r * 2, borderRadius: "50%",
            background: `radial-gradient(circle at 38% 32%, ${hexA(M.muc, 0.55)} 0%, ${M.nen} 34%, ${mix(M.nhan, 40, M.nen)} 70%, ${M.nen} 100%)`, boxShadow: `0 0 0 3px ${kim}` }} />
        ))}
      </div>
    );
  if (i === 2)
    return (
      <div style={{ position: "absolute", left: 40, top: 210, width: LW - 80, height: 340, borderRadius: 16, background: `linear-gradient(180deg, ${mix(M.muc, 24, M.nen)}, ${mix(M.muc, 14, M.nen)})`, boxShadow: `inset 0 0 0 2px ${hexA(M.muc, 0.2)}` }}>
        <div style={{ position: "absolute", left: 20, top: 18, fontFamily: TOKEN.chu.nhan.family, fontSize: 30, color: hexA(M.muc, 0.6) }}>Li-ion</div>
      </div>
    );
  if (i === 3)
    return (
      <div style={{ position: "absolute", inset: 0, borderRadius: BK, background: mix(M.nen, 88, M.nhan), overflow: "hidden" }}>
        <svg width={LW} height={LH} style={{ position: "absolute" }}>
          {Array.from({ length: 14 }).map((_, k) => (
            <path key={k} d={`M${20 + k * 19} ${LH - 20} V${300 - (k % 4) * 40} H${150 + (k % 3) * 30}`} stroke={hexA(M.nhan, 0.55)} strokeWidth={2} fill="none" />
          ))}
          {[[60, 80, 110, 90], [190, 70, 70, 70], [180, 170, 80, 50], [50, 200, 70, 40]].map(([x, y, w, h], k) => (
            <rect key={k} x={x} y={y} width={w} height={h} rx={6} fill={mix(M.muc, 18, M.nen)} stroke={hexA(M.muc, 0.3)} />
          ))}
        </svg>
      </div>
    );
  if (i === 4)
    return (
      <div style={{ position: "absolute", inset: 0, borderRadius: BK, border: `12px solid ${kim}`, boxShadow: `inset 0 0 0 1px ${hexA(M.muc, 0.4)}` }}>
        <div style={{ position: "absolute", right: -16, top: 140, width: 4, height: 90, borderRadius: 2, background: kim }} />
      </div>
    );
  if (i === 5)
    return (
      <div style={{ position: "absolute", inset: 0, borderRadius: BK, background: `linear-gradient(160deg, ${mix(M.nen, 70, M.muc)}, ${M.nen} 60%)`, boxShadow: `inset 0 0 0 2px ${hexA(M.muc, 0.18)}` }} />
    );
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: BK, background: `linear-gradient(135deg, ${hexA(M.muc, 0.2)}, ${hexA(M.muc, 0.04)} 45%, ${hexA(M.muc, 0.16)})`, boxShadow: `inset 0 0 0 1.5px ${hexA(M.muc, 0.5)}` }} />
  );
};

function trangThai(f: number, fps: number, mo: boolean) {
  const rx = interpolate(f, [0, LAO[0]], [57, 51], clamp);
  const rz = interpolate(f, [0, LAO[0]], [-36, -27], clamp);
  const bay = !mo ? 0 : interpolate(f, BAY, [0, 1], { ...clamp, easing: ease.bat });
  const z = LOP.map((_, i) => {
    const tach = lo(f, fps, BAT + i * 4, 12);
    const troi = Math.sin(f / 19 + i * 0.9) * 5 * tach;
    return (6 - i) * (6 + 62 * tach) + troi + (i === 0 ? bay * 700 + 70 * tach : 0);
  });
  return { rx, rz, z, bay };
}

export const Teardown: React.FC<TeardownProps> = ({ nhan, tieuDe, phuDe, lop, aroll, tu = 50 }) => {
  if (lop.length !== LOP.length) throw new Error(`teardown cần đúng ${LOP.length} lớp, nhận ${lop.length}`);
  const mo = Boolean(aroll);
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = trangThai(f, fps, mo);
  const o = { rx: t.rx, rz: t.rz, P, cx: CX, cy: CY };
  const ong = chieu(ONG.x, ONG.y, t.z[1], o);
  const pLao = !mo ? 0 : interpolate(f, LAO, [0, 1], { ...clamp, easing: ease.truot });
  const zoom = Math.exp(Math.log(18) * pLao);
  const pMo = !mo ? 0 : interpolate(f, [LAO[0] + 6, LAO[1] + 6], [0, 1], { ...clamp, easing: ease.truot });
  const anChu = !mo ? 1 : 1 - interpolate(f, [BAY[0] + 4, LAO[0] + 2], [0, 1], clamp);
  const ve = TOKEN.dauTay.phac.ve;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FontHeThong />
      <NenToi />
      <AbsoluteFill style={{ transformOrigin: `${ong[0]}px ${ong[1]}px`, transform: `scale(${zoom})` }}>
        <QuangSang x={CX} y={CY - 120} />
        <AbsoluteFill style={{ perspective: P, perspectiveOrigin: `${CX}px ${CY}px` }}>
          <div style={{ position: "absolute", left: CX, top: CY, transformStyle: "preserve-3d", transform: `rotateX(${t.rx}deg) rotateZ(${t.rz}deg)` }}>
            {LOP.map((_, k) => {
              const i = LOP.length - 1 - k; // vẽ từ dưới lên
              const b0 = i * 2;
              const pVe = nhip(f - b0, fps, "vao", ve);
              const pDay = interpolate(f, [b0 + msToF(ve, fps), b0 + msToF(ve, fps) + 14], [0, 1], { ...clamp, easing: ease.truot });
              const chuVi = 2 * (LW + LH);
              return (
                <div key={i} style={{ position: "absolute", left: -LW / 2, top: -LH / 2, width: LW, height: LH, transform: `translateZ(${t.z[i]}px)`, opacity: i === 0 ? 1 - t.bay : 1 }}>
                  <LocLo id={`ktd${i}`} p={pDay} seed={7 + i} />
                  <div style={{ position: "absolute", inset: 0, filter: pDay < 1 ? `url(#ktd${i})` : undefined }}>
                    <NoiDung i={i} />
                  </div>
                  {pDay < 1 ? (
                    <svg width={LW} height={LH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                      <rect x={1} y={1} width={LW - 2} height={LH - 2} rx={BK} fill="none" stroke={hexA(M.muc, 0.7)} strokeWidth={2} strokeDasharray={chuVi} strokeDashoffset={chuVi * (1 - pVe)} opacity={1 - pDay} />
                    </svg>
                  ) : null}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
        {/* lớp trước: cột nhãn (B4), đường dẫn tới mép phải từng lớp */}
        {lop.map((l, i) => {
          const q = chieu(NEO[i][0], NEO[i][1], t.z[i], o); // GEM-57: neo vào phần LỘ RA của chính lớp đó
          const y = 560 + i * 122;
          return <NhanBy key={i} so={i + 1} ten={l.ten} phu={l.phu} vx={q[0]} vy={q[1]} x={590} y={y} batDau={BAT + 8 + i * 4} co={44} an={(i === 0 ? 1 - t.bay : 1) * anChu} />;
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: anChu }}>
        <div style={{ position: "absolute", top: 150, left: 80, fontFamily: TOKEN.chu.nhan.family, fontSize: 30, letterSpacing: "0.12em", color: M.nhan, opacity: nhip(f - 2, fps, "vao") }}>{nhan}</div>
        <ChuTieuDe chu={tieuDe} co={170} batDau={4} mau={M.muc} style={{ position: "absolute", top: 196, left: 76 }} />
        <ChuThan chu={phuDe} co={46} batDau={10} mau={hexA(M.muc, 0.75)} style={{ position: "absolute", top: 372, left: 80 }} />
      </AbsoluteFill>
      <MoARoll cx={ong[0]} cy={ong[1]} p={pMo} tu={tu} />
      <Grain />
      <Vignette />
    </AbsoluteFill>
  );
};
