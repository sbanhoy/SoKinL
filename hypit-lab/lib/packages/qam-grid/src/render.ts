import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface QamGridProps {
  badge?: string;
  title?: string;
  sub?: string;
  nameA?: string;
  badgeA?: string;
  subA?: string;
  nameB?: string;
  badgeB?: string;
  subB?: string;
  boostNum?: string;
  boostTitle?: string;
  boostDesc?: string;
}

export const defaultProps: QamGridProps = {
  badge: "MẬT ĐỘ TÍN HIỆU",
  title: "Điều Chế QAM: 1024 vs 4096",
  sub: "10 bit mỗi sóng (Wi-Fi 6) vs 12 bit mỗi sóng (Wi-Fi 7)",
  nameA: "1024-QAM",
  badgeA: "10 bit",
  subA: "Wi-Fi 6 · 1.024 điểm tín hiệu",
  nameB: "4096-QAM",
  badgeB: "12 bit",
  subB: "Wi-Fi 7 · 4.096 điểm tín hiệu",
  boostNum: "+20%",
  boostTitle: "Gia tăng 20% dung lượng mỗi sóng",
  boostDesc: "Nhồi thêm 2 bit dữ liệu vào từng chu kỳ truyền dẫn"
};

export function renderQamGrid(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: QamGridProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="qam-container">
        <div class="sec-header">
          <span class="badge badge-yellow">${p.badge}</span>
          <h2 class="title">${p.title}</h2>
          <div class="sub">${p.sub}</div>
        </div>

        <div class="grids-row">
          <div class="grid-card card-6">
            <div class="gc-header">
              <span class="gc-name">${p.nameA}</span>
              <span class="gc-badge">${p.badgeA}</span>
            </div>
            <div class="qam-matrix matrix-6" id="m6"></div>
            <div class="gc-sub">${p.subA}</div>
          </div>

          <div class="grid-card card-7">
            <div class="gc-header">
              <span class="gc-name mint">${p.nameB}</span>
              <span class="gc-badge badge-mint">${p.badgeB}</span>
            </div>
            <div class="qam-matrix matrix-7" id="m7"></div>
            <div class="gc-sub mint">${p.subB}</div>
          </div>
        </div>

        <div class="boost-card">
          <div class="boost-num">${p.boostNum}</div>
          <div class="boost-text">
            <div class="bt-title">${p.boostTitle}</div>
            <div class="bt-desc">${p.boostDesc}</div>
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
      .qam-container {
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
      .badge-yellow {
        background: ${tokens.colors.badgeAccentBg};
        color: ${tokens.colors.accent};
        border: 2px solid ${tokens.colors.borderAccent};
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
      .grids-row {
        width: 100%;
        max-width: 960px;
        display: flex;
        justify-content: center;
        gap: 32px;
        margin-bottom: 36px;
      }
      .grid-card {
        flex: 1;
        background: ${tokens.colors.cardBg};
        padding: 28px 24px;
        border-radius: 28px;
        border: 1px solid ${tokens.colors.borderMuted};
        display: flex;
        flex-direction: column;
        align-items: center;
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        opacity: 0;
        transform: translateY(30px);
      }
      .card-7 {
        border: 2px solid ${tokens.colors.borderPrimary};
        box-shadow: 0 0 35px rgba(82, 214, 164, 0.15);
      }
      .gc-header { width: 100%; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
      .gc-name { font-size: 32px; font-weight: 800; color: #ffffff; }
      .gc-name.mint { color: ${tokens.colors.primary}; }
      .gc-badge { padding: 6px 14px; border-radius: 999px; font-size: 20px; font-weight: 700; background: rgba(255,255,255,0.1); color: #ffffff; }
      .gc-badge.badge-mint { background: ${tokens.colors.badgeMintBg}; color: ${tokens.colors.primary}; }
      .qam-matrix {
        width: 320px;
        height: 320px;
        background: rgba(11, 26, 36, 0.9);
        border-radius: 20px;
        display: grid;
        padding: 16px;
        box-sizing: border-box;
        border: 1px solid rgba(255,255,255,0.08);
      }
      .matrix-6 { grid-template-columns: repeat(12, 1fr); gap: 4px; }
      .matrix-7 { grid-template-columns: repeat(18, 1fr); gap: 2px; }
      .dot { width: 100%; height: 100%; border-radius: 50%; background: #3a7bd5; opacity: 0.6; }
      .dot-7 { background: ${tokens.colors.primary}; opacity: 0.7; }
      .gc-sub { margin-top: 18px; font-size: 20px; color: ${tokens.colors.textMuted}; font-weight: 600; text-align: center; }
      .gc-sub.mint { color: ${tokens.colors.primary}; }
      .boost-card {
        width: 100%;
        max-width: 960px;
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 24px 32px;
        border-radius: 20px;
        background: rgba(82, 214, 164, 0.08);
        border: 2px solid ${tokens.colors.borderPrimary};
        opacity: 0;
        transform: translateY(30px);
      }
      .boost-num {
        font-size: 54px;
        font-weight: 900;
        color: ${tokens.colors.primary};
        text-shadow: 0 0 20px ${tokens.colors.glowPrimary};
      }
      .boost-text { display: flex; flex-direction: column; gap: 4px; }
      .bt-title { font-size: 28px; font-weight: 700; color: #ffffff; }
      .bt-desc { font-size: 22px; color: ${tokens.colors.textMuted}; }
    `,
    setup: `
      const rootEl = root;
      const secHeader = rootEl.querySelector('.sec-header');
      const card6 = rootEl.querySelector('.card-6');
      const card7 = rootEl.querySelector('.card-7');
      const boostCard = rootEl.querySelector('.boost-card');
      const m6 = rootEl.querySelector('#m6');
      const m7 = rootEl.querySelector('#m7');

      // Populate dots
      for (let i = 0; i < 144; i++) {
        const d = document.createElement('div');
        d.className = 'dot';
        m6.appendChild(d);
      }
      for (let i = 0; i < 324; i++) {
        const d = document.createElement('div');
        d.className = 'dot dot-7';
        m7.appendChild(d);
      }

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

      return (frame) => {
        const pHdr = Math.min(1, Math.max(0, frame / 18));
        secHeader.style.opacity = pHdr.toString();
        secHeader.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pHdr))) + 'px)';

        const pC6 = Math.min(1, Math.max(0, (frame - 10) / 24));
        card6.style.opacity = pC6.toString();
        card6.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pC6))) + 'px)';

        const pC7 = Math.min(1, Math.max(0, (frame - 20) / 24));
        card7.style.opacity = pC7.toString();
        card7.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pC7))) + 'px)';

        const pB = Math.min(1, Math.max(0, (frame - 50) / 24));
        boostCard.style.opacity = pB.toString();
        boostCard.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pB))) + 'px)';

        // Subtle matrix oscillation
        const wave = Math.sin(frame * 0.15) * 0.2;
        const dots7 = m7.children;
        if (dots7.length > 0 && frame % 4 === 0) {
          for (let k = 0; k < dots7.length; k += 8) {
            dots7[k].style.opacity = (0.5 + wave).toString();
          }
        }
      };
    `
  });

  return sealVisualTrack({
    id: "qam-grid-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "qam-grid-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "qam-grid-visual",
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
