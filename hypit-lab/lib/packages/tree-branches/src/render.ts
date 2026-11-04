import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface TreeBranchesProps {
  badge?: string;
  rootTitle?: string;
  rootSub?: string;
  b1Title?: string;
  b1Desc?: string;
  b2Title?: string;
  b2Desc?: string;
  b3Title?: string;
  b3Desc?: string;
  bottomNote?: string;
}

export const defaultProps: TreeBranchesProps = {
  badge: "BÍ MẬT CÔNG NGHỆ",
  rootTitle: "Wi-Fi 7 (802.11be)",
  rootSub: "Chứng nhận chuẩn hóa từ tháng 01/2024",
  b1Title: "Kênh 320 MHz",
  b1Desc: "Băng thông mở rộng 100% so với chuẩn cũ",
  b2Title: "QAM 12 bit",
  b2Desc: "4096 điểm tín hiệu, tăng 20% dung lượng",
  b3Title: "Đa liên kết MLO",
  b3Desc: "Gộp cùng lúc 3 băng tần song song",
  bottomNote: "Sức mạnh Wi-Fi 7 đến từ sự kết hợp của cả 3 công nghệ"
};

export function renderTreeBranches(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: TreeBranchesProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="tree-scene">
        <div class="sec-header">
          <span class="badge badge-mint">${p.badge}</span>
          <div class="root-card">
            <span class="root-title">${p.rootTitle}</span>
            <span class="root-sub">${p.rootSub}</span>
          </div>
        </div>

        <div class="branches-area">
          <div class="branch-card branch-1">
            <div class="b-icon">↔</div>
            <div class="b-content">
              <span class="b-title">${p.b1Title}</span>
              <span class="b-desc">${p.b1Desc}</span>
            </div>
          </div>

          <div class="branch-card branch-2">
            <div class="b-icon">◆</div>
            <div class="b-content">
              <span class="b-title">${p.b2Title}</span>
              <span class="b-desc">${p.b2Desc}</span>
            </div>
          </div>

          <div class="branch-card branch-3">
            <div class="b-icon">⛓</div>
            <div class="b-content">
              <span class="b-title">${p.b3Title}</span>
              <span class="b-desc">${p.b3Desc}</span>
            </div>
          </div>
        </div>

        <div class="bottom-pill">
          <span class="pill-icon">⚡</span>
          <span class="pill-text">${p.bottomNote}</span>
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
      .tree-scene {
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
        margin-bottom: 36px;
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
      .root-card {
        padding: 24px 48px;
        border-radius: 24px;
        background: ${tokens.colors.cardBg};
        border: 2px solid ${tokens.colors.primary};
        box-shadow: 0 0 40px rgba(82, 214, 164, 0.25);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }
      .root-title { font-size: 48px; font-weight: 800; color: #ffffff; }
      .root-sub { font-size: 22px; color: ${tokens.colors.primary}; font-weight: 600; }
      .branches-area {
        width: 100%;
        max-width: 920px;
        display: flex;
        flex-direction: column;
        gap: 24px;
        margin-bottom: 36px;
      }
      .branch-card {
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 26px 36px;
        border-radius: 24px;
        background: ${tokens.colors.cardBg};
        border: 1px solid ${tokens.colors.borderMuted};
        box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        opacity: 0;
        transform: translateY(30px);
      }
      .branch-2 { border: 2px solid ${tokens.colors.borderAccent}; }
      .branch-3 { border: 2px solid ${tokens.colors.borderPrimary}; }
      .b-icon {
        width: 70px;
        height: 70px;
        border-radius: 18px;
        background: rgba(255,255,255,0.06);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 38px;
        color: ${tokens.colors.primary};
        flex-shrink: 0;
      }
      .branch-2 .b-icon { color: ${tokens.colors.accent}; }
      .b-content { display: flex; flex-direction: column; gap: 4px; }
      .b-title { font-size: 32px; font-weight: 800; color: #ffffff; }
      .b-desc { font-size: 22px; color: ${tokens.colors.textMuted}; }
      .bottom-pill {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 18px 32px;
        border-radius: 16px;
        background: rgba(82, 214, 164, 0.08);
        border: 1px solid ${tokens.colors.borderPrimary};
        opacity: 0;
        transform: translateY(20px);
      }
      .pill-icon { font-size: 28px; }
      .pill-text { font-size: 24px; color: #ffffff; font-weight: 600; }
    `,
    setup: `
      const rootEl = root;
      const header = rootEl.querySelector('.sec-header');
      const b1 = rootEl.querySelector('.branch-1');
      const b2 = rootEl.querySelector('.branch-2');
      const b3 = rootEl.querySelector('.branch-3');
      const pill = rootEl.querySelector('.bottom-pill');

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

      return (frame) => {
        const pH = Math.min(1, Math.max(0, frame / 18));
        header.style.opacity = pH.toString();
        header.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pH))) + 'px)';

        const p1 = Math.min(1, Math.max(0, (frame - 15) / 22));
        b1.style.opacity = p1.toString();
        b1.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(p1))) + 'px)';

        const p2 = Math.min(1, Math.max(0, (frame - 35) / 22));
        b2.style.opacity = p2.toString();
        b2.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(p2))) + 'px)';

        const p3 = Math.min(1, Math.max(0, (frame - 55) / 22));
        b3.style.opacity = p3.toString();
        b3.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(p3))) + 'px)';

        const pP = Math.min(1, Math.max(0, (frame - 75) / 20));
        pill.style.opacity = pP.toString();
        pill.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(pP))) + 'px)';
      };
    `
  });

  return sealVisualTrack({
    id: "tree-branches-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "tree-branches-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "tree-branches-visual",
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
