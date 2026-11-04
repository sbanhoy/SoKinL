import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface BarCompareProps {
  badge?: string;
  title?: string;
  sub?: string;
  label6?: string;
  num6?: string;
  unit?: string;
  note6?: string;
  label7?: string;
  num7?: string;
  note7?: string;
  hlBadge?: string;
  hlTitle?: string;
  hlDesc?: string;
}

export const defaultProps: BarCompareProps = {
  badge: "BĂNG THÔNG KÊNH",
  title: "160 MHz vs 320 MHz",
  sub: "Wi-Fi 7 mở rộng kênh truyền gấp đôi Wi-Fi 6",
  label6: "Wi-Fi 6 (Chuẩn cũ)",
  num6: "160",
  unit: " MHz",
  note6: "Kênh tối đa 160 MHz · 802.11ax",
  label7: "Wi-Fi 7 (Thế hệ mới)",
  num7: "320",
  note7: "Kênh siêu rộng 320 MHz · 802.11be",
  hlBadge: "×2 LẦN",
  hlTitle: "Băng thông mở rộng 100%",
  hlDesc: "Kênh rộng hơn đồng nghĩa đường cao tốc thông thoáng gấp đôi"
};

export function renderBarCompare(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: BarCompareProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const target6 = parseFloat(p.num6 || "160");
  const target7 = parseFloat(p.num7 || "320");
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="bars-container">
        <div class="sec-header">
          <span class="badge badge-mint">${p.badge}</span>
          <h2 class="title">${p.title}</h2>
          <div class="sub">${p.sub}</div>
        </div>

        <div class="compare-box">
          <div class="bar-group group-wifi6">
            <div class="bar-info">
              <span class="bar-label">${p.label6}</span>
              <span class="bar-num num-6">0 ${p.unit ? p.unit.trim() : ''}</span>
            </div>
            <div class="track">
              <div class="fill fill-6"></div>
            </div>
            <div class="bar-note">${p.note6}</div>
          </div>

          <div class="bar-group group-wifi7">
            <div class="bar-info">
              <span class="bar-label">${p.label7}</span>
              <span class="bar-num num-7">0 ${p.unit ? p.unit.trim() : ''}</span>
            </div>
            <div class="track track-7">
              <div class="fill fill-7"></div>
            </div>
            <div class="bar-note mint">${p.note7}</div>
          </div>
        </div>

        <div class="highlight-card">
          <div class="hl-badge">${p.hlBadge}</div>
          <div class="hl-text">
            <div class="hl-title">${p.hlTitle}</div>
            <div class="hl-desc">${p.hlDesc}</div>
          </div>
        </div>
      </div>
    `,
    css: `
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, ${tokens.colors.bgTeal} 0%, ${tokens.colors.bgDark} 75%);
        font-family: ${tokens.typography.fontFamily};
        color: ${tokens.colors.text};
        box-sizing: border-box;
      }
      .bars-container {
        position: absolute;
        inset: 0;
        padding: 240px 70px 380px 70px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
      }
      .sec-header {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        margin-bottom: 50px;
        opacity: 0;
        transform: translateY(-20px);
      }
      .badge {
        padding: 10px 24px;
        border-radius: 999px;
        font-size: 26px;
        font-weight: 700;
        letter-spacing: 1px;
        text-transform: uppercase;
        margin-bottom: 24px;
      }
      .badge-mint {
        background: ${tokens.colors.badgeMintBg};
        color: ${tokens.colors.primary};
        border: 2px solid ${tokens.colors.borderPrimary};
      }
      .title {
        font-size: 64px;
        font-weight: 800;
        line-height: 1.25;
        letter-spacing: -1px;
        color: #ffffff;
        margin: 0 0 16px 0;
        text-shadow: 0 4px 20px rgba(0,0,0,0.6);
      }
      .sub { font-size: 31px; color: ${tokens.colors.textMuted}; max-width: 820px; }
      .compare-box {
        width: 100%;
        max-width: 920px;
        display: flex;
        flex-direction: column;
        gap: 36px;
        background: ${tokens.colors.cardBg};
        padding: 44px 44px;
        border-radius: 28px;
        border: 1px solid ${tokens.colors.borderMuted};
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        margin-bottom: 36px;
      }
      .bar-group { display: flex; flex-direction: column; gap: 14px; opacity: 0; transform: translateY(30px); }
      .bar-info { display: flex; justify-content: space-between; align-items: baseline; }
      .bar-label { font-size: 32px; font-weight: 700; color: #ffffff; }
      .bar-num { font-size: 44px; font-weight: 800; color: #ffffff; }
      .num-7 { color: ${tokens.colors.primary}; text-shadow: 0 0 20px ${tokens.colors.glowPrimary}; }
      .track {
        width: 100%;
        height: 48px;
        background: rgba(255,255,255,0.06);
        border-radius: 24px;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,0.1);
        position: relative;
      }
      .fill {
        height: 100%;
        border-radius: 24px;
        transform-origin: left center;
        transform: scaleX(0);
      }
      .fill-6 { width: 50%; background: linear-gradient(90deg, #3a6073, #3a7bd5); }
      .fill-7 {
        width: 100%;
        background: linear-gradient(90deg, #264a40, ${tokens.colors.primary});
        box-shadow: 0 0 30px ${tokens.colors.glowPrimary};
      }
      .bar-note { font-size: 29px; color: ${tokens.colors.textMuted}; font-weight: 500; }
      .bar-note.mint { color: ${tokens.colors.primary}; font-weight: 600; }
      .highlight-card {
        width: 100%;
        max-width: 920px;
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 24px 32px;
        border-radius: 20px;
        background: rgba(255, 194, 26, 0.08);
        border: 2px solid ${tokens.colors.borderAccent};
        opacity: 0;
        transform: translateY(30px);
      }
      .hl-badge {
        padding: 12px 20px;
        border-radius: 14px;
        background: ${tokens.colors.accent};
        color: #0b1a24;
        font-size: 30px;
        font-weight: 900;
        letter-spacing: 0.5px;
      }
      .hl-text { display: flex; flex-direction: column; gap: 4px; }
      .hl-title { font-size: 30px; font-weight: 700; color: #ffffff; }
      .hl-desc { font-size: 25px; color: ${tokens.colors.textMuted}; }
    `,
    setup: `
      const rootEl = root;
      const secHeader = rootEl.querySelector('.sec-header');
      const group6 = rootEl.querySelector('.group-wifi6');
      const group7 = rootEl.querySelector('.group-wifi7');
      const fill6 = rootEl.querySelector('.fill-6');
      const fill7 = rootEl.querySelector('.fill-7');
      const num6 = rootEl.querySelector('.num-6');
      const num7 = rootEl.querySelector('.num-7');
      const hlCard = rootEl.querySelector('.highlight-card');
      const unit = "${p.unit}".trim();
      const val6 = ${target6};
      const val7 = ${target7};
      const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',')) + ' ' + unit;

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

      return (frame) => {
        const pHdr = Math.min(1, Math.max(0, frame / 18));
        secHeader.style.opacity = pHdr.toString();
        secHeader.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pHdr))) + 'px)';

        const pG6 = Math.min(1, Math.max(0, (frame - 10) / 22));
        group6.style.opacity = pG6.toString();
        group6.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pG6))) + 'px)';

        const pFill6 = Math.min(1, Math.max(0, (frame - 15) / 30));
        fill6.style.transform = 'scaleX(' + easeOutCubic(pFill6) + ')';
        const v6 = pFill6 >= 1 ? val6 : (Number.isInteger(val6) ? Math.floor(val6 * easeOutCubic(pFill6)) : +(val6 * easeOutCubic(pFill6)).toFixed(1));
        num6.textContent = fmt(v6);

        const pG7 = Math.min(1, Math.max(0, (frame - 35) / 22));
        group7.style.opacity = pG7.toString();
        group7.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pG7))) + 'px)';

        const pFill7 = Math.min(1, Math.max(0, (frame - 40) / 35));
        fill7.style.transform = 'scaleX(' + easeOutCubic(pFill7) + ')';
        const v7 = pFill7 >= 1 ? val7 : (Number.isInteger(val7) ? Math.floor(val7 * easeOutCubic(pFill7)) : +(val7 * easeOutCubic(pFill7)).toFixed(1));
        num7.textContent = fmt(v7);

        const pHl = Math.min(1, Math.max(0, (frame - 70) / 24));
        hlCard.style.opacity = pHl.toString();
        hlCard.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pHl))) + 'px)';
      };
    `
  });

  return sealVisualTrack({
    id: "bar-compare-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "bar-compare-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "bar-compare-visual",
        kind: "program",
        order: 0,
        program,
        style: [
          { name: "position", value: "absolute" },
          { name: "left", value: `${within.xPx}px` },
          { name: "top", value: `${within.yPx}px` },
          { name: "width", value: `${within.widthPx}px` },
          { name: "height", value: `${within.heightPx}px` }
        ]
      }]
    }]
  });
}
