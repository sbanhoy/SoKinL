import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface FlowStepsProps {
  badge?: string;
  title?: string;
  s1Title?: string;
  s1Desc?: string;
  s2Title?: string;
  s2Desc?: string;
  s3Title?: string;
  s3Desc?: string;
  s4Title?: string;
  s4Desc?: string;
}

export const defaultProps: FlowStepsProps = {
  badge: "ĐIỀU KIỆN SỬ DỤNG",
  title: "4 Yếu Tố Để Thấy Khác Biệt",
  s1Title: "1. Router Wi-Fi 7",
  s1Desc: "Phải có router phát sóng hỗ trợ chuẩn 802.11be",
  s2Title: "2. Cổng mạng ≥ 1 Gbps",
  s2Desc: "Đường dây cắm vào router không bị nghẽn cổ chai",
  s3Title: "3. Thiết bị Wi-Fi 7",
  s3Desc: "Điện thoại, laptop trang bị chip bắt sóng Wi-Fi 7",
  s4Title: "4. Ở gần Router",
  s4Desc: "Băng tần 6 GHz tối ưu nhất khi không bị cản tường"
};

export function renderFlowSteps(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: FlowStepsProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: `
      <div class="flow-scene">
        <div class="sec-header">
          <span class="badge badge-mint">${p.badge}</span>
          <h2 class="title">${p.title}</h2>
        </div>

        <div class="steps-list">
          <div class="step-card s1">
            <div class="step-num">01</div>
            <div class="step-body">
              <span class="step-title">${p.s1Title}</span>
              <span class="step-desc">${p.s1Desc}</span>
            </div>
          </div>

          <div class="step-card s2">
            <div class="step-num">02</div>
            <div class="step-body">
              <span class="step-title">${p.s2Title}</span>
              <span class="step-desc">${p.s2Desc}</span>
            </div>
          </div>

          <div class="step-card s3">
            <div class="step-num">03</div>
            <div class="step-body">
              <span class="step-title">${p.s3Title}</span>
              <span class="step-desc">${p.s3Desc}</span>
            </div>
          </div>

          <div class="step-card s4">
            <div class="step-num">04</div>
            <div class="step-body">
              <span class="step-title">${p.s4Title}</span>
              <span class="step-desc">${p.s4Desc}</span>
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
      .flow-scene {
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
        margin: 0;
        text-shadow: 0 4px 20px rgba(0,0,0,0.6);
      }
      .steps-list {
        width: 100%;
        max-width: 920px;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .step-card {
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 22px 32px;
        border-radius: 20px;
        background: ${tokens.colors.cardBg};
        border: 1px solid ${tokens.colors.borderMuted};
        opacity: 0;
        transform: translateX(-30px);
      }
      .s4 { border: 2px solid ${tokens.colors.borderPrimary}; }
      .step-num {
        font-size: 36px;
        font-weight: 900;
        color: ${tokens.colors.primary};
        background: ${tokens.colors.badgeMintBg};
        padding: 12px 18px;
        border-radius: 14px;
        border: 1px solid ${tokens.colors.borderPrimary};
      }
      .step-body { display: flex; flex-direction: column; gap: 4px; }
      .step-title { font-size: 30px; font-weight: 800; color: #ffffff; }
      .step-desc { font-size: 29px; color: ${tokens.colors.textMuted}; }
    `,
    setup: `
      const rootEl = root;
      const header = rootEl.querySelector('.sec-header');
      const s1 = rootEl.querySelector('.s1');
      const s2 = rootEl.querySelector('.s2');
      const s3 = rootEl.querySelector('.s3');
      const s4 = rootEl.querySelector('.s4');

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

      return (frame) => {
        const pH = Math.min(1, Math.max(0, frame / 18));
        header.style.opacity = pH.toString();
        header.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pH))) + 'px)';

        const p1 = Math.min(1, Math.max(0, (frame - 12) / 20));
        s1.style.opacity = p1.toString();
        s1.style.transform = 'translateX(' + (-30 * (1 - easeOutCubic(p1))) + 'px)';

        const p2 = Math.min(1, Math.max(0, (frame - 28) / 20));
        s2.style.opacity = p2.toString();
        s2.style.transform = 'translateX(' + (-30 * (1 - easeOutCubic(p2))) + 'px)';

        const p3 = Math.min(1, Math.max(0, (frame - 44) / 20));
        s3.style.opacity = p3.toString();
        s3.style.transform = 'translateX(' + (-30 * (1 - easeOutCubic(p3))) + 'px)';

        const p4 = Math.min(1, Math.max(0, (frame - 60) / 20));
        s4.style.opacity = p4.toString();
        s4.style.transform = 'translateX(' + (-30 * (1 - easeOutCubic(p4))) + 'px)';
      };
    `
  });

  return sealVisualTrack({
    id: "flow-steps-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "flow-steps-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "flow-steps-visual",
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
