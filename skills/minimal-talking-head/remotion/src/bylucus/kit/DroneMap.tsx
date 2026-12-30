// drone-map v3 (bylucus 01, Task 6 đợt 1B). Phiếu: art-direction-hieu-ung/dot1/THIET-KE-drone-map.md
// Bản đồ 3D sáng trung tâm TP.HCM theo toạ độ THẬT (chiếu phẳng quanh tâm, cos vĩ độ); khối nhà là lưới giả lập,
// không vẽ sông/đường bịa. Tuyến = đường chim bay qua 3 điểm, km = geoDistance × 6371,0088.
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { geoDistance } from "d3-geo";
import { ChuThan, FontHeThong, Grain, NenChatLieu, TOKEN, Vignette, ease, hexA, mauTheo, msToF, nhip } from "./he-thong";
import { clamp, lo } from "./dot1-chung";
import type { Chung } from "./chung";
import { MoARoll, NhanBy, chieu, soVN } from "./by-chung";

export const DRONE_MAP_DURATION = 135;
const M = mauTheo("giay");
export type Diem = { ten: string; lat: number; lon: number };
export type DroneMapProps = Chung & { nhan: string; tieuDe: string; /** đúng 3 điểm, toạ độ THẬT */ diem: [Diem, Diem, Diem]; /** toà cao dựng ở điểm cuối: chỉ bật khi ở đó có toà cao thật */ toaCao?: boolean };
export const DRONE_MAP_MAU: DroneMapProps = {
  nhan: "BẢN ĐỒ · TP.HCM", tieuDe: "Bến Thành → Landmark 81", toaCao: true,
  diem: [{ ten: "Chợ Bến Thành", lat: 10.7725, lon: 106.698 }, { ten: "Nhà thờ Đức Bà", lat: 10.7798, lon: 106.699 }, { ten: "Landmark 81", lat: 10.795, lon: 106.7218 }],
};
const toaDo = (d: Diem) => `${soVN(Math.abs(d.lat), 4)}°${d.lat < 0 ? "N" : "B"} · ${soVN(Math.abs(d.lon), 4)}°${d.lon < 0 ? "T" : "Đ"}`;
/** Khung chiếu: tâm = giữa điểm đầu và cuối, tỉ lệ sao cho tuyến dài ~833 px, xoay để tuyến chạy vào chiều sâu. */
function khung(diem: DroneMapProps["diem"], toaCao: boolean) {
  const LON0 = (diem[0].lon + diem[2].lon) / 2;
  const LAT0 = (diem[0].lat + diem[2].lat) / 2;
  const c = Math.cos((LAT0 * Math.PI) / 180);
  const dx = (diem[2].lon - diem[0].lon) * c;
  const dy = -(diem[2].lat - diem[0].lat);
  const xa = Math.hypot(dx, dy, 0);
  if (!(xa > 0)) throw new Error("drone-map: điểm đầu và điểm cuối trùng nhau");
  const K = 832.6 / xa;
  const PT = diem.map((d): [number, number] => [(d.lon - LON0) * c * K, -(d.lat - LAT0) * K]);
  const KM = [0, 1].reduce((t, i) => t + geoDistance([diem[i].lon, diem[i].lat], [diem[i + 1].lon, diem[i + 1].lat]) * 6371.0088, 0);
  const DAI = [0, 1].map((i) => Math.hypot(PT[i + 1][0] - PT[i][0], PT[i + 1][1] - PT[i][1]));
  return { PT, KM, DAI, xoay: -44.06 - (Math.atan2(dy, dx) * 180) / Math.PI, nha: dsNha(PT, toaCao) };
}
const TUYEN = [20, 78];
const LAN = [96, 112];
const P = 1400;
const OX = 540;
const OY = 1010;
const O = 64; // ô lưới phố

function dSeg(px: number, py: number, a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
}

type Nha = { x: number; y: number; w: number; d: number; h: number; tre: number; cao?: boolean };
function dsNha(PT: Array<[number, number]>, toaCao: boolean): Nha[] {
  const out: Nha[] = [];
  for (let gx = -14; gx <= 14; gx++)
    for (let gy = -13; gy <= 13; gy++) {
      const cx = gx * O;
      const cy = gy * O;
      if (random(`n${gx},${gy}`) < 0.4) continue;
      if (Math.min(dSeg(cx, cy, PT[0], PT[1]), dSeg(cx, cy, PT[1], PT[2])) < 48) continue;
      if (PT.some((p) => Math.hypot(cx - p[0], cy - p[1]) < 80)) continue;
      const w = 30 + random(`w${gx},${gy}`) * 20;
      const d = 30 + random(`d${gx},${gy}`) * 20;
      const h = 8 + random(`h${gx},${gy}`) ** 2 * 70;
      out.push({ x: cx - w / 2, y: cy - d / 2, w, d, h, tre: Math.hypot(cx - PT[0][0], cy - PT[0][1]) / 900 });
    }
  // toà cao ở điểm cuối (mẫu: Landmark 81, 461 m)
  if (toaCao) out.push({ x: PT[2][0] - 26, y: PT[2][1] - 70, w: 52, d: 52, h: 300, tre: 0.2, cao: true });
  return out;
}

