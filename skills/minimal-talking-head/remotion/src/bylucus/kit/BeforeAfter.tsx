// before-after v3 (bylucus 03, Task 6 đợt 1B). Phiếu: art-direction-hieu-ung/dot1/THIET-KE-before-after.md
// Thư mục file lộn xộn → lau mép nhấn phát sáng → một video gọn; trình phát phóng thành A-roll toàn khung.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ChuThan, ChuTieuDe, FontHeThong, Grain, QuangSang, TOKEN, Vignette, ease, hexA, mauTheo, nhip } from "./he-thong";
import { ARoll, KhungPhac, LocLo, NenToi, clamp, lo, pLo } from "./dot1-chung";
import type { Chung } from "./chung";
import { NhanBy } from "./by-chung";

export const BEFORE_AFTER_DURATION = 150;
const M = mauTheo("dem");
const CW = 760;
const CH = 1100;
const CL = 160;
const CT = 570;
const VW = 560; // trình phát 9:16
const VH = (VW * 16) / 9;
const VL = (CW - VW) / 2;
const VT = 84;
const LAU = [52, 74];
const PHONG = [100, 118];
export type BeforeAfterProps = Chung & {
  nhan: string; cauDan: string; chot: string;
  truoc: { thanh: string; /** tối đa 8 dòng [tên, cỡ/số liệu]; số phải có thật hoặc ghi rõ ví dụ */ dong: Array<[string, string]>; ten: string; phu: string };
  sau: { thanh: string; ten: string; phu: string };
};
const TEP: Array<[string, string]> = [
  ["Final_Edit_v3.mp4", "1,2 GB"],
  ["Final_Edit_v3_THAT_SU.mp4", "1,2 GB"],
  ["aroll_quay_lan2.mov", "3,4 GB"],
  ["broll_pho (1).mp4", "900 MB"],
  ["nhac_nen_ok.wav", "52 MB"],
  ["phu_de_sua_lan3.srt", "4 KB"],
  ["thumb_cuoi_cung.png", "2,1 MB"],
  ["thumb_cuoi_cung_2.png", "2,3 MB"],
];
const MONO = TOKEN.chu.nhan.family;
export const BEFORE_AFTER_MAU: BeforeAfterProps = {
  nhan: "TRƯỚC / SAU", cauDan: "Từ một thư mục lộn xộn thành", chot: "một video.",
  truoc: { thanh: "~/Video/", dong: TEP, ten: "Một thư mục file", phu: "8 mục · 6,8 GB" },
  sau: { thanh: "Bản dựng cuối.mp4", ten: "Một video gọn", phu: "1 tệp · 9:16" },
};

const ThanhTren: React.FC<{ chu: string }> = ({ chu }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, borderBottom: `1.5px solid ${hexA(M.muc, 0.14)}`, display: "flex", alignItems: "center", gap: 10, paddingLeft: 22 }}>
    {[0.5, 0.32, 0.2].map((a, k) => <div key={k} style={{ width: 14, height: 14, borderRadius: 7, background: hexA(M.muc, a) }} />)}
    <div style={{ marginLeft: 18, padding: "4px 16px", borderRadius: 8, background: hexA(M.muc, 0.08), fontFamily: MONO, fontSize: 30, color: hexA(M.muc, 0.7), whiteSpace: "nowrap" }}>{chu}</div>
  </div>
);

