import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tokens } from "./tokens.js";

const __render_dirname = path.dirname(fileURLToPath(import.meta.url));

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export interface KaraokeCue {
  idx: number;
  start: number;
  end: number;
  text: string;
  words: WordTiming[];
}

export interface KaraokeProps {
  cues?: KaraokeCue[];
  cuesJson?: string;
}

export const defaultProps: KaraokeProps = {
  cues: []
};

export function renderKaraoke(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: KaraokeProps = defaultProps) {
  let cues: KaraokeCue[] = userProps?.cues && userProps.cues.length > 0 ? userProps.cues : [];

  if (cues.length === 0 && userProps?.cuesJson) {
    try {
      cues = JSON.parse(userProps.cuesJson);
    } catch (e) {}
  }

  if (cues.length === 0) {
    const candidates = [
      path.resolve("./assets/cues.json"),
      path.resolve("../demo/assets/cues.json"),
      path.resolve(__render_dirname, "cues.json"),
      path.resolve(__render_dirname, "../src/cues.json"),
      path.resolve("scratch/hypit-lib/demo/assets/cues.json")
    ];
    for (const cPath of candidates) {
      if (fs.existsSync(cPath)) {
        try {
          const loaded = JSON.parse(fs.readFileSync(cPath, "utf-8"));
          if (Array.isArray(loaded) && loaded.length > 0) {
            cues = loaded;
            break;
          }
        } catch (e) {}
      }
    }
  }

  const cuesJson = JSON.stringify(cues);

  const program = htmlVisual({
    html: `
      <div class="karaoke-container">
        <div class="caption-pill" id="capBox">
          <div class="caption-content" id="capText"></div>
        </div>
      </div>
    `,
    css: `
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        font-family: ${tokens.typography.fontFamily};
        box-sizing: border-box;
      }
      .karaoke-container {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 40px;
      }
      .caption-pill {
        max-width: 960px;
        padding: 14px 30px;
        border-radius: 999px;
        background: rgba(11, 26, 36, 0.85);
        backdrop-filter: blur(12px);
        border: 2px solid ${tokens.colors.borderPrimary};
        box-shadow: 0 10px 30px rgba(0,0,0,0.6);
        transition: opacity 0.15s ease;
      }
      .caption-content {
        font-size: 72px;
        font-weight: 800;
        text-align: center;
        line-height: 1.35;
        letter-spacing: -0.8px;
        white-space: normal;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px 16px;
      }
      .w-item {
        color: #ffffff;
        transition: color 0.1s ease, transform 0.1s ease;
        display: inline-block;
      }
      .w-item.active {
        color: ${tokens.colors.accent};
        text-shadow: 0 0 20px ${tokens.colors.glowAccent};
        transform: scale(1.08);
      }
    `,
    setup: `
      const rootEl = root;
      const capBox = rootEl.querySelector('#capBox');
      const capText = rootEl.querySelector('#capText');
      const cues = ${cuesJson};

      let activeCueIdx = -1;

      return (frame) => {
        const t = frame / 30.0;
        const currentCue = cues.find(c => t >= c.start && t <= c.end);

        if (!currentCue) {
          capBox.style.opacity = '0';
          return;
        }

        capBox.style.opacity = '1';

        if (activeCueIdx !== currentCue.idx) {
          activeCueIdx = currentCue.idx;
          capText.innerHTML = '';
          currentCue.words.forEach((w, wi) => {
            const span = document.createElement('span');
            span.className = 'w-item';
            span.textContent = w.word;
            span.id = 'w-' + wi;
            capText.appendChild(span);
          });
        }

        currentCue.words.forEach((w, wi) => {
          const el = capText.querySelector('#w-' + wi);
          if (el) {
            if (t >= w.start && t <= w.end) {
              el.classList.add('active');
            } else {
              el.classList.remove('active');
            }
          }
        });
      };
    `
  });

  return sealVisualTrack({
    id: "karaoke-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "karaoke-present",
      order: 0,
      z: 80,
      span: window.span,
      elements: [{
        id: "karaoke-visual",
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