const mix = (a: string, pa: number, b: string) => `color-mix(in srgb, ${a} ${pa}%, ${b})`;

const KhoiNha: React.FC<{ n: Nha; f: number }> = ({ n, f }) => {
  const { fps } = useVideoConfig();
  const moc = lo(f, fps, 6 + n.tre * 20, 12);
  const h = Math.max(0.5, n.h * moc);
  const phac = moc < 0.15;
  const tran = `color-mix(in srgb, ${M.nen} 30%, white)`;
  return (
    <div style={{ position: "absolute", left: n.x, top: n.y, width: n.w, height: n.d, transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", left: h * 0.35, top: h * 0.55, width: n.w, height: n.d, background: hexA(M.muc, 0.1 * moc) }} />
      <div style={{ position: "absolute", left: 0, top: n.d, width: n.w, height: h, transformOrigin: "0 0", transform: "rotateX(90deg)", background: mix(M.muc, n.cao ? 20 : 12, M.nen), opacity: phac ? 0 : 1 }} />
      <div style={{ position: "absolute", left: n.w, top: 0, width: h, height: n.d, transformOrigin: "0 0", transform: "rotateY(-90deg)", background: mix(M.muc, n.cao ? 28 : 20, M.nen), opacity: phac ? 0 : 1 }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateZ(${h}px)`, background: phac ? "transparent" : tran, boxShadow: `inset 0 0 0 ${phac ? 1.5 : 1}px ${hexA(M.muc, phac ? 0.45 : 0.12)}`, borderTop: n.cao ? `3px solid ${M.nhan}` : undefined }} />
    </div>
  );
};

function dauTuyen(p: number, PT: Array<[number, number]>, DAI: number[]): [number, number] {
  const L = DAI[0] + DAI[1];
  const s = p * L;
  if (s <= DAI[0]) return [PT[0][0] + ((PT[1][0] - PT[0][0]) * s) / DAI[0], PT[0][1] + ((PT[1][1] - PT[0][1]) * s) / DAI[0]];
  const t = (s - DAI[0]) / DAI[1];
  return [PT[1][0] + (PT[2][0] - PT[1][0]) * t, PT[1][1] + (PT[2][1] - PT[1][1]) * t];
}

export const DroneMap: React.FC<DroneMapProps> = ({ nhan, tieuDe, diem, toaCao = false, aroll, tu = 40 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { PT, KM, DAI, xoay, nha } = React.useMemo(() => khung(diem, toaCao), [diem, toaCao]);
  const pT = interpolate(f, TUYEN, [0, 1], { ...clamp, easing: ease.truot });
  const pL = !aroll ? 0 : interpolate(f, LAN, [0, 1], { ...clamp, easing: ease.truot });
  const dau = dauTuyen(pT, PT, DAI);
  // máy quay: nghiêng dần + bám đầu tuyến (trễ nhẹ), xoay trôi; lặn vào Landmark 81 ở cuối
  const camP = dauTuyen(interpolate(f, [TUYEN[0] - 6, TUYEN[1] + 6], [0, 1], { ...clamp, easing: ease.truot }), PT, DAI);
  const tilt = interpolate(f, [0, 50], [22, 52], { ...clamp, easing: ease.truot }) - 22 * pL;
  const rot = interpolate(f, [0, LAN[0]], [-52, -40], clamp) + xoay; // tuyến chạy dọc vào chiều sâu
  const S = interpolate(f, [0, LAN[0]], [0.92, 1.12], clamp) * Math.exp(Math.log(5) * pL);
  const camX = camP[0] + (PT[2][0] - camP[0]) * pL;
  const camY = camP[1] + (PT[2][1] - camP[1]) * pL;
  const o = { rx: tilt, rz: rot, P, cx: OX, cy: OY, s: S };
  const man = (x: number, y: number, z = 0) => chieu(x - camX, y - camY, z, o);
  const net = interpolate(f, [0, msToF(TOKEN.dauTay.phac.ve + 200, fps)], [0, 1], { ...clamp, easing: ease.bat });
  const veTuyen = (() => {
    const pts = [PT[0]];
    const L = DAI[0] + DAI[1];
    if (pT * L > DAI[0]) pts.push(PT[1]);
    pts.push(dau);
    return pts.map((p) => `${p[0]},${p[1]}`).join(" ");
  })();
  const L81 = man(PT[2][0], PT[2][1], 4);
  const pMo = !aroll ? 0 : interpolate(f, [LAN[0] + 6, LAN[1] + 6], [0, 1], { ...clamp, easing: ease.truot });
  const anChu = !aroll ? 1 : 1 - interpolate(f, [LAN[0] - 6, LAN[0] + 2], [0, 1], clamp);
  const qua = [0, 1, 2].map((i) => (i === 0 ? TUYEN[0] - 2 : i === 1 ? TUYEN[0] + Math.round(((TUYEN[1] - TUYEN[0]) * DAI[0]) / (DAI[0] + DAI[1])) : TUYEN[1]));
  const km = KM * Math.min(1, interpolate(f, TUYEN, [0, 1], { ...clamp, easing: ease.truot }));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FontHeThong />
      <NenChatLieu theme="giay" />
      <AbsoluteFill style={{ perspective: P, perspectiveOrigin: `${OX}px ${OY}px` }}>
        <div style={{ position: "absolute", left: OX, top: OY, transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg) rotateZ(${rot}deg) scale(${S})` }}>
          <div style={{ position: "absolute", left: -camX, top: -camY, transformStyle: "preserve-3d" }}>
            {/* mặt đất + lưới phố phác (D1) */}
            <svg width={2400} height={2400} style={{ position: "absolute", left: -1200, top: -1200, overflow: "visible" }}>
              <rect x={0} y={0} width={2400} height={2400} fill={mix(M.muc, 3, M.nen)} />
              {Array.from({ length: 39 }).map((_, k) => (
                <g key={k} opacity={0.5}>
                  <line x1={1200 + (k - 19) * O + O / 2} y1={1200 - 900} x2={1200 + (k - 19) * O + O / 2} y2={1200 - 900 + 1800 * net} stroke={hexA(M.muc, 0.12)} strokeWidth={1.5} />
                  <line x1={1200 - 950} y1={1200 + (k - 19) * O + O / 2} x2={1200 - 950 + 1900 * net} y2={1200 + (k - 19) * O + O / 2} stroke={hexA(M.muc, 0.12)} strokeWidth={1.5} />
                </g>
              ))}
            </svg>
            {nha.map((n, i) => <KhoiNha key={i} n={n} f={f} />)}
            {/* tuyến nhấn tự vẽ + chấm điểm */}
            <svg width={2400} height={2400} style={{ position: "absolute", left: -1200, top: -1200, overflow: "visible", transform: "translateZ(2px)" }}>
              <g transform="translate(1200 1200)">
                {pT > 0 ? (
                  <>
                    <polyline points={veTuyen} fill="none" stroke={hexA(M.nhan, 0.28)} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
                    <polyline points={veTuyen} fill="none" stroke={M.nhan} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
                  </>
                ) : null}
                {PT.map((p, i) => (
                  <g key={i} opacity={f >= qua[i] ? 1 : 0}>
                    <circle cx={p[0]} cy={p[1]} r={12 + (((f - qua[i]) % 24) / 24) * 40} fill="none" stroke={M.nhan} strokeWidth={3} opacity={1 - ((f - qua[i]) % 24) / 24} />
                    <circle cx={p[0]} cy={p[1]} r={13} fill={M.nhan} />
                    <circle cx={p[0]} cy={p[1]} r={5} fill={M.nen} />
                  </g>
                ))}
              </g>
            </svg>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: anChu }}>
        {PT.map((p, i) => {
          const q = man(p[0], p[1], i === 2 && toaCao ? 300 : 2);
          const trai = i === 0;
          // nhãn lui đi khi đầu tuyến tới điểm kế tiếp (điểm cũ trôi ra mép dưới khi máy quay bám tuyến)
          const lui = i < 2 ? 1 - interpolate(f, [qua[i + 1] + 4, qua[i + 1] + 12], [0, 1], clamp) : 1;
          return <NhanBy key={i} so={i + 1} ten={diem[i].ten} phu={toaDo(diem[i])} vx={q[0]} vy={q[1]} x={q[0] + (trai ? -50 : 50)} y={q[1] - (i === 2 ? 70 : 130)} ben={trai ? "trai" : "phai"} batDau={qua[i]} theme="giay" co={42} scrim an={lui} />;
        })}
        <div style={{ position: "absolute", top: 150, left: 80, right: 80, fontFamily: TOKEN.chu.nhan.family, fontSize: 30, letterSpacing: "0.12em", color: M.nhan, opacity: nhip(f - 2, fps, "vao") }}>{nhan}</div>
        <ChuThan chu={tieuDe} co={52} dam={800} batDau={6} mau={M.muc} style={{ position: "absolute", top: 200, left: 80 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center", opacity: nhip(f - TUYEN[0], fps, "vao") }}>
          <div style={{ display: "inline-block", padding: "10px 34px 18px", borderRadius: 16, background: hexA(M.nen, 0.82) }}>
            <span style={{ fontFamily: TOKEN.chu.tieuDe.family, fontSize: 200, lineHeight: 0.95, color: M.muc, fontVariantNumeric: "tabular-nums" }}>{soVN(km, 1)}</span>
            <span style={{ fontFamily: TOKEN.chu.than.family, fontWeight: 500, fontSize: 56, color: M.nhan, marginLeft: 12 }}>km</span>
            <div style={{ fontFamily: TOKEN.chu.nhan.family, fontSize: 30, letterSpacing: "0.06em", color: hexA(M.muc, 0.65) }}>ĐƯỜNG CHIM BAY · 3 ĐIỂM</div>
          </div>
        </div>
      </AbsoluteFill>
      <MoARoll cx={L81[0]} cy={L81[1]} p={pMo} tu={tu} theme="giay" />
      <Grain />
      <AbsoluteFill style={{ opacity: 1 - pMo }}>
        <Vignette />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