const Truoc: React.FC<{ f: number; d: BeforeAfterProps["truoc"] }> = ({ f, d }) => {
  const { fps } = useVideoConfig();
  const sang = interpolate(f, [30, LAU[0]], [0, d.dong.length - 1], { ...clamp, easing: ease.truot });
  return (
    <AbsoluteFill style={{ background: M.nen }}>
      <ThanhTren chu={d.thanh} />
      <div style={{ position: "absolute", left: 14, right: 14, top: 90 + Math.round(sang) * 74, height: 70, borderRadius: 10, background: hexA(M.muc, 0.07), opacity: f > 30 ? 1 : 0 }} />
      {d.dong.map(([ten, co], i) => {
        const s = lo(f, fps, 14 + i * 3, 12);
        return (
          <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 90 + i * 74, height: 70, display: "flex", alignItems: "center", gap: 18, fontFamily: MONO, fontSize: 30, color: M.muc, opacity: Math.min(1, s * 1.5), transform: `translateX(${(1 - s) * 40}px)`, whiteSpace: "nowrap" }}>
            <div style={{ width: 34, height: 40, borderRadius: 5, border: `2px solid ${hexA(M.muc, 0.45)}`, flexShrink: 0 }} />
            <span style={{ flex: 1, overflow: "hidden" }}>{ten}</span>
            <span style={{ color: hexA(M.muc, 0.55) }}>{co}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Sau: React.FC<{ f: number; tu: number; thanh: string }> = ({ f, tu, thanh }) => {
  const giay = Math.floor((f - LAU[0]) / 30);
  return (
    <AbsoluteFill style={{ background: M.nen }}>
      <ThanhTren chu={thanh} />
      <div style={{ position: "absolute", left: VL, top: VT, width: VW, height: VH, overflow: "hidden", borderRadius: 8 }}>
        <div style={{ width: 1080, height: 1920, transform: `scale(${VW / 1080})`, transformOrigin: "0 0" }}>
          <ARoll tu={tu} f={f} />
        </div>
      </div>
      <div style={{ position: "absolute", left: VL, width: VW, top: VT + VH + 24, height: 6, borderRadius: 3, background: hexA(M.muc, 0.15) }}>
        <div style={{ width: `${interpolate(f, [LAU[0], PHONG[1]], [8, 34], clamp)}%`, height: "100%", borderRadius: 3, background: M.nhan }} />
      </div>
      <div style={{ position: "absolute", right: VL, top: VT + VH + 44, fontFamily: MONO, fontSize: 30, color: hexA(M.muc, 0.6) }}>0:{String(Math.max(0, giay)).padStart(2, "0")}</div>
    </AbsoluteFill>
  );
};

export const BeforeAfter: React.FC<BeforeAfterProps> = ({ nhan, cauDan, chot, truoc, sau, tu = 20 }) => {
  if (truoc.dong.length < 1 || truoc.dong.length > 8) throw new Error("before-after: `truoc.dong` cần 1 tới 8 dòng");
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= PHONG[1]) {
    return (
      <AbsoluteFill>
        <ARoll tu={tu} f={f} />
        <Grain />
      </AbsoluteFill>
    );
  }
  const pThe = pLo(f, fps, 0, 450);
  const pLau = interpolate(f, LAU, [0, 1], { ...clamp, easing: ease.truot });
  const wx = pLau * CW;
  const pP = interpolate(f, PHONG, [0, 1], { ...clamp, easing: ease.truot });
  const rotY = (interpolate(f, [0, LAU[0], LAU[1], PHONG[0]], [-16, -12, 9, 6], clamp) + Math.sin(f / 21) * 1.2) * (1 - pP);
  const rotX = (5 + Math.sin(f / 27) * 0.8) * (1 - pP);
  const ox = 540;
  const oy = CT + VT + VH / 2;
  const sc = 1 + (1080 / VW - 1) * pP;
  const ty = (960 - oy) * pP;
  const anChu = 1 - interpolate(f, [PHONG[0] - 6, PHONG[0] + 2], [0, 1], clamp);
  const sauLau = nhip(f - LAU[1], fps, "vao");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FontHeThong />
      <NenToi />
      <QuangSang x={540} y={1000} />
      <AbsoluteFill style={{ transform: `translateY(${ty}px)` }}>
        <AbsoluteFill style={{ perspective: 1800, perspectiveOrigin: `540px ${oy}px` }}>
          <AbsoluteFill style={{ transformOrigin: `${ox}px ${oy}px`, transform: `scale(${sc}) rotateY(${rotY}deg) rotateX(${rotX}deg)` }}>
            <LocLo id="kba-the" p={pThe} seed={17} />
            <div style={{ position: "absolute", left: CL, top: CT, width: CW, height: CH, borderRadius: 22 * (1 - pP), overflow: "hidden",
              boxShadow: `0 40px 90px ${hexA(M.nen, 0.8)}, 0 0 0 1.5px ${hexA(M.muc, 0.18)}`, filter: pThe < 1 ? "url(#kba-the)" : undefined }}>
              <Truoc f={f} d={truoc} />
              <AbsoluteFill style={{ clipPath: `inset(0 ${CW - wx}px 0 0)` }}>
                <Sau f={f} tu={tu} thanh={sau.thanh} />
              </AbsoluteFill>
              {pLau > 0 && pLau < 1 ? (
                <div style={{ position: "absolute", top: 0, bottom: 0, left: wx - 3, width: 6, background: M.nhan, boxShadow: `0 0 28px 8px ${hexA(M.nhan, 0.7)}, 0 0 80px 20px ${hexA(M.nhan, 0.35)}` }} />
              ) : null}
            </div>
            <KhungPhac x={CL} y={CT} w={CW} h={CH} r={22} mau={M.muc} opacity={1 - pThe} />
          </AbsoluteFill>
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: anChu }}>
          {/* nhãn trạng thái TRƯỚC / SAU */}
          <div style={{ position: "absolute", left: CL, top: CT - 70, display: "flex", gap: 14, fontFamily: MONO, fontSize: 30, letterSpacing: "0.1em" }}>
            <span style={{ padding: "4px 14px", borderRadius: 999, background: pLau < 0.5 ? M.muc : hexA(M.muc, 0.12), color: pLau < 0.5 ? M.nen : hexA(M.muc, 0.5), opacity: nhip(f - 10, fps, "vao") }}>TRƯỚC</span>
            <span style={{ padding: "4px 14px", borderRadius: 999, background: pLau >= 0.5 ? M.nhan : hexA(M.muc, 0.12), color: pLau >= 0.5 ? M.nen : hexA(M.muc, 0.5), opacity: nhip(f - 14, fps, "vao"), transform: `scale(${pLau >= 0.5 ? 0.9 + 0.1 * lo(f, fps, LAU[0] + 11, 10) : 1})` }}>SAU</span>
          </div>
          <NhanBy so={1} ten={truoc.ten} phu={truoc.phu} vx={CL + CW - 150} vy={CT + 90 + (truoc.dong.length - 1) * 74 + 50} x={CL + CW - 190} y={CT + 760} ben="trai" batDau={40} co={44} an={1 - interpolate(f, [LAU[0] - 4, LAU[0] + 4], [0, 1], clamp)} />
          <NhanBy so={2} ten={sau.ten} phu={sau.phu} vx={CL + VL + VW * 0.62} vy={CT + VT + VH + 27} x={CL + VL + VW * 0.62} y={CT + CH + 90} ben="trai" batDau={LAU[1] + 4} co={44} />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: anChu }}>
        <div style={{ position: "absolute", top: 150, left: 80, fontFamily: MONO, fontSize: 30, letterSpacing: "0.12em", color: M.nhan, opacity: nhip(f - 2, fps, "vao") }}>{nhan}</div>
        <ChuThan chu={cauDan} co={48} batDau={6} mau={M.muc} style={{ position: "absolute", top: 206, left: 80 }} />
        {f >= LAU[1] - 2 ? (
          <ChuTieuDe chu={chot} co={170} nghieng batDau={LAU[1] - 2} mau={M.nhan} style={{ position: "absolute", top: 290, left: 74, whiteSpace: "nowrap" }} />
        ) : (
          <div style={{ position: "absolute", top: 300, left: 80, width: 600 * (1 - sauLau), height: 2, background: hexA(M.muc, 0.2) }} />
        )}
      </AbsoluteFill>
      <Grain />
      <AbsoluteFill style={{ opacity: 1 - pP }}>
        <Vignette />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
