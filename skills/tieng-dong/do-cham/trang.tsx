// trang.tsx: chạy trong trình duyệt. window.dung(props, fps, soKhung) rồi window.do_(tu, den) trả mọi mẩu chữ đang thấy ở từng khung.
import React from "react";
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import "DAU_VAO";
import { KHUNG, may } from "remotion";

type Mau = [ma: number, chu: string, x: number, y: number, rong: number, cao: number, duc: number, nhoe: number];
let goc: Root | null = null, Ve: React.FC<Record<string, unknown>> | null = null, props: Record<string, unknown> = {};
const ma = new WeakMap<Element, number>(); let dem = 0;
const loi: string[] = [];
class Hung extends React.Component<{ children?: React.ReactNode }, { e: boolean }> { state = { e: false }; static getDerivedStateFromError() { return { e: true }; } componentDidCatch(e: Error) { loi.push(e.message); } render() { return this.state.e ? null : this.props.children; } }
const veKhung = (f: number) => flushSync(() => goc!.render(<Hung><KHUNG.Provider value={f}>{React.createElement(Ve!, props)}</KHUNG.Provider></Hung>));
const doi = async () => { for (let i = 0; i < 400 && may.cho.size; i++) await new Promise((r) => setTimeout(r, 25)); };

const quet = (): Mau[] => {
  const ra: Mau[] = [], w = document.createTreeWalker(document.getElementById("g")!, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const s = n.textContent!.trim(), cha = n.parentElement!;
    if (!s || cha.closest("svg defs, filter, style, script")) continue;
    let duc = 1, nhoe = 0;
    for (let e: Element | null = cha; e && e.id !== "g"; e = e.parentElement) {
      const c = getComputedStyle(e); duc *= +c.opacity; if (c.visibility === "hidden" || c.display === "none") duc = 0;
      const b = /blur\(([\d.]+)px\)/.exec(c.filter); if (b) nhoe = Math.max(nhoe, +b[1]);
    }
    if (duc < 0.03) continue;
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
    if (r.width < 1 || r.right < 0 || r.left > 1080 || r.bottom < 0 || r.top > 1920) continue;
    if (!ma.has(cha)) ma.set(cha, ++dem);
    ra.push([ma.get(cha)!, s, r.left + r.width / 2, r.top + r.height / 2, r.width, r.height, duc, nhoe].map((v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v)) as Mau);
  }
  return ra;
};
Object.assign(window, {
  dung: async (p: Record<string, unknown>, fps: number, so: number) => {
    const el = (may.goc as unknown as () => React.ReactElement<{ component: React.FC<Record<string, unknown>>; defaultProps: object }>)();
    may.c = { fps, width: 1080, height: 1920, durationInFrames: so }; Ve = el.props.component; props = { ...el.props.defaultProps, ...p }; loi.length = 0;
    goc?.unmount(); goc = createRoot(document.getElementById("g")!);
  },
  do_: async (tu: number, den: number) => {
    veKhung(tu); await doi(); await document.fonts.ready;
    const ra: Mau[][] = [];
    for (let f = tu; f < den; f++) { veKhung(f); if (may.cho.size) { await doi(); veKhung(f); } ra.push(quet()); }
    return { ra, loi: [...new Set(loi)], cho: [...may.cho.values()] };
  },
});
