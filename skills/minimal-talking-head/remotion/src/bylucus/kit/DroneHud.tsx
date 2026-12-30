// drone-hud v3 (bylucus 07, Task 6 đợt 1B). Phiếu: art-direction-hieu-ung/dot1/THIET-KE-drone-hud.md
// Khung ngắm phủ lên chính A-roll: quét → đánh dấu máy lạnh (contact 02) → khoá người nói (TGT 01). Không đè mắt/miệng.
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { FontHeThong, Grain, TOKEN, Vignette, ease, hexA, mauTheo, nhip } from "./he-thong";
import { ARoll, clamp, lo } from "./dot1-chung";
import type { Chung } from "./chung";
import { NhanBy } from "./by-chung";

export const DRONE_HUD_DURATION = 120;
const M = mauTheo("dem");
const QUET = [6, 34]; // vệt quét từ trên xuống
const KHOA = [40, 60]; // khung chớp «ĐANG KHÓA»
const RA = [96, 112];
const MONO = TOKEN.chu.nhan.family;
export type Hop = { x0: number; y0: number; x1: number; y1: number };
export type DroneHudProps = Chung & {
  /** vật phụ trong khung (đo trên chính A-roll); bỏ trống thì không vẽ */ vat?: { hop: Hop; ten: string; phu: string };
  /** hộp siết quanh mặt: trán → cằm, mắt và miệng nằm TRONG */ mat: Hop; tenNguoi: string; phuNguoi: string;
};
export const DRONE_HUD_MAU: DroneHudProps = { mat: { x0: 352, y0: 650, x1: 728, y1: 1300 }, tenNguoi: "Người nói", phuNguoi: "TGT 01 · KHÓA" };

const Goc: React.FC<{ b: { x0: number; y0: number; x1: number; y1: number }; mau: string; day: number; dai?: number }> = ({ b, mau, day, dai = 44 }) => (
  <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
    {[[b.x0, b.y0, 1, 1], [b.x1, b.y0, -1, 1], [b.x0, b.y1, 1, -1], [b.x1, b.y1, -1, -1]].map(([x, y, sx, sy], k) => (
      <path key={k} d={`M${x} ${y + sy * dai} V${y} H${x + sx * dai}`} stroke={mau} strokeWidth={day} fill="none" />
    ))}
  </svg>
);

const Thuoc: React.FC<{ x: number; giaTri: number; nhan: string; ben: "trai" | "phai" }> = ({ x, giaTri, nhan, ben }) => {
  const H = 520;
  const y0 = 960 - H / 2;
  const buoc = 26;
  const lech = (giaTri * buoc) % buoc;
  const s = ben === "trai" ? 1 : -1;
  return (
    <>
      <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%">
        {Array.from({ length: Math.floor(H / buoc) + 1 }).map((_, k) => {
          const y = y0 + k * buoc + lech;
          if (y < y0 || y > y0 + H) return null;
          const dai = k % 5 === 0 ? 26 : 12;
          return <line key={k} x1={x} y1={y} x2={x + s * dai} y2={y} stroke={hexA(M.muc, 0.8)} strokeWidth={2} />;
        })}
        <line x1={x} y1={y0} x2={x} y2={y0 + H} stroke={hexA(M.muc, 0.5)} strokeWidth={1.5} />
      </svg>
      <div style={{ position: "absolute", top: 960 - 26, left: ben === "trai" ? x + 34 : undefined, right: ben === "phai" ? 1080 - x + 34 : undefined, padding: "2px 10px", border: `2px solid ${M.muc}`, background: hexA(M.nen, 0.55), fontFamily: MONO, fontSize: 32, color: M.muc, whiteSpace: "nowrap" }}>
        {nhan} {String(Math.round(giaTri)).padStart(3, "0")}
      </div>
    </>
  );
};

