import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface CompareTableProps {
  badge?: string;
  title?: string;
  col1Header?: string;
  col2Header?: string;
  r1Label?: string;
  r1V1?: string;
  r1V2?: string;
  r2Label?: string;
  r2V1?: string;
  r2V2?: string;
  r3Label?: string;
  r3V1?: string;
  r3V2?: string;
}

export const defaultProps: CompareTableProps = {
  badge: "SO SÁNH CHI TIẾT",
  title: "Wi-Fi 6 vs Wi-Fi 7",
  col1Header: "Wi-Fi 6",
  col2Header: "Wi-Fi 7",
  r1Label: "Độ rộng kênh",
  r1V1: "160 MHz",
  r1V2: "320 MHz (×2)",
  r2Label: "Điều chế QAM",
  r2V1: "1024-QAM (10 bit)",
  r2V2: "4096-QAM (12 bit)",
  r3Label: "Băng tần hoạt động",
  r3V1: "Từng băng tần riêng",
  r3V2: "MLO: Gộp cả 3 băng"
};

export function renderCompareTable(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: CompareTableProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="table-scene">
        <div class="sec-header">
          <span class="badge badge-yellow">${p.badge}</span>
          <h2 class="title">${p.title}</h2>
        </div>

        <div class="table-wrapper">
          <div class="table-header-row">
            <div class="th th-param">Tiêu chí</div>
            <div class="th th-col1">${p.col1Header}</div>
            <div class="th th-col2 mint">${p.col2Header}</div>
          </div>

          <div class="t-row row-1">
            <div class="td td-param">${p.r1Label}</div>
            <div class="td td-val1">${p.r1V1}</div>
            <div class="td td-val2 mint">${p.r1V2}</div>
          </div>

          <div class="t-row row-2">
            <div class="td td-param">${p.r2Label}</div>
            <div class="td td-val1">${p.r2V1}</div>
            <div class="td td-val2 mint">${p.r2V2}</div>
          </div>

          <div class="t-row row-3">
            <div class="td td-param">${p.r3Label}</div>
            <div class="td td-val1">${p.r3V1}</div>
            <div class="td td-val2 mint">${p.r3V2}</div>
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
      .table-scene {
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
        margin: 0;
        text-shadow: 0 4px 20px rgba(0,0,0,0.6);
      }
      .table-wrapper {
        width: 100%;
        max-width: 960px;
        background: ${tokens.colors.cardBg};
        border-radius: 28px;
        overflow: hidden;
        border: 1px solid ${tokens.colors.borderMuted};
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
      }
      .table-header-row {
        display: flex;
        background: rgba(11, 26, 36, 0.9);
        padding: 24px 30px;
        border-bottom: 2px solid rgba(255,255,255,0.1);
        font-weight: 800;
        font-size: 30px;
      }
      .th-param { width: 32%; color: ${tokens.colors.textMuted}; }
      .th-col1 { width: 34%; color: #ffffff; text-align: center; }
      .th-col2 { width: 34%; text-align: center; }
      .th-col2.mint { color: ${tokens.colors.primary}; text-shadow: 0 0 15px ${tokens.colors.glowPrimary}; }
      .t-row {
        display: flex;
        align-items: center;
        padding: 28px 30px;
        border-bottom: 1px solid rgba(255,255,255,0.08);
        opacity: 0;
        transform: translateY(20px);
      }
      .t-row:last-child { border-bottom: none; }
      .td-param { width: 32%; font-size: 28px; font-weight: 700; color: #ffffff; }
      .td-val1 { width: 34%; font-size: 27px; color: ${tokens.colors.textMuted}; text-align: center; font-weight: 600; }
      .td-val2 { width: 34%; font-size: 28px; font-weight: 800; text-align: center; }
      .td-val2.mint { color: ${tokens.colors.primary}; }
    `,
    setup: `
      const rootEl = root;
      const header = rootEl.querySelector('.sec-header');
      const r1 = rootEl.querySelector('.row-1');
      const r2 = rootEl.querySelector('.row-2');
      const r3 = rootEl.querySelector('.row-3');

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

      return (frame) => {
        const pH = Math.min(1, Math.max(0, frame / 18));
        header.style.opacity = pH.toString();
        header.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pH))) + 'px)';

        const p1 = Math.min(1, Math.max(0, (frame - 15) / 20));
        r1.style.opacity = p1.toString();
        r1.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(p1))) + 'px)';

        const p2 = Math.min(1, Math.max(0, (frame - 35) / 20));
        r2.style.opacity = p2.toString();
        r2.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(p2))) + 'px)';

        const p3 = Math.min(1, Math.max(0, (frame - 55) / 20));
        r3.style.opacity = p3.toString();
        r3.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(p3))) + 'px)';
      };
    `
  });

  return sealVisualTrack({
    id: "compare-table-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "compare-table-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "compare-table-visual",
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
