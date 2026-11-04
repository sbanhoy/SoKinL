import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface OutroCtaProps {
  badge?: string;
  question?: string;
  chipCta?: string;
  brandName?: string;
  brandTagline?: string;
  url?: string;
}

export const defaultProps: OutroCtaProps = {
  badge: "TỔNG KẾT",
  question: "Router nhà bạn đang là Wi-Fi mấy?",
  chipCta: "💬 Bình luận để mình cùng xem nhé",
  brandName: tokens.brand.name,
  brandTagline: tokens.brand.tagline,
  url: tokens.brand.url
};

export function renderOutroCta(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: OutroCtaProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="outro-scene">
        <div class="sec-header">
          <span class="badge badge-mint">${p.badge}</span>
        </div>

        <div class="question-box">
          <h2 class="q-title">${p.question}</h2>
          <div class="cta-chip">${p.chipCta}</div>
        </div>

        <div class="brand-card">
          <div class="brand-logo-mark">⚡</div>
          <div class="brand-info">
            <span class="b-name">${p.brandName}</span>
            <span class="b-tagline">${p.brandTagline}</span>
            <span class="b-url">${p.url}</span>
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
      .outro-scene {
        position: absolute;
        inset: 0;
        padding: 240px 60px 380px 60px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
      }
      .sec-header { margin-bottom: 30px; opacity: 0; transform: translateY(-20px); }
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
      .question-box {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        margin-bottom: 60px;
        opacity: 0;
        transform: translateY(20px);
      }
      .q-title {
        font-size: 64px;
        font-weight: 800;
        color: #ffffff;
        line-height: 1.25;
        margin: 0 0 32px 0;
        text-shadow: 0 4px 20px rgba(0,0,0,0.6);
        max-width: 860px;
      }
      .cta-chip {
        padding: 18px 36px;
        border-radius: 999px;
        background: ${tokens.colors.accent};
        color: #0b1a24;
        font-size: 30px;
        font-weight: 800;
        box-shadow: 0 0 30px ${tokens.colors.glowAccent};
      }
      .brand-card {
        width: 100%;
        max-width: 860px;
        background: ${tokens.colors.cardBg};
        border-radius: 28px;
        padding: 32px 40px;
        display: flex;
        align-items: center;
        gap: 28px;
        border: 2px solid ${tokens.colors.borderPrimary};
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        opacity: 0;
        transform: translateY(30px);
      }
      .brand-logo-mark {
        width: 80px;
        height: 80px;
        border-radius: 22px;
        background: ${tokens.colors.primary};
        color: #0b1a24;
        font-size: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
      }
      .brand-info { display: flex; flex-direction: column; gap: 4px; }
      .b-name { font-size: 34px; font-weight: 900; color: #ffffff; letter-spacing: -0.5px; }
      .b-tagline { font-size: 22px; color: ${tokens.colors.textMuted}; }
      .b-url { font-size: 20px; color: ${tokens.colors.primary}; font-family: monospace; margin-top: 4px; }
    `,
    setup: `
      const rootEl = root;
      const header = rootEl.querySelector('.sec-header');
      const qBox = rootEl.querySelector('.question-box');
      const bCard = rootEl.querySelector('.brand-card');

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

      return (frame) => {
        const pH = Math.min(1, Math.max(0, frame / 18));
        header.style.opacity = pH.toString();
        header.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pH))) + 'px)';

        const pQ = Math.min(1, Math.max(0, (frame - 15) / 24));
        qBox.style.opacity = pQ.toString();
        qBox.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(pQ))) + 'px)';

        const pB = Math.min(1, Math.max(0, (frame - 45) / 24));
        bCard.style.opacity = pB.toString();
        bCard.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pB))) + 'px)';
      };
    `
  });

  return sealVisualTrack({
    id: "outro-cta-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "outro-cta-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "outro-cta-visual",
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