export const DroneHud: React.FC<DroneHudProps> = ({ vat, mat: CHAT, tenNguoi, phuNguoi, tu: TU = 0 }) => {
  const LONG: Hop = { x0: CHAT.x0 - 52, y0: CHAT.y0 - 40, x1: CHAT.x1 + 52, y1: CHAT.y1 + 50 };
  const cx = (CHAT.x0 + CHAT.x1) / 2;
  const cy = CHAT.y0 + (CHAT.y1 - CHAT.y0) * 0.45;
  const vy0 = vat ? vat.hop.y0 : 0;
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vao = nhip(f, fps, "vao", 400);
  const ra = interpolate(f, RA, [0, 1], { ...clamp, easing: ease.truot });
  const hud = vao * (1 - ra);
  const day = 1 + 0.06 * interpolate(f, [0, RA[1]], [0, 1], clamp); // đẩy máy chậm
  const pQuet = interpolate(f, QUET, [0, 1], { ...clamp, easing: ease.truot });
  const yQuet = 300 + pQuet * 1400;
  const thayMayLanh = yQuet > vy0 + 60 || f > QUET[1];
  const fMay = QUET[0] + Math.round(((vy0 + 60 - 300) / 1400) * (QUET[1] - QUET[0]));
  const chop = f >= KHOA[0] && f < KHOA[1] ? (random(`k${Math.floor(f / 2)}`) > 0.35 ? 1 : 0.25) : 0;
  const siet = lo(f, fps, KHOA[1], 12);
  const daKhoa = f >= KHOA[1];
  const b = daKhoa
    ? { x0: LONG.x0 + (CHAT.x0 - LONG.x0) * siet, y0: LONG.y0 + (CHAT.y0 - LONG.y0) * siet, x1: LONG.x1 + (CHAT.x1 - LONG.x1) * siet, y1: LONG.y1 + (CHAT.y1 - LONG.y1) * siet }
    : LONG;
  const giay = (TU + f) / fps;
  const tc = `00:00:${String(Math.floor(giay)).padStart(2, "0")}:${String(Math.floor((TU + f) % fps)).padStart(2, "0")}`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: M.nen }}>
      <FontHeThong />
      <AbsoluteFill style={{ transform: `scale(${day})`, transformOrigin: "540px 960px" }}>
        <AbsoluteFill style={{ filter: `brightness(${1 - 0.36 * hud}) contrast(${1 + 0.15 * hud}) saturate(${1 - 0.45 * hud})` }}>
          <ARoll tu={TU} f={f} />
        </AbsoluteFill>
        {/* vạch quét ngang mờ (scanline) */}
        <AbsoluteFill style={{ opacity: 0.18 * hud, background: `repeating-linear-gradient(0deg, ${hexA(M.nen, 0.6)} 0px, ${hexA(M.nen, 0.6)} 1px, transparent 1px, transparent 4px)` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: hud, filter: `drop-shadow(0 0 6px ${hexA(M.muc, 0.55)})` }}>
        {/* thước hướng trên cùng */}
        <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%">
          {Array.from({ length: 41 }).map((_, k) => {
            const hg = 20 + f * 0.12;
            const goc = Math.floor(hg) - 20 + k;
            const x = 540 + (goc - hg) * 16;
            if (x < 240 || x > 840) return null;
            return (
              <g key={k}>
                <line x1={x} y1={250} x2={x} y2={goc % 5 === 0 ? 222 : 236} stroke={hexA(M.muc, 0.85)} strokeWidth={2} />
                {goc % 10 === 0 ? <text x={x} y={210} fill={M.muc} fontFamily={MONO} fontSize={30} textAnchor="middle">{String((goc + 360) % 360).padStart(3, "0")}</text> : null}
              </g>
            );
          })}
          <path d="M540 262 l-12 18 h24 z" fill={M.nhan} />
        </svg>
        <div style={{ position: "absolute", top: 104, left: 70, fontFamily: MONO, fontSize: 32, color: M.muc, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 18, height: 18, borderRadius: 9, background: M.nhan, opacity: Math.floor(f / 12) % 2 ? 1 : 0.25 }} />
          GHI {tc}
        </div>
        <Thuoc x={70} giaTri={4 + Math.sin(f / 23) * 1.6} nhan="TỐC" ben="trai" />
        <Thuoc x={1010} giaTri={12 + f * 0.05} nhan="CAO" ben="phai" />
        {/* vệt quét */}
        {f >= QUET[0] && f <= QUET[1] + 4 ? (
          <AbsoluteFill style={{ opacity: 1 - interpolate(f, [QUET[1], QUET[1] + 4], [0, 1], clamp) }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: yQuet - 120, height: 120, background: `linear-gradient(180deg, transparent, ${hexA(M.muc, 0.16)})` }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: yQuet, height: 2, background: M.muc }} />
          </AbsoluteFill>
        ) : null}
        {/* vật phụ 02 */}
        {vat && thayMayLanh ? (
          <>
            <Goc b={vat.hop} mau={hexA(M.muc, 0.9)} day={2} dai={30} />
            <NhanBy so={2} ten={vat.ten} phu={vat.phu} vx={vat.hop.x0 + 60} vy={vat.hop.y0} x={Math.min(900, vat.hop.x1 - 130)} y={Math.max(330, vat.hop.y0 - 110)} ben="trai" batDau={fMay} co={40} scrim />
          </>
        ) : null}
        {/* khoá mục tiêu */}
        {f >= KHOA[0] && !daKhoa ? (
          <AbsoluteFill style={{ opacity: chop }}>
            <Goc b={LONG} mau={M.muc} day={2.5} />
            <div style={{ position: "absolute", left: LONG.x0, top: LONG.y1 + 16, fontFamily: MONO, fontSize: 34, color: M.muc, padding: "2px 10px", background: hexA(M.nen, 0.6) }}>ĐANG KHÓA…</div>
          </AbsoluteFill>
        ) : null}
        {daKhoa ? (
          <>
            <Goc b={b} mau={M.nhan} day={5} dai={56} />
            <NhanBy so={1} ten={tenNguoi} phu={phuNguoi} vx={b.x0} vy={b.y1 - 20} x={b.x0 - 60} y={b.y1 + 90} ben="phai" batDau={KHOA[1] + 2} co={44} scrim />
            {/* cửa sổ phóng ×2 bám mắt người nói */}
            <div style={{ position: "absolute", left: 650, top: 1500, width: 360, height: 260, overflow: "hidden", border: `2px solid ${M.muc}`, opacity: lo(f, fps, KHOA[1] + 6, 12) }}>
              <div style={{ position: "absolute", left: -(cx * 2 - 180), top: -(cy * 2 - 130), width: 2160, height: 3840 }}>
                <div style={{ width: 1080, height: 1920, transform: "scale(2)", transformOrigin: "0 0" }}>
                  <ARoll tu={TU} f={f} />
                </div>
              </div>
              <div style={{ position: "absolute", right: 10, top: 6, fontFamily: MONO, fontSize: 30, color: M.nhan }}>×2</div>
            </div>
          </>
        ) : null}
      </AbsoluteFill>
      <Grain />
      <AbsoluteFill style={{ opacity: hud }}>
        <Vignette />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
