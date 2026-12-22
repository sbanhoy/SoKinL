// the.tsx: các màn chữ trên giấy kem (hệ tap50): hook đè footage, cảnh TUỲ CHỌN vị trí/số liệu, thẻ kết.
// Cảnh tuỳ chọn giữ «cái hay» của kit Review nhà cũ: bố cục báo chí, số lớn, đường kẻ mảnh, mỗi số có nguồn + ngày.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ChuThan, ChuTieuDe, NenChatLieu, TOKEN, hexA, nhip } from "./he-thong";
import { DauTick } from "./phu";
import type { SoLieu, TourProps, ViTri } from "./kieu";

const M = TOKEN.mau;
const MONO = TOKEN.chu.nhan.family;
const THAN = TOKEN.chu.than.family;
const kicker = (chu: string, batDau: number, co = 36) => (
  <ChuThan chu={chu} co={co} dam={700} batDau={batDau} mau={M.nhan} style={{ fontFamily: MONO, letterSpacing: "0.08em", textTransform: "uppercase" }} />
);

export const Hook: React.FC<{ hook: TourProps["hook"]; dai: number }> = ({ hook, dai }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ra = nhip(f - (dai - 10), fps, "ra", 300);
  return (
    <AbsoluteFill style={{ opacity: 1 - ra }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${hexA(M.nen, 0.95)} 0%, ${hexA(M.nen, 0.8)} 22%, ${hexA(M.nen, 0)} 38%)` }} />
      <div style={{ position: "absolute", left: 76, top: 190, right: 76 }}>
        {kicker(hook.kicker, 2, 40)}
        <ChuTieuDe chu={hook.ten} co={hook.ten.length > 13 ? 160 : 210} batDau={8} style={{ marginTop: 14 }} />
        {hook.phu ? <ChuThan chu={hook.phu} co={52} dam={500} batDau={22} style={{ marginTop: 18 }} /> : null}
      </div>
    </AbsoluteFill>
  );
};

/** Giấy kem trượt từ dưới lên, nhoè lúc chạy (dùng chung cho cảnh tuỳ chọn + thẻ kết). */
const GiayTruot: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = nhip(f, fps, "vao", 380);
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - p) * 1920}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 16}px)` : undefined }}>
      <NenChatLieu />
      {children}
    </AbsoluteFill>
  );
};

const Ke: React.FC<{ batDau: number; mt?: number }> = ({ batDau, mt = 34 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <div style={{ height: 3, background: M.muc, marginTop: mt, width: `${nhip(f - batDau, fps, "vao", 500) * 100}%` }} />;
};

const Nguon: React.FC<{ chu: string; batDau: number }> = ({ chu, batDau }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <div style={{ position: "absolute", left: 86, right: 86, bottom: 150, fontFamily: MONO, fontSize: 28, lineHeight: 1.35, color: hexA(M.muc, 0.62), opacity: nhip(f - batDau, fps, "vao", 300) }}>{chu}</div>;
};

/** Tuỳ chọn: quãng đường thật (km/phút từ OSRM qua tools/house-review/geo.mjs). Không có nguồn → không chiếu. */
export const ViTriView: React.FC<{ v: ViTri; ten: string }> = ({ v, ten }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <GiayTruot>
      <div style={{ position: "absolute", left: 86, top: 230, right: 86 }}>
        {kicker(`Từ ${ten}`, 8, 34)}
        <ChuTieuDe chu={v.tieuDe} co={150} batDau={12} style={{ marginTop: 16 }} />
        <Ke batDau={22} />
        {v.diem.slice(0, 6).map((d, i) => {
          const pi = nhip(f - (30 + i * 9), fps, "vao", 260);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `2px solid ${hexA(M.muc, 0.18)}`, padding: "46px 0 38px", opacity: pi, transform: `translateX(${(1 - pi) * 40}px)` }}>
              <div style={{ fontFamily: THAN, fontWeight: 500, fontSize: 54, lineHeight: 1.15, color: M.muc, maxWidth: 470 }}>{d.ten}</div>
              <div style={{ fontFamily: TOKEN.chu.tieuDe.family, fontSize: 132, color: M.muc, lineHeight: 1, whiteSpace: "nowrap" }}>
                {d.km.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}<span style={{ fontFamily: MONO, fontSize: 32, color: M.nhan }}> KM</span><div style={{ fontFamily: MONO, fontSize: 32, color: hexA(M.muc, 0.7), textAlign: "right", marginTop: 6 }}>{d.phut} PHÚT</div>
              </div>
            </div>
          );
        })}
      </div>
      <Nguon chu={`Nguồn: ${v.nguon}, truy cập ${v.ngay}. Đường bộ, không phải chim bay.`} batDau={40} />
    </GiayTruot>
  );
};

