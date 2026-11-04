import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface ThreeCardsProps {
  badge?: string;
  title?: string;
  sub?: string;
  c1Name?: string;
  c1Chip?: string;
  c1Desc?: string;
  c2Name?: string;
  c2Chip?: string;
  c2Desc?: string;
  c3Name?: string;
  c3Chip?: string;
  c3Desc?: string;
}

export const defaultProps: ThreeCardsProps = {
  badge: "KIẾN TRÚC MỚI",
  title: "3 Nâng Cấp Cốt Lõi",
  sub: "Tạo nên sức mạnh nhảy vọt của Wi-Fi 7",
  c1Name: "Kênh rộng 320 MHz",
  c1Chip: "BĂNG THÔNG",
  c1Desc: "Gấp đôi độ rộng kênh 160 MHz của Wi-Fi 6",
  c2Name: "Điều chế 4096-QAM",
  c2Chip: "MẬT ĐỘ TÍN HIỆU",
  c2Desc: "Tăng 20% dung lượng truyền trên từng sóng",
  c3Name: "Công nghệ MLO",
  c3Chip: "ĐA LIÊN KẾT",
  c3Desc: "Gộp cùng lúc 2.4 GHz, 5 GHz và 6 GHz"
};

export function renderThreeCards(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: ThreeCardsProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="cards-scene">
        <div class="sec-header">
          <span class="badge badge-yellow">${p.badge}</span>
          <h2 class="title">${p.title}</h2>
          <div class="sub">${p.sub}</div>
        </div>

        <div class="cards-list">
          <div class="feature-card card-1">
            <div class="card-icon-box icon-cyan">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="${tokens.colors.primary}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 12h20M2 12l5-5M2 12l5 5M22 12l-5-5M22 12l5 5"/>
              </svg>
            </div>
            <div class="card-body">
              <div class="card-top">
                <span class="card-name">${p.c1Name}</span>
                <span class="chip chip-mint">${p.c1Chip}</span>
              </div>
              <div class="card-desc">${p.c1Desc}</div>
            </div>
          </div>

          <div class="feature-card card-2">
            <div class="card-icon-box icon-yellow">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="${tokens.colors.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
              </svg>
            </div>
            <div class="card-body">
              <div class="card-top">
                <span class="card-name">${p.c2Name}</span>
                <span class="chip chip-yellow">${p.c2Chip}</span>
              </div>
              <div class="card-desc">${p.c2Desc}</div>
            </div>
          </div>

          <div class="feature-card card-3">
            <div class="card-icon-box icon-mint">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="${tokens.colors.primary}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
              </svg>
            </div>
            <div class="card-body">
              <div class="card-top">
                <span class="card-name">${p.c3Name}</span>
                <span class="chip chip-mint">${p.c3Chip}</span>
              </div>
              <div class="card-desc">${p.c3Desc}</div>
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
      .cards-scene {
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
        margin-bottom: 48px;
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
      .sub { font-size: 29px; color: ${tokens.colors.textMuted}; max-width: 860px; text-align: center; }
      .cards-list {
        width: 100%;
        max-width: 920px;
        display: flex;
        flex-direction: column;
        gap: 24px;
      }
      .feature-card {
        display: flex;
        align-items: center;
        gap: 28px;
        padding: 28px 36px;
        border-radius: 24px;
        background: ${tokens.colors.cardBg};
        border: 1px solid ${tokens.colors.borderMuted};
        box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        opacity: 0;
        transform: translateY(40px);
      }
      .card-icon-box {
        width: 80px;
        height: 80px;
        border-radius: 20px;
        background: rgba(255,255,255,0.06);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .card-body { display: flex; flex-direction: column; gap: 8px; flex: 1; }
      .card-top { display: flex; justify-content: space-between; align-items: center; }
      .card-name { font-size: 34px; font-weight: 800; color: #ffffff; }
      .chip { padding: 6px 14px; border-radius: 8px; font-size: 18px; font-weight: 800; letter-spacing: 0.5px; }
      .chip-mint { background: ${tokens.colors.badgeMintBg}; color: ${tokens.colors.primary}; }
      .chip-yellow { background: ${tokens.colors.badgeAccentBg}; color: ${tokens.colors.accent}; }
      .card-desc { font-size: 30px; color: ${tokens.colors.textMuted}; line-height: 1.35; }
    `,
    setup: `
      const rootEl = root;
      const secHeader = rootEl.querySelector('.sec-header');
      const c1 = rootEl.querySelector('.card-1');
      const c2 = rootEl.querySelector('.card-2');
      const c3 = rootEl.querySelector('.card-3');

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

      return (frame) => {
        const pHdr = Math.min(1, Math.max(0, frame / 18));
        secHeader.style.opacity = pHdr.toString();
        secHeader.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pHdr))) + 'px)';

        const p1 = Math.min(1, Math.max(0, (frame - 15) / 24));
        c1.style.opacity = p1.toString();
        c1.style.transform = 'translateY(' + (40 * (1 - easeOutCubic(p1))) + 'px)';

        const p2 = Math.min(1, Math.max(0, (frame - 40) / 24));
        c2.style.opacity = p2.toString();
        c2.style.transform = 'translateY(' + (40 * (1 - easeOutCubic(p2))) + 'px)';

        const p3 = Math.min(1, Math.max(0, (frame - 65) / 24));
        c3.style.opacity = p3.toString();
        c3.style.transform = 'translateY(' + (40 * (1 - easeOutCubic(p3))) + 'px)';
      };
    `
  });

  return sealVisualTrack({
    id: "three-cards-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "three-cards-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "three-cards-visual",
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
