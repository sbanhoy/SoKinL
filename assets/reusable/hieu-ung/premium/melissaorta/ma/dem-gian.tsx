// Đọc mức giãn chữ đang dùng thật trên màn của mọi cảnh mẫu (in ra log), để so với số đo gốc. Dùng: anh-tinh.mjs dem-gian.tsx dem-gian 0
import "./gom-nhom";
import "./nhom/khoi-tram.xem"; import "./nhom/dao-mau.xem"; import "./nhom/vat-dong.xem"; import "./nhom/khoa-dong-a.xem"; import "./nhom/khoa-dong-b.xem";
import "./nhom/khoi-dau-a.xem"; import "./nhom/khoi-dau-b.xem"; import "./nhom/neon-ruot-a.xem"; import "./nhom/neon-ruot-b.xem"; import "./nhom/kien-truc-a.xem";
import "./nhom/kien-truc-b.xem"; import "./nhom/the-ket-a.xem"; import "./nhom/the-ket-b.xem"; import "./nhom/dong-rieng-a.xem"; import "./nhom/dong-rieng-b.xem";
import React, { useEffect, useRef } from "react";
import { Composition, Sequence, continueRender, delayRender, registerRoot } from "remotion";
import { CuonThu, KHO_CANH } from "./khung-thu";
import { CANH as CU, DAI_CANH, MauMelissa } from "./Mau";
import { CANH_THEM as THEM, MauThem } from "./MauThem";

const doc = (ten: string, goc: Element) => {
  const ra = new Map<string, string[]>();
  for (const e of Array.from(goc.querySelectorAll("span,div,text,tspan"))) {
    const s = Array.from(e.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent ?? "").join("").trim();
    if (!s || s.includes(ten)) continue;
    const c = getComputedStyle(e); const co = parseFloat(c.fontSize);
    const k = [c.fontFamily, c.fontWeight, c.fontStyle, c.letterSpacing === "normal" ? 0 : (parseFloat(c.letterSpacing) / co).toFixed(3)].join("|");
    ra.set(k, [...(ra.get(k) ?? []), s]);
  }
  console.log("GIAN " + JSON.stringify({ ten, chu: [...ra].map(([k, v]) => [k, [...new Set(v)].join(" ").slice(0, 40)]) }));
};
const TAT: Array<[string, React.ReactNode]> = [
  ...KHO_CANH.map((c, i): [string, React.ReactNode] => [c.ten, <Sequence from={-(i * 90 + 45)}><CuonThu canh={KHO_CANH} /></Sequence>]),
  ...CU.map((c, i): [string, React.ReactNode] => [c.ten, <Sequence from={-(i * DAI_CANH + 45)}><MauMelissa /></Sequence>]),
  ...THEM.map((c, i): [string, React.ReactNode] => [c.ten, <Sequence from={-(i * DAI_CANH + 45)}><MauThem /></Sequence>]),
];
/** Dựng mọi cảnh cùng lúc trên một khung rồi đọc một lần: đọc từng khung thì trang bị kẹt ở cảnh đầu. */
const Dem: React.FC = () => {
  const o = useRef<HTMLDivElement>(null);
  useEffect(() => { const c = delayRender("đọc giãn chữ"); const t = setTimeout(() => { Array.from(o.current?.children ?? []).forEach((e, i) => doc(TAT[i][0], e)); continueRender(c); }, 12000); return () => clearTimeout(t); }, []);
  return <div ref={o}>{TAT.map(([ten, n], i) => <div key={ten + i} style={{ position: "absolute", width: 1080, height: 1920 }}>{n}</div>)}</div>;
};
registerRoot(() => <Composition id="dem-gian" component={Dem} durationInFrames={1} fps={30} width={1080} height={1920} />);
