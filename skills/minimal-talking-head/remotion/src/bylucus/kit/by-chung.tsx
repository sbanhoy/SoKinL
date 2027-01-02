// by-chung.tsx: mảnh chung cho 7 kiểu kit @bylucus (Task 6 đợt 1B). Không màu/easing riêng: lấy từ he-thong.tsx.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TOKEN, TenTheme, hexA, mauTheo, msToF, nhip } from "./he-thong";
import { ARoll, clamp, lo } from "./dot1-chung";

/**
 * Phép chiếu đúng như CSS: phần tử gốc ở (cx, cy), `perspective: P`,
 * transform = `rotateX(rx) rotateZ(rz)` áp lên điểm (x, y, z) (y xuống, z về phía người xem).
 * Dùng để nhãn màn hình bám đúng điểm trong cảnh 3D.
 */
export function chieu(x: number, y: number, z: number, o: { rx: number; rz: number; P: number; cx: number; cy: number; s?: number }): [number, number] {
  const s = o.s ?? 1;
  const a = (o.rz * Math.PI) / 180;
  const b = (o.rx * Math.PI) / 180;
  const x1 = (x * Math.cos(a) - y * Math.sin(a)) * s;
  const y1 = (x * Math.sin(a) + y * Math.cos(a)) * s;
  const z1 = z * s;
  const y2 = y1 * Math.cos(b) - z1 * Math.sin(b);
  const z2 = y1 * Math.sin(b) + z1 * Math.cos(b);
  const k = o.P / (o.P - z2);
  return [o.cx + x1 * k, o.cy + y2 * k];
}

/**
 * Nhãn kit bylucus (B4 + D2): chấm 8 px ở vật → đường gãy 2 px vẽ dần → thẻ số (nền nhấn) + tên đậm + dòng mono nhỏ.
 * `ben`: thẻ nằm bên phải hay trái điểm gãy (x, y). `scrim` thêm nền mờ khi đặt trên footage sáng (bài học GEM v4).
 */