/** Tuỳ chọn: số liệu/giá. Mỗi dòng có nguồn + ngày; dòng giá ghi «tham khảo» + tháng (lich.ts lọc trước). */
export const SoLieuView: React.FC<{ s: SoLieu; ten: string }> = ({ s, ten }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nguon = [...new Set(s.dong.map((d) => `${d.nguon} (${d.ngay})`))].join(" · ");
  return (
    <GiayTruot>
      <div style={{ position: "absolute", left: 86, top: 230, right: 86 }}>
        {kicker(ten, 8, 34)}
        <ChuTieuDe chu={s.tieuDe} co={150} batDau={12} style={{ marginTop: 16 }} />
        <Ke batDau={22} />
        {s.dong.slice(0, 4).map((d, i) => {
          const pi = nhip(f - (30 + i * 10), fps, "vao", 260);
          return (
            <div key={i} style={{ borderBottom: `2px solid ${hexA(M.muc, 0.18)}`, padding: "44px 0 36px", opacity: pi, transform: `translateY(${(1 - pi) * 24}px)` }}>
              <div style={{ fontFamily: TOKEN.chu.tieuDe.family, fontSize: 220, lineHeight: 0.9, color: M.muc }}>
                {d.giaTri}{d.donVi ? <span style={{ fontFamily: MONO, fontSize: 48, color: M.nhan }}> {d.donVi}</span> : null}
              </div>
              <div style={{ fontFamily: THAN, fontWeight: 500, fontSize: 50, color: hexA(M.muc, 0.85), marginTop: 10 }}>{d.gia && d.thang ? `${d.nhan}, ${d.thang}` : d.nhan}</div>
            </div>
          );
        })}
      </div>
      <Nguon chu={`Nguồn: ${nguon}`} batDau={44} />
    </GiayTruot>
  );
};

export const Ket: React.FC<{ ket: TourProps["ket"] }> = ({ ket }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ds = ket.ds.slice(0, 7);
  const sauDs = 30 + ds.length * 7 + 7;
  const cao = ds.length > 6 ? 112 : 124;
  return (
    <GiayTruot>
      <div style={{ position: "absolute", left: 86, top: 230, right: 86 }}>
        {kicker(ket.kicker, 8, 34)}
        <ChuTieuDe chu={ket.ten} co={ket.ten.length > 13 ? 150 : 200} batDau={12} style={{ marginTop: 16 }} />
        <Ke batDau={22} />
        <div style={{ marginTop: 44 }}>
          {ds.map((t, i) => {
            const b = 30 + i * 7;
            const pi = nhip(f - b, fps, "vao", 260);
            return (
              <div key={i} style={{ position: "relative", height: cao, opacity: pi, transform: `translateX(${(1 - pi) * 40}px)` }}>
                <DauTick x={0} y={16} co={50} p={nhip(f - b - 4, fps, "vao", 260)} />
                <div style={{ position: "absolute", left: 84, top: 12, fontFamily: THAN, fontWeight: 500, fontSize: 54, color: M.muc, whiteSpace: "nowrap" }}>{t}</div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 40 }}>
          <ChuThan chu={ket.cta} co={58} dam={800} batDau={sauDs} mau={M.nhan} />
        </div>
        {ket.lienHe ? (
          <div style={{ marginTop: 34, display: "inline-block", padding: "18px 30px", background: M.muc, borderRadius: 10, opacity: nhip(f - sauDs - 10, fps, "vao", 300), transform: `translateY(${(1 - nhip(f - sauDs - 10, fps, "vao", 300)) * 24}px)` }}>
            <div style={{ fontFamily: MONO, fontSize: 34, letterSpacing: "0.08em", color: hexA(M.nen, 0.75), textTransform: "uppercase" }}>{ket.lienHe.nhan}</div>
            <div style={{ fontFamily: THAN, fontWeight: 800, fontSize: 84, color: M.nen, letterSpacing: "0.02em", lineHeight: 1.1 }}>{ket.lienHe.so}</div>
          </div>
        ) : null}
      </div>
    </GiayTruot>
  );
};

/** Khung thẻ kết mà CTA bắt đầu vào (Tieng dùng để đặt tiếng «ding»). */
export const ketCtaKhung = (ket: TourProps["ket"]) => 30 + Math.min(7, ket.ds.length) * 7 + 7;
