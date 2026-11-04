import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface HookProps {
  badge1?: string;
  badge2?: string;
  line1?: string;
  statNumber?: string;
  line2?: string;
  card1Title?: string;
  card1Desc?: string;
  card2Title?: string;
  card2Desc?: string;
}

export const defaultProps: HookProps = {
  badge1: "TECH BRIEF",
  badge2: "Wi-Fi 7 (802.11be)",
  line1: "Wi-Fi 7 nhanh gấp",
  statNumber: "2,4×",
  line2: "lần Wi-Fi 6?",
  card1Title: "Đó là con số lý thuyết",
  card1Desc: "Băng thông tối đa trên giấy",
  card2Title: "Còn thực tế thì sao?",
  card2Desc: "Cùng phân tích các nâng cấp"
};

export function renderHook(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: HookProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="hook-container">
        <div class="tag-row">
          <span class="badge badge-mint">${p.badge1}</span>
          <span class="badge badge-yellow">${p.badge2}</span>
        </div>
        <div class="hook-headline">
          <div class="line line-1">${p.line1}</div>
          <div class="stat-box">
            <span class="stat-number">${p.statNumber}</span>
            <div class="stat-underline"></div>
          </div>
          <div class="line line-2">${p.line2}</div>
        </div>
        <div class="cards-area">
          <div class="card card-theory">
            <span class="card-icon">⚡</span>
            <div class="card-text">
              <span class="card-title">${p.card1Title}</span>
              <span class="card-desc">${p.card1Desc}</span>
            </div>
          </div>
          <div class="card card-reality">
            <span class="card-icon">❓</span>
            <div class="card-text">
              <span class="card-title">${p.card2Title}</span>
              <span class="card-desc">${p.card2Desc}</span>
            </div>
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
      .hook-container {
        position: absolute;
        inset: 0;
        padding: 240px 70px 380px 70px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
      }
      .tag-row {
        display: flex;
        gap: 16px;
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
      }
      .badge-mint {
        background: ${tokens.colors.badgeMintBg};
        color: ${tokens.colors.primary};
        border: 2px solid ${tokens.colors.borderPrimary};
      }
      .badge-yellow {
        background: ${tokens.colors.badgeAccentBg};
        color: ${tokens.colors.accent};
        border: 2px solid ${tokens.colors.borderAccent};
      }
      .hook-headline {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        margin-bottom: 48px;
      }
      .line {
        font-size: 68px;
        font-weight: 800;
        line-height: 1.25;
        letter-spacing: -1px;
        color: #ffffff;
        text-shadow: 0 4px 20px rgba(0,0,0,0.6);
      }
      .line-1 { opacity: 0; transform: translateY(-20px); }
      .line-2 { opacity: 0; transform: translateY(20px); }
      .stat-box {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        margin: 12px 0;
        opacity: 0;
        transform: scale(0.6);
      }
      .stat-number {
        font-size: 190px;
        font-weight: 900;
        line-height: 0.95;
        color: ${tokens.colors.accent};
        text-shadow: 0 0 50px ${tokens.colors.glowAccent}, 0 8px 30px rgba(0,0,0,0.8);
        letter-spacing: -3px;
      }
      .stat-underline {
        width: 440px;
        height: 10px;
        background: linear-gradient(90deg, transparent, ${tokens.colors.accent}, ${tokens.colors.primary}, transparent);
        border-radius: 5px;
        margin-top: 14px;
        transform: scaleX(0);
        box-shadow: 0 0 20px ${tokens.colors.glowAccent};
      }
      .cards-area {
        width: 100%;
        max-width: 900px;
        display: flex;
        flex-direction: column;
        gap: 24px;
      }
      .card {
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 26px 36px;
        border-radius: 24px;
        background: ${tokens.colors.cardBg};
        backdrop-filter: blur(20px);
        box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        opacity: 0;
        transform: translateY(40px);
      }
      .card-theory { border: 2px solid ${tokens.colors.borderAccent}; }
      .card-reality { border: 2px solid ${tokens.colors.borderPrimary}; }
      .card-icon {
        font-size: 46px;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 70px;
        height: 70px;
        border-radius: 18px;
        background: rgba(255,255,255,0.06);
      }
      .card-text { display: flex; flex-direction: column; gap: 6px; }
      .card-title { font-size: 34px; font-weight: 700; color: #ffffff; }
      .card-desc { font-size: 24px; color: ${tokens.colors.textMuted}; }
    `,
    setup: `
      const rootEl = root;
      const tagRow = rootEl.querySelector('.tag-row');
      const line1 = rootEl.querySelector('.line-1');
      const line2 = rootEl.querySelector('.line-2');
      const statBox = rootEl.querySelector('.stat-box');
      const underline = rootEl.querySelector('.stat-underline');
      const cardTheory = rootEl.querySelector('.card-theory');
      const cardReality = rootEl.querySelector('.card-reality');
      const durationSec = ${durationSec};
      const durationFrames = ${durationFrames};

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
      function easeOutBack(x) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
      }

      return (frame) => {
        const t = frame / 30.0;
        const progress = Math.min(1.0, Math.max(0.0, frame / durationFrames));

        const pTag = Math.min(1, Math.max(0, frame / 18));
        tagRow.style.opacity = pTag.toString();
        tagRow.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pTag))) + 'px)';

        const pLine1 = Math.min(1, Math.max(0, (frame - 6) / 20));
        line1.style.opacity = pLine1.toString();
        line1.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pLine1))) + 'px)';

        const pStat = Math.min(1, Math.max(0, (frame - 18) / 26));
        statBox.style.opacity = pStat.toString();
        const scale = 0.6 + 0.4 * easeOutBack(pStat);
        statBox.style.transform = 'scale(' + scale + ')';

        const pUnder = Math.min(1, Math.max(0, (frame - 32) / 26));
        underline.style.transform = 'scaleX(' + easeOutCubic(pUnder) + ')';

        const pLine2 = Math.min(1, Math.max(0, (frame - 38) / 24));
        line2.style.opacity = pLine2.toString();
        line2.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(pLine2))) + 'px)';

        const pC1 = Math.min(1, Math.max(0, (frame - 70) / 26));
        cardTheory.style.opacity = pC1.toString();
        cardTheory.style.transform = 'translateY(' + (40 * (1 - easeOutCubic(pC1))) + 'px)';

        const pC2 = Math.min(1, Math.max(0, (frame - 105) / 26));
        cardReality.style.opacity = pC2.toString();
        cardReality.style.transform = 'translateY(' + (40 * (1 - easeOutCubic(pC2))) + 'px)';
      };
    `
  });

  return sealVisualTrack({
    id: "hook-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "hook-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "hook-visual",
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
