import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface BigNumberProps {
  badge?: string;
  title?: string;
  sub?: string;
  targetNum?: string;
  unit?: string;
  tag?: string;
  side6Title?: string;
  side6Val?: string;
  mult?: string;
  side7Title?: string;
  side7Val?: string;
}

export const defaultProps: BigNumberProps = {
  badge: "BĂNG THÔNG ĐỈNH",
  title: "Tốc Độ Tối Đa Lý Thuyết",
  sub: "Khi cộng dồn cả 3 kênh tần số cùng lúc",
  targetNum: "23",
  unit: "Gbps",
  tag: "Con số lý thuyết trên giấy",
  side6Title: "Wi-Fi 6",
  side6Val: "9,6 Gbps",
  mult: "×2,4 LẦN",
  side7Title: "Wi-Fi 7",
  side7Val: "23 Gbps"
};

export function renderBigNumber(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: BigNumberProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const target = parseFloat(p.targetNum || "23");
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="bignum-scene">
        <div class="sec-header">
          <span class="badge badge-mint">${p.badge}</span>
          <h2 class="title">${p.title}</h2>
          <div class="sub">${p.sub}</div>
        </div>

        <div class="hero-number-box">
          <div class="number-row">
            <span class="num-digits">0</span>
            <span class="num-unit">${p.unit}</span>
          </div>
          <div class="shine-bar"></div>
          <div class="hero-tag">${p.tag}</div>
        </div>

        <div class="compare-strip">
          <div class="col-side col-6">
            <span class="c-title">${p.side6Title}</span>
            <span class="c-val">${p.side6Val}</span>
          </div>
          <div class="arrow-box">
            <span class="arrow-mult">${p.mult}</span>
            <div class="arrow-line">➔</div>
          </div>
          <div class="col-side col-7">
            <span class="c-title mint">${p.side7Title}</span>
            <span class="c-val mint">${p.side7Val}</span>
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
      .bignum-scene {
        position: absolute;
        inset: 0;
        padding: 240px 60px 380px 60px;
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
        margin-bottom: 40px;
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
        margin-bottom: 20px;
      }
      .badge-mint {
        background: ${tokens.colors.badgeMintBg};
        color: ${tokens.colors.primary};
        border: 2px solid ${tokens.colors.borderPrimary};
      }
      .title {
        font-size: 60px;
        font-weight: 800;
        line-height: 1.25;
        letter-spacing: -1px;
        color: #ffffff;
        margin: 0 0 14px 0;
        text-shadow: 0 4px 20px rgba(0,0,0,0.6);
      }
      .sub { font-size: 26px; color: ${tokens.colors.textMuted}; max-width: 860px; text-align: center; }
      .hero-number-box {
        width: 100%;
        max-width: 920px;
        background: ${tokens.colors.cardBg};
        border-radius: 36px;
        padding: 60px 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
        border: 2px solid ${tokens.colors.borderPrimary};
        box-shadow: 0 30px 60px rgba(0,0,0,0.5), 0 0 50px rgba(82, 214, 164, 0.2);
        margin-bottom: 40px;
        opacity: 0;
        transform: scale(0.85);
      }
      .number-row { display: flex; align-items: baseline; gap: 20px; }
      .num-digits {
        font-size: 200px;
        font-weight: 900;
        color: ${tokens.colors.primary};
        line-height: 0.9;
        letter-spacing: -4px;
        text-shadow: 0 0 50px ${tokens.colors.glowPrimary};
      }
      .num-unit { font-size: 72px; font-weight: 800; color: #ffffff; }
      .shine-bar {
        width: 360px;
        height: 8px;
        background: linear-gradient(90deg, transparent, ${tokens.colors.primary}, transparent);
        border-radius: 4px;
        margin: 24px 0;
        transform: scaleX(0);
      }
      .hero-tag { font-size: 24px; color: ${tokens.colors.textMuted}; text-transform: uppercase; letter-spacing: 2px; font-weight: 700; }
      .compare-strip {
        width: 100%;
        max-width: 920px;
        background: rgba(11, 26, 36, 0.85);
        border-radius: 24px;
        padding: 28px 48px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border: 1px solid rgba(255,255,255,0.1);
        opacity: 0;
        transform: translateY(30px);
      }
      .col-side { display: flex; flex-direction: column; gap: 4px; text-align: center; }
      .c-title { font-size: 24px; color: ${tokens.colors.textMuted}; font-weight: 700; }
      .c-title.mint { color: ${tokens.colors.primary}; }
      .c-val { font-size: 38px; font-weight: 800; color: #ffffff; }
      .c-val.mint { color: ${tokens.colors.primary}; text-shadow: 0 0 20px ${tokens.colors.glowPrimary}; }
      .arrow-box { display: flex; flex-direction: column; align-items: center; gap: 4px; }
      .arrow-mult { background: ${tokens.colors.badgeAccentBg}; color: ${tokens.colors.accent}; border: 1px solid ${tokens.colors.borderAccent}; padding: 4px 16px; border-radius: 999px; font-size: 22px; font-weight: 800; }
      .arrow-line { font-size: 32px; color: ${tokens.colors.accent}; }
    `,
    setup: `
      const rootEl = root;
      const secHeader = rootEl.querySelector('.sec-header');
      const heroBox = rootEl.querySelector('.hero-number-box');
      const numDigits = rootEl.querySelector('.num-digits');
      const shineBar = rootEl.querySelector('.shine-bar');
      const cmpStrip = rootEl.querySelector('.compare-strip');
      const targetVal = ${target};

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
      function easeOutBack(x) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
      }

      return (frame) => {
        const pHdr = Math.min(1, Math.max(0, frame / 18));
        secHeader.style.opacity = pHdr.toString();
        secHeader.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pHdr))) + 'px)';

        const pHero = Math.min(1, Math.max(0, (frame - 15) / 24));
        heroBox.style.opacity = pHero.toString();
        heroBox.style.transform = 'scale(' + (0.85 + 0.15 * easeOutBack(pHero)) + ')';

        const pCount = Math.min(1, Math.max(0, (frame - 20) / 40));
        numDigits.textContent = Math.round(targetVal * easeOutCubic(pCount)).toString();

        const pShine = Math.min(1, Math.max(0, (frame - 35) / 25));
        shineBar.style.transform = 'scaleX(' + easeOutCubic(pShine) + ')';

        const pCmp = Math.min(1, Math.max(0, (frame - 65) / 22));
        cmpStrip.style.opacity = pCmp.toString();
        cmpStrip.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pCmp))) + 'px)';
      };
    `
  });

  return sealVisualTrack({
    id: "big-number-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "big-number-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "big-number-visual",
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