export const NhanBy: React.FC<{
  so: number; ten: string; phu?: string; vx: number; vy: number; x: number; y: number;
  ben?: "phai" | "trai"; batDau?: number; theme?: TenTheme; co?: number; scrim?: boolean; an?: number;
}> = ({ so, ten, phu, vx, vy, x, y, ben = "phai", batDau = 0, theme = "dem", co = 40, scrim, an = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = mauTheo(theme);
  const d = TOKEN.dauTay.nhan;
  const pD = nhip(f - batDau, fps, "vao", d.sang);
  const s = lo(f, fps, batDau + msToF(d.sang * 0.6, fps), 12);
  if (f < batDau || an <= 0) return null;
  const dx = ben === "phai" ? 1 : -1;
  const ex = x + dx * 36;
  const dai = Math.hypot(x - vx, y - vy) + 36;
  const n = TOKEN.chu.nhan;
  const xamDen = Math.min(1, s);
  return (
    <AbsoluteFill style={{ opacity: an, pointerEvents: "none" }}>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
        <circle cx={vx} cy={vy} r={(d.cham / 2) * Math.min(1, pD * 2)} fill={m.nhan} />
        <circle cx={vx} cy={vy} r={d.cham * (0.6 + pD)} fill="none" stroke={m.nhan} strokeWidth={1.5} opacity={1 - pD} />
        <polyline points={`${vx},${vy} ${x},${y} ${ex},${y}`} fill="none" stroke={m.muc} strokeWidth={d.duongDan} strokeDasharray={dai} strokeDashoffset={dai * (1 - pD)} />
      </svg>
      <div style={{
        position: "absolute", top: y - co * 0.72, whiteSpace: "nowrap",
        left: ben === "phai" ? ex + 12 : undefined, right: ben === "trai" ? 1080 - ex + 12 : undefined,
        textAlign: ben === "phai" ? "left" : "right",
        opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 22 * dx}px)`,
        padding: scrim ? "8px 14px 10px" : 0, margin: scrim ? "-8px -14px" : 0, borderRadius: 6,
        background: scrim ? hexA(m.nen, 0.62) : undefined,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexDirection: ben === "phai" ? "row" : "row-reverse" }}>
          <span style={{ fontFamily: n.family, fontWeight: n.dam, fontSize: n.coMin, color: m.nen, background: m.nhan, padding: "1px 8px", borderRadius: 4 }}>{String(so).padStart(2, "0")}</span>
          <span style={{ fontFamily: TOKEN.chu.than.family, fontWeight: TOKEN.chu.than.rat, fontSize: co, lineHeight: 1.1,
            color: `color-mix(in srgb, ${m.muc} ${Math.round(xamDen * 100)}%, ${hexA(m.muc, 0.35)})` }}>{ten}</span>
        </div>
        {phu ? <div style={{ fontFamily: n.family, fontWeight: n.dam, fontSize: n.coMin, letterSpacing: `${n.tracking}em`, color: hexA(m.muc, 0.62), marginTop: 6 }}>{phu}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

/** Chấm đập: vòng loang mỗi `chuKy` khung từ `batDau`. */
export const NhipDap: React.FC<{ x: number; y: number; batDau: number; theme?: TenTheme; r?: number; chuKy?: number }> = ({ x, y, batDau, theme = "dem", r = 9, chuKy = 24 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < batDau) return null;
  const m = mauTheo(theme);
  const t = ((f - batDau) % chuKy) / chuKy;
  const s = lo(f, fps, batDau, 11);
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
      <circle cx={x} cy={y} r={r + t * 46} fill="none" stroke={m.nhan} strokeWidth={2.5} opacity={1 - t} />
      <circle cx={x} cy={y} r={r * s} fill={m.nhan} />
      <circle cx={x} cy={y} r={r * 0.38 * s} fill={m.nen} />
    </svg>
  );
};

/** Mở A-roll từ một điểm (ống kính, chấm cuối tuyến): vòng tròn lớn dần có viền nhấn, p 0..1. */
export const MoARoll: React.FC<{ cx: number; cy: number; p: number; tu: number; theme?: TenTheme }> = ({ cx, cy, p, tu, theme = "dem" }) => {
  const f = useCurrentFrame();
  if (p <= 0) return null;
  const R = Math.hypot(Math.max(cx, 1080 - cx), Math.max(cy, 1920 - cy)) * 1.02;
  const r = R * p;
  const m = mauTheo(theme);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)` }}>
        {/* mặt người (540, 980) nằm ở tâm vòng khi vòng còn nhỏ, rồi trượt về đúng chỗ 1:1 khi p = 1 */}
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${(cx + (540 - cx) * p) - 540 * (0.32 + 0.68 * p)}px, ${(cy + (980 - cy) * p) - 980 * (0.32 + 0.68 * p)}px) scale(${0.32 + 0.68 * p})` }}>
          <ARoll tu={tu} f={f} />
        </AbsoluteFill>
      </AbsoluteFill>
      {p < 1 ? (
        <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={m.nhan} strokeWidth={6 * (1 - p) + 1} opacity={1 - p * 0.6} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** Đếm số có vượt nhẹ (B3) rồi về đúng giá trị; trả số đã làm tròn `le` chữ số thập phân. */
export function demSo(f: number, fps: number, batDau: number, giaTri: number, le = 0): number {
  const p = interpolate(lo(f, fps, batDau, 14), [0, 1], [0, 1]);
  const v = giaTri * Math.min(1.02, p);
  const k = 10 ** le;
  return Math.round(Math.min(v, f > batDau + fps ? giaTri : v) * k) / k;
}
export const soVN = (v: number, le = 0) => v.toLocaleString("vi-VN", { minimumFractionDigits: le, maximumFractionDigits: le });

/** Vệt quét ngang mỏng (HUD, blueprint). */
export const clampAll = clamp;
