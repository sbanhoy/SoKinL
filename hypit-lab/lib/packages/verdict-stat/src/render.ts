import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface VerdictStatProps {
  badge?: string;
  bigWord?: string;
  verdict?: string;
  sub?: string;
  example?: string;
  question?: string;
}

export const defaultProps: VerdictStatProps = {
  badge: "THỰC TẾ CẦN BIẾT",
  bigWord: "KHÔNG",
  verdict: "Chỉ nhanh hơn ở đoạn Router ➔ Thiết bị",
  sub: "Gói cước mạng Internet nhà bạn bao nhiêu, tốc độ ra ngoài vẫn là bấy nhiêu.",
  example: ""
};

export function renderVerdictStat(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: VerdictStatProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="verdict-scene">
        <div class="sec-header">
          <span class="badge badge-accent">${p.badge}</span>
        </div>

        <div class="big-word-box">
          <div class="big-word">${p.bigWord}</div>
          <div class="word-subtitle">${p.question || 'Wi-Fi 7 có tự động làm mạng nhanh hơn?'}</div>
        </div>

        <div class="verdict-card">
          <div class="vc-icon">⚠️</div>
          <div class="vc-content">
            <span class="vc-title">${p.verdict}</span>
            <span class="vc-desc">${p.sub}</span>
          </div>
        </div>

        <div class="example-card" style="${p.example ? '' : 'display:none'}">
          <span class="ex-icon">💡</span>
          <span class="ex-text">${p.example || ''}</span>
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
      .verdict-scene {
        position: absolute;
        inset: 0;
        padding: 240px 60px 380px 60px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
      }
      .sec-header { margin-bottom: 24px; opacity: 0; transform: translateY(-20px); }
      .badge {
        padding: 10px 24px;
        border-radius: 999px;
        font-size: 26px;
        font-weight: 700;
        letter-spacing: 1px;
        text-transform: uppercase;
      }
      .badge-accent {
        background: ${tokens.colors.badgeAccentBg};
        color: ${tokens.colors.accent};
        border: 2px solid ${tokens.colors.borderAccent};
      }
      .big-word-box {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 40px;
        opacity: 0;
        transform: scale(0.6);
      }
      .big-word {
        font-size: 160px;
        font-weight: 900;
        color: ${tokens.colors.accent};
        line-height: 1;
        letter-spacing: -2px;
        text-shadow: 0 0 50px ${tokens.colors.glowAccent}, 0 8px 30px rgba(0,0,0,0.8);
      }
      .word-subtitle { font-size: 34px; font-weight: 700; color: #ffffff; margin-top: 10px; text-align: center; }
      .verdict-card {
        width: 100%;
        max-width: 920px;
        background: ${tokens.colors.cardBg};
        border-radius: 28px;
        padding: 32px 36px;
        display: flex;
        align-items: center;
        gap: 28px;
        border: 2px solid ${tokens.colors.borderAccent};
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        margin-bottom: 28px;
        opacity: 0;
        transform: translateY(30px);
      }
      .vc-icon { font-size: 56px; flex-shrink: 0; }
      .vc-content { display: flex; flex-direction: column; gap: 8px; }
      .vc-title { font-size: 40px; font-weight: 800; color: #ffffff; }
      .vc-desc { font-size: 32px; color: ${tokens.colors.textMuted}; line-height: 1.35; }
      .example-card {
        width: 100%;
        max-width: 920px;
        background: rgba(11, 26, 36, 0.85);
        border-radius: 20px;
        padding: 20px 30px;
        display: flex;
        align-items: center;
        gap: 20px;
        border: 1px solid rgba(255,255,255,0.1);
        opacity: 0;
        transform: translateY(20px);
      }
      .ex-icon { font-size: 32px; }
      .ex-text { font-size: 30px; color: ${tokens.colors.textMuted}; font-weight: 600; line-height: 1.35; }
    `,
    setup: `
      const rootEl = root;
      const header = rootEl.querySelector('.sec-header');
      const bigWord = rootEl.querySelector('.big-word-box');
      const vCard = rootEl.querySelector('.verdict-card');
      const exCard = rootEl.querySelector('.example-card');

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
      function easeOutBack(x) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
      }

      return (frame) => {
        const pH = Math.min(1, Math.max(0, frame / 18));
        header.style.opacity = pH.toString();
        header.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pH))) + 'px)';

        const pWord = Math.min(1, Math.max(0, (frame - 10) / 24));
        bigWord.style.opacity = pWord.toString();
        bigWord.style.transform = 'scale(' + (0.6 + 0.4 * easeOutBack(pWord)) + ')';

        const pV = Math.min(1, Math.max(0, (frame - 35) / 22));
        vCard.style.opacity = pV.toString();
        vCard.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pV))) + 'px)';

        const pEx = Math.min(1, Math.max(0, (frame - 55) / 20));
        if (exCard && exCard.style.display !== 'none') {
          exCard.style.opacity = pEx.toString();
          exCard.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(pEx))) + 'px)';
        }
      };
    `
  });

  return sealVisualTrack({
    id: "verdict-stat-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "verdict-stat-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "verdict-stat-visual",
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
