#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const PACKAGES_DIR = path.join(ROOT_DIR, "packages");
const TOKENS_PATH = path.join(ROOT_DIR, "tokens.json");

const tokens = JSON.parse(fs.readFileSync(TOKENS_PATH, "utf-8"));

// Read WFA image from demo assets for proof-card
let wfaB64 = "";
try {
  const wfaPath = path.join(ROOT_DIR, "demo/assets/wfa-press.png");
  if (fs.existsSync(wfaPath)) {
    wfaB64 = fs.readFileSync(wfaPath).toString("base64");
  }
} catch (e) {}

const tokensTsCode = `export const tokens = ${JSON.stringify(tokens, null, 2)};\n`;

function writeComponentPackage({
  name,
  summary,
  renderFnName,
  propsType,
  allowedAttributes,
  readmeCode,
  renderTsCode
}) {
  const pkgDir = path.join(PACKAGES_DIR, name);
  const srcDir = path.join(pkgDir, "src");
  fs.mkdirSync(srcDir, { recursive: true });

  // 1. tokens.ts
  fs.writeFileSync(path.join(srcDir, "tokens.ts"), tokensTsCode, "utf-8");

  // 2. package.json
  const pkgJson = {
    name: `@sokinl/${name}`,
    version: "1.0.0",
    private: true,
    type: "module",
    hypit: {
      activation: "./dist/activation.js"
    },
    exports: {
      ".": "./dist/render.js"
    }
  };
  fs.writeFileSync(path.join(pkgDir, "package.json"), JSON.stringify(pkgJson, null, 2), "utf-8");

  // 3. tsconfig.json
  const tsconfig = {
    compilerOptions: {
      target: "ES2022",
      module: "NodeNext",
      moduleResolution: "NodeNext",
      lib: ["ES2022", "DOM"],
      strict: false,
      declaration: true,
      outDir: "./dist",
      rootDir: "./src",
      skipLibCheck: true
    },
    include: ["src/**/*"]
  };
  fs.writeFileSync(path.join(pkgDir, "tsconfig.json"), JSON.stringify(tsconfig, null, 2), "utf-8");

  // 4. activation.ts
  const allAllowed = ["id", "timeline", "within", ...allowedAttributes];
  const activationTs = `import {
  assertAttributes,
  createMarkupSurfaceFacet,
  textAttribute,
  optionalTextAttribute,
  type StructuredSurfaceHandler,
  type SurfaceResolvedReference
} from "@hypit/hypit/markup";
import { canonicalize, sameType } from "@hypit/hypit/protocol";
import { sealGraphFragment } from "@hypit/hypit/author";
import type { ProducerPackage } from "@hypit/hypit/producer";
import type { AdmissionPackage } from "@hypit/hypit/admission";
import type { ModuleManifest } from "@hypit/hypit/protocol";
import { compositionTypes } from "@hypit/composition";
import { timelineTypes, type Timeline } from "@hypit/timeline";
import { spatialTypes, type SpatialFrame } from "@hypit/spatial";
import { temporalTypes, type TemporalWindow } from "@hypit/temporal";
import {
  resolveTemporalContext,
  resolveTemporalWindowReference,
  temporalContextAttributeVocabulary,
  temporalWindowAttributeNames,
  temporalWindowAttributeVocabulary
} from "@hypit/temporal/markup";
import { createProducerPackageFacet } from "@hypit/hypit/producer";
import { createAdmissionPackageFacet } from "@hypit/hypit/admission";
import { ${renderFnName}, defaultProps } from "./render.js";
import type { ${propsType} } from "./render.js";

const module = { name: "@sokinl/${name}", version: "1" } as const;
const producers = {
  render: { module, name: "render" }
};

export const manifest: ModuleManifest = {
  format: "hypit.module@1",
  ...module,
  dependencies: [
    compositionTypes.visualTrack,
    timelineTypes.timeline,
    spatialTypes.frame,
    temporalTypes.window
  ].map(type => ({ module: type.module })),
  types: [{ name: "Props" }],
  capabilities: [],
  producers: [
    {
      name: "render",
      inputs: [
        { name: "timeline", type: timelineTypes.timeline },
        { name: "within", type: spatialTypes.frame },
        { name: "window", type: temporalTypes.window },
        { name: "props", type: { module, name: "Props" } }
      ],
      outputs: [
        { name: "visual", type: compositionTypes.visualTrack }
      ],
      needs: []
    }
  ]
};

const inline = <T>(record: { value: { kind: string; value?: unknown } } | undefined): T => {
  if (record?.value.kind !== "inline") throw new Error("Component inputs must be inline values.");
  return record.value.value as T;
};
const value = (data: unknown) => ({ kind: "inline" as const, value: canonicalize(data) });

const component: ProducerPackage & AdmissionPackage = {
  producers: [
    {
      producer: producers.render,
      handler: ({ inputs }: any) => ({
        outputs: {
          visual: value(${renderFnName}(
            inline<Timeline>(inputs.timeline),
            inline<SpatialFrame>(inputs.within),
            inline<TemporalWindow>(inputs.window),
            inputs.props ? inline<${propsType}>(inputs.props) : defaultProps
          ))
        },
        needs: {}
      })
    }
  ]
};

export const decodeSurface: StructuredSurfaceHandler = ({ element, resolveReference }) => {
  assertAttributes(element, ["id", "timeline", "within", ...temporalWindowAttributeNames, ${allowedAttributes.map(a => `"${a}"`).join(", ")}]);
  const id = textAttribute(element, "id");
  const context = resolveTemporalContext({ element, resolveReference });
  const window = resolveTemporalWindowReference({ element, resolveReference });
  const rawWithin = element.attributes["within"];
  if (typeof rawWithin !== "object" || rawWithin.kind !== "reference") throw new Error("within must be a reference");
  const within = resolveReference(rawWithin.path);
  if (within === undefined || !sameType(within.type, spatialTypes.frame)) throw new Error("within has wrong type");

  // Extract props from attributes with fallbacks
  const extractedProps: any = { ...defaultProps };
  ${allowedAttributes.map(attr => `
  const attr_${attr} = optionalTextAttribute(element, "${attr}");
  if (attr_${attr} !== undefined) extractedProps["${attr}"] = attr_${attr};
  `).join("")}

  const inputs = [
    { name: "timeline", type: timelineTypes.timeline },
    { name: "within", type: spatialTypes.frame },
    { name: "window", type: temporalTypes.window },
    { name: "props", type: { module, name: "Props" } }
  ];
  const bindings: Record<string, SurfaceResolvedReference["ref"]> = {
    timeline: context.timeline.ref,
    within: within.ref,
    window: window.ref,
    props: { kind: "record", id: \`\${id}.props\` }
  };
  const input = (name: string) => ({ kind: "fragment-input" as const, name });
  const operation = (name: string) => ({ kind: "fragment-operation" as const, operation: name });
  const operations = [
    {
      id: "render",
      producer: producers.render,
      inputs: {
        timeline: input("timeline"),
        within: input("within"),
        window: input("window"),
        props: input("props")
      },
      result: { kind: "output" as const, name: "visual" }
    }
  ];
  const fragment = sealGraphFragment({
    inputs,
    operations,
    exports: [{ name: "visual", type: compositionTypes.visualTrack, root: operation("render") }]
  });
  return {
    records: [{
      id: \`\${id}.props\`,
      type: { module, name: "Props" },
      value: value(extractedProps),
      range: element.range
    }],
    fragments: [fragment],
    components: [{ id, fragment: fragment.id, inputs: bindings, outputs: { visual: \`\${id}.visual\` }, range: element.range }],
    exports: [\`\${id}.visual\`]
  };
};

const declaration = {
  name: "scene",
  tag: "Scene",
  mode: "structured" as const,
  outputs: [compositionTypes.visualTrack, { module, name: "Props" }],
  vocabulary: {
    summary: "${summary}",
    attributes: [
      ...temporalContextAttributeVocabulary,
      ...temporalWindowAttributeVocabulary,
      { name: "id", kind: "expression" as const, required: true, summary: "Scene ID" },
      { name: "within", kind: "expression" as const, required: true, summary: "Target frame" },
      ...${JSON.stringify(allowedAttributes)}.map(name => ({ name, kind: "literal" as const, required: false, summary: name }))
    ],
    children: [],
    ports: [{ name: "visual", type: compositionTypes.visualTrack, summary: "Visual Track" }],
    example: '<component:Scene id="${name}" timeline={main.timeline} within={canvas.bounds} during={window}/>'
  }
};

export const hypitPackage = {
  format: "hypit.package@1" as const,
  modules: [{ manifest }],
  facets: [
    createProducerPackageFacet(component),
    createAdmissionPackageFacet(component),
    createMarkupSurfaceFacet({ module, declaration, handler: decodeSurface })
  ]
};
export default hypitPackage;
`;
  fs.writeFileSync(path.join(srcDir, "activation.ts"), activationTs, "utf-8");

  // 5. render.ts
  fs.writeFileSync(path.join(srcDir, "render.ts"), renderTsCode, "utf-8");

  // 6. README.md
  fs.writeFileSync(path.join(pkgDir, "README.md"), readmeCode.trim() + "\n", "utf-8");
  console.log(`Generated component: ${name}`);
}

console.log("=== Generating All 12 Component Packages ===");

// -------------------------------------------------------------
// 1. hook
// -------------------------------------------------------------
writeComponentPackage({
  name: "hook",
  summary: "Tech brief hook headline with badges, big stat number and dual cards",
  renderFnName: "renderHook",
  propsType: "HookProps",
  allowedAttributes: ["badge1", "badge2", "line1", "statNumber", "line2", "card1Title", "card1Desc", "card2Title", "card2Desc"],
  readmeCode: `# @sokinl/hook

Hook scene for tech-brief and explainer videos. Features animated tag pills, high-impact stat number with glowing underline, and dual theory/reality comparison cards.

## Props
- \`badge1\` (string): Top left badge text (default: "TECH BRIEF")
- \`badge2\` (string): Top right badge text (default: "Wi-Fi 7 (802.11be)")
- \`line1\` (string): Headline first line (default: "Wi-Fi 7 nhanh gấp")
- \`statNumber\` (string): Large centerpiece statistic (default: "2,4×")
- \`line2\` (string): Headline second line (default: "lần Wi-Fi 6?")
- \`card1Title\`, \`card1Desc\`: Theory card content
- \`card2Title\`, \`card2Desc\`: Reality card content

## Timing
- 0–0.25 progress: Badges and first line drop in.
- 0.25–0.50 progress: Big stat number scales up with elastic bounce, underline expands.
- 0.50–0.75 progress: Headline line 2 slides in.
- 0.75–1.00 progress: Dual cards slide up.

## SVML Example
\`\`\`svml
<import as="hook" from="@sokinl/hook@1"/>
<hook:Scene id="hook-scene" timeline={main.timeline} within={canvas.bounds} during={winHook}
  badge1="TECH BRIEF" statNumber="2,4×" line1="Wi-Fi 7 nhanh gấp" line2="lần Wi-Fi 6?"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
    html: \`
      <div class="hook-container">
        <div class="tag-row">
          <span class="badge badge-mint">\${p.badge1}</span>
          <span class="badge badge-yellow">\${p.badge2}</span>
        </div>
        <div class="hook-headline">
          <div class="line line-1">\${p.line1}</div>
          <div class="stat-box">
            <span class="stat-number">\${p.statNumber}</span>
            <div class="stat-underline"></div>
          </div>
          <div class="line line-2">\${p.line2}</div>
        </div>
        <div class="cards-area">
          <div class="card card-theory">
            <span class="card-icon">⚡</span>
            <div class="card-text">
              <span class="card-title">\${p.card1Title}</span>
              <span class="card-desc">\${p.card1Desc}</span>
            </div>
          </div>
          <div class="card card-reality">
            <span class="card-icon">❓</span>
            <div class="card-text">
              <span class="card-title">\${p.card2Title}</span>
              <span class="card-desc">\${p.card2Desc}</span>
            </div>
          </div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeMintBg};
        color: \${tokens.colors.primary};
        border: 2px solid \${tokens.colors.borderPrimary};
      }
      .badge-yellow {
        background: \${tokens.colors.badgeAccentBg};
        color: \${tokens.colors.accent};
        border: 2px solid \${tokens.colors.borderAccent};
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
        color: \${tokens.colors.accent};
        text-shadow: 0 0 50px \${tokens.colors.glowAccent}, 0 8px 30px rgba(0,0,0,0.8);
        letter-spacing: -3px;
      }
      .stat-underline {
        width: 440px;
        height: 10px;
        background: linear-gradient(90deg, transparent, \${tokens.colors.accent}, \${tokens.colors.primary}, transparent);
        border-radius: 5px;
        margin-top: 14px;
        transform: scaleX(0);
        box-shadow: 0 0 20px \${tokens.colors.glowAccent};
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
        background: \${tokens.colors.cardBg};
        backdrop-filter: blur(20px);
        box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        opacity: 0;
        transform: translateY(40px);
      }
      .card-theory { border: 2px solid \${tokens.colors.borderAccent}; }
      .card-reality { border: 2px solid \${tokens.colors.borderPrimary}; }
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
      .card-desc { font-size: 24px; color: \${tokens.colors.textMuted}; }
    \`,
    setup: \`
      const rootEl = root;
      const tagRow = rootEl.querySelector('.tag-row');
      const line1 = rootEl.querySelector('.line-1');
      const line2 = rootEl.querySelector('.line-2');
      const statBox = rootEl.querySelector('.stat-box');
      const underline = rootEl.querySelector('.stat-underline');
      const cardTheory = rootEl.querySelector('.card-theory');
      const cardReality = rootEl.querySelector('.card-reality');
      const durationSec = \${durationSec};
      const durationFrames = \${durationFrames};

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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 2. bar-compare
// -------------------------------------------------------------
writeComponentPackage({
  name: "bar-compare",
  summary: "Dual bar comparative animation with real-time numeric counter and highlight summary",
  renderFnName: "renderBarCompare",
  propsType: "BarCompareProps",
  allowedAttributes: ["badge", "title", "sub", "label6", "num6", "unit", "note6", "label7", "num7", "note7", "hlBadge", "hlTitle", "hlDesc"],
  readmeCode: `# @sokinl/bar-compare

Dual bar chart comparison component for tech-brief and option-compare scenes. Shows side-by-side animated growth bars with real-time counting numbers.

## Props
- \`badge\` (string): Section badge (default: "BĂNG THÔNG KÊNH")
- \`title\` (string): Headline title (default: "160 MHz vs 320 MHz")
- \`sub\` (string): Subtitle description
- \`label6\`, \`num6\` (number/string), \`note6\`: Left/Top bar specs (Wi-Fi 6)
- \`label7\`, \`num7\` (number/string), \`note7\`: Right/Bottom bar specs (Wi-Fi 7)
- \`hlBadge\`, \`hlTitle\`, \`hlDesc\`: Bottom highlight card

## Timing
- 0–0.20 progress: Header drops in.
- 0.15–0.50 progress: Baseline bar animates and counts up.
- 0.40–0.75 progress: Target bar animates to 100% with primary mint glow.
- 0.70–1.00 progress: Highlight card pops up.

## SVML Example
\`\`\`svml
<import as="bar" from="@sokinl/bar-compare@1"/>
<bar:Scene id="bar-scene" timeline={main.timeline} within={canvas.bounds} during={winBar}
  title="160 MHz vs 320 MHz" hlTitle="Băng thông mở rộng 100%"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface BarCompareProps {
  badge?: string;
  title?: string;
  sub?: string;
  label6?: string;
  num6?: string;
  unit?: string;
  note6?: string;
  label7?: string;
  num7?: string;
  note7?: string;
  hlBadge?: string;
  hlTitle?: string;
  hlDesc?: string;
}

export const defaultProps: BarCompareProps = {
  badge: "BĂNG THÔNG KÊNH",
  title: "160 MHz vs 320 MHz",
  sub: "Wi-Fi 7 mở rộng kênh truyền gấp đôi Wi-Fi 6",
  label6: "Wi-Fi 6 (Chuẩn cũ)",
  num6: "160",
  unit: " MHz",
  note6: "Kênh tối đa 160 MHz · 802.11ax",
  label7: "Wi-Fi 7 (Thế hệ mới)",
  num7: "320",
  note7: "Kênh siêu rộng 320 MHz · 802.11be",
  hlBadge: "×2 LẦN",
  hlTitle: "Băng thông mở rộng 100%",
  hlDesc: "Kênh rộng hơn đồng nghĩa đường cao tốc thông thoáng gấp đôi"
};

export function renderBarCompare(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: BarCompareProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const target6 = parseFloat(p.num6 || "160");
  const target7 = parseFloat(p.num7 || "320");
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: \`
      <div class="bars-container">
        <div class="sec-header">
          <span class="badge badge-mint">\${p.badge}</span>
          <h2 class="title">\${p.title}</h2>
          <div class="sub">\${p.sub}</div>
        </div>

        <div class="compare-box">
          <div class="bar-group group-wifi6">
            <div class="bar-info">
              <span class="bar-label">\${p.label6}</span>
              <span class="bar-num num-6">0\${p.unit}</span>
            </div>
            <div class="track">
              <div class="fill fill-6"></div>
            </div>
            <div class="bar-note">\${p.note6}</div>
          </div>

          <div class="bar-group group-wifi7">
            <div class="bar-info">
              <span class="bar-label">\${p.label7}</span>
              <span class="bar-num num-7">0\${p.unit}</span>
            </div>
            <div class="track track-7">
              <div class="fill fill-7"></div>
            </div>
            <div class="bar-note mint">\${p.note7}</div>
          </div>
        </div>

        <div class="highlight-card">
          <div class="hl-badge">\${p.hlBadge}</div>
          <div class="hl-text">
            <div class="hl-title">\${p.hlTitle}</div>
            <div class="hl-desc">\${p.hlDesc}</div>
          </div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
        box-sizing: border-box;
      }
      .bars-container {
        position: absolute;
        inset: 0;
        padding: 240px 70px 380px 70px;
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
        margin-bottom: 50px;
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
        background: \${tokens.colors.badgeMintBg};
        color: \${tokens.colors.primary};
        border: 2px solid \${tokens.colors.borderPrimary};
      }
      .title {
        font-size: 64px;
        font-weight: 800;
        line-height: 1.25;
        letter-spacing: -1px;
        color: #ffffff;
        margin: 0 0 16px 0;
        text-shadow: 0 4px 20px rgba(0,0,0,0.6);
      }
      .sub { font-size: 28px; color: \${tokens.colors.textMuted}; max-width: 820px; }
      .compare-box {
        width: 100%;
        max-width: 920px;
        display: flex;
        flex-direction: column;
        gap: 36px;
        background: \${tokens.colors.cardBg};
        padding: 44px 44px;
        border-radius: 28px;
        border: 1px solid \${tokens.colors.borderMuted};
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        margin-bottom: 36px;
      }
      .bar-group { display: flex; flex-direction: column; gap: 14px; opacity: 0; transform: translateY(30px); }
      .bar-info { display: flex; justify-content: space-between; align-items: baseline; }
      .bar-label { font-size: 32px; font-weight: 700; color: #ffffff; }
      .bar-num { font-size: 44px; font-weight: 800; color: #ffffff; }
      .num-7 { color: \${tokens.colors.primary}; text-shadow: 0 0 20px \${tokens.colors.glowPrimary}; }
      .track {
        width: 100%;
        height: 48px;
        background: rgba(255,255,255,0.06);
        border-radius: 24px;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,0.1);
        position: relative;
      }
      .fill {
        height: 100%;
        border-radius: 24px;
        transform-origin: left center;
        transform: scaleX(0);
      }
      .fill-6 { width: 50%; background: linear-gradient(90deg, #3a6073, #3a7bd5); }
      .fill-7 {
        width: 100%;
        background: linear-gradient(90deg, #264a40, \${tokens.colors.primary});
        box-shadow: 0 0 30px \${tokens.colors.glowPrimary};
      }
      .bar-note { font-size: 22px; color: \${tokens.colors.textMuted}; font-weight: 500; }
      .bar-note.mint { color: \${tokens.colors.primary}; font-weight: 600; }
      .highlight-card {
        width: 100%;
        max-width: 920px;
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 24px 32px;
        border-radius: 20px;
        background: rgba(255, 194, 26, 0.08);
        border: 2px solid \${tokens.colors.borderAccent};
        opacity: 0;
        transform: translateY(30px);
      }
      .hl-badge {
        padding: 12px 20px;
        border-radius: 14px;
        background: \${tokens.colors.accent};
        color: #0b1a24;
        font-size: 30px;
        font-weight: 900;
        letter-spacing: 0.5px;
      }
      .hl-text { display: flex; flex-direction: column; gap: 4px; }
      .hl-title { font-size: 30px; font-weight: 700; color: #ffffff; }
      .hl-desc { font-size: 22px; color: \${tokens.colors.textMuted}; }
    \`,
    setup: \`
      const rootEl = root;
      const secHeader = rootEl.querySelector('.sec-header');
      const group6 = rootEl.querySelector('.group-wifi6');
      const group7 = rootEl.querySelector('.group-wifi7');
      const fill6 = rootEl.querySelector('.fill-6');
      const fill7 = rootEl.querySelector('.fill-7');
      const num6 = rootEl.querySelector('.num-6');
      const num7 = rootEl.querySelector('.num-7');
      const hlCard = rootEl.querySelector('.highlight-card');
      const unit = "\${p.unit}";
      const val6 = \${target6};
      const val7 = \${target7};

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

      return (frame) => {
        const pHdr = Math.min(1, Math.max(0, frame / 18));
        secHeader.style.opacity = pHdr.toString();
        secHeader.style.transform = 'translateY(' + (-20 * (1 - easeOutCubic(pHdr))) + 'px)';

        const pG6 = Math.min(1, Math.max(0, (frame - 10) / 22));
        group6.style.opacity = pG6.toString();
        group6.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pG6))) + 'px)';

        const pFill6 = Math.min(1, Math.max(0, (frame - 15) / 30));
        fill6.style.transform = 'scaleX(' + easeOutCubic(pFill6) + ')';
        num6.textContent = Math.round(val6 * easeOutCubic(pFill6)) + unit;

        const pG7 = Math.min(1, Math.max(0, (frame - 35) / 22));
        group7.style.opacity = pG7.toString();
        group7.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pG7))) + 'px)';

        const pFill7 = Math.min(1, Math.max(0, (frame - 40) / 35));
        fill7.style.transform = 'scaleX(' + easeOutCubic(pFill7) + ')';
        num7.textContent = Math.round(val7 * easeOutCubic(pFill7)) + unit;

        const pHl = Math.min(1, Math.max(0, (frame - 70) / 24));
        hlCard.style.opacity = pHl.toString();
        hlCard.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pHl))) + 'px)';
      };
    \`
  });

  return sealVisualTrack({
    id: "bar-compare-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "bar-compare-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "bar-compare-visual",
        kind: "program",
        order: 0,
        program,
        style: [
          { name: "position", value: "absolute" },
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 3. qam-grid
// -------------------------------------------------------------
writeComponentPackage({
  name: "qam-grid",
  summary: "Constellation grid dot matrix simulation for 1024-QAM vs 4096-QAM density",
  renderFnName: "renderQamGrid",
  propsType: "QamGridProps",
  allowedAttributes: ["badge", "title", "sub", "nameA", "badgeA", "subA", "nameB", "badgeB", "subB", "boostNum", "boostTitle", "boostDesc"],
  readmeCode: `# @sokinl/qam-grid

Visual simulation of digital modulation constellation grids (1024-QAM vs 4096-QAM). Dynamically generates and renders glowing matrix points with subtle pulsing waves.

## Props
- \`badge\` (string): Section badge (default: "MẬT ĐỘ TÍN HIỆU")
- \`title\` (string): Headline
- \`nameA\`, \`badgeA\`, \`subA\`: Left constellation card (Wi-Fi 6)
- \`nameB\`, \`badgeB\`, \`subB\`: Right constellation card (Wi-Fi 7)
- \`boostNum\`, \`boostTitle\`, \`boostDesc\`: Bottom highlight card

## Timing
- 0–0.25 progress: Header drops in.
- 0.20–0.60 progress: Matrices scale up and dots pulse with wave effects.
- 0.60–1.00 progress: Capacity boost summary card slides up.

## SVML Example
\`\`\`svml
<import as="qam" from="@sokinl/qam-grid@1"/>
<qam:Scene id="qam-scene" timeline={main.timeline} within={canvas.bounds} during={winQam}
  title="Điều Chế QAM: 1024 vs 4096" boostNum="+20%"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
    html: \`
      <div class="qam-container">
        <div class="sec-header">
          <span class="badge badge-yellow">\${p.badge}</span>
          <h2 class="title">\${p.title}</h2>
          <div class="sub">\${p.sub}</div>
        </div>

        <div class="grids-row">
          <div class="grid-card card-6">
            <div class="gc-header">
              <span class="gc-name">\${p.nameA}</span>
              <span class="gc-badge">\${p.badgeA}</span>
            </div>
            <div class="qam-matrix matrix-6" id="m6"></div>
            <div class="gc-sub">\${p.subA}</div>
          </div>

          <div class="grid-card card-7">
            <div class="gc-header">
              <span class="gc-name mint">\${p.nameB}</span>
              <span class="gc-badge badge-mint">\${p.badgeB}</span>
            </div>
            <div class="qam-matrix matrix-7" id="m7"></div>
            <div class="gc-sub mint">\${p.subB}</div>
          </div>
        </div>

        <div class="boost-card">
          <div class="boost-num">\${p.boostNum}</div>
          <div class="boost-text">
            <div class="bt-title">\${p.boostTitle}</div>
            <div class="bt-desc">\${p.boostDesc}</div>
          </div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeAccentBg};
        color: \${tokens.colors.accent};
        border: 2px solid \${tokens.colors.borderAccent};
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
      .sub { font-size: 26px; color: \${tokens.colors.textMuted}; max-width: 860px; text-align: center; }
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
        background: \${tokens.colors.cardBg};
        padding: 28px 24px;
        border-radius: 28px;
        border: 1px solid \${tokens.colors.borderMuted};
        display: flex;
        flex-direction: column;
        align-items: center;
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        opacity: 0;
        transform: translateY(30px);
      }
      .card-7 {
        border: 2px solid \${tokens.colors.borderPrimary};
        box-shadow: 0 0 35px rgba(82, 214, 164, 0.15);
      }
      .gc-header { width: 100%; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
      .gc-name { font-size: 32px; font-weight: 800; color: #ffffff; }
      .gc-name.mint { color: \${tokens.colors.primary}; }
      .gc-badge { padding: 6px 14px; border-radius: 999px; font-size: 20px; font-weight: 700; background: rgba(255,255,255,0.1); color: #ffffff; }
      .gc-badge.badge-mint { background: \${tokens.colors.badgeMintBg}; color: \${tokens.colors.primary}; }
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
      .dot-7 { background: \${tokens.colors.primary}; opacity: 0.7; }
      .gc-sub { margin-top: 18px; font-size: 20px; color: \${tokens.colors.textMuted}; font-weight: 600; text-align: center; }
      .gc-sub.mint { color: \${tokens.colors.primary}; }
      .boost-card {
        width: 100%;
        max-width: 960px;
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 24px 32px;
        border-radius: 20px;
        background: rgba(82, 214, 164, 0.08);
        border: 2px solid \${tokens.colors.borderPrimary};
        opacity: 0;
        transform: translateY(30px);
      }
      .boost-num {
        font-size: 54px;
        font-weight: 900;
        color: \${tokens.colors.primary};
        text-shadow: 0 0 20px \${tokens.colors.glowPrimary};
      }
      .boost-text { display: flex; flex-direction: column; gap: 4px; }
      .bt-title { font-size: 28px; font-weight: 700; color: #ffffff; }
      .bt-desc { font-size: 22px; color: \${tokens.colors.textMuted}; }
    \`,
    setup: \`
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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 4. proof-card
// -------------------------------------------------------------
writeComponentPackage({
  name: "proof-card",
  summary: "Official certification proof card with browser chrome, document snapshot and certification badge",
  renderFnName: "renderProofCard",
  propsType: "ProofCardProps",
  allowedAttributes: ["badge", "title", "sub", "url", "stampMain", "stampSub", "note"],
  readmeCode: `# @sokinl/proof-card

Official documentation and certification evidence scene. Displays a mock browser window containing an embedded source press release with highlight indicator and certification badge.

## Props
- \`badge\` (string): Section badge (default: "CHỨNG NHẬN CHÍNH THỨC")
- \`title\` (string): Headline
- \`url\` (string): Mock browser address URL
- \`stampMain\`, \`stampSub\`: Certification badge text
- \`note\`: Bottom explanation

## Timing
- 0–0.25 progress: Header enters.
- 0.20–0.60 progress: Browser proof window expands.
- 0.50–0.80 progress: Highlight box and certified stamp appear.
- 0.70–1.00 progress: Bottom note reveals.

## SVML Example
\`\`\`svml
<import as="proof" from="@sokinl/proof-card@1"/>
<proof:Scene id="proof-scene" timeline={main.timeline} within={canvas.bounds} during={winProof}
  stampMain="Wi-Fi CERTIFIED 7™"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
import { tokens } from "./tokens.js";

export interface ProofCardProps {
  badge?: string;
  title?: string;
  sub?: string;
  url?: string;
  stampMain?: string;
  stampSub?: string;
  note?: string;
}

export const defaultProps: ProofCardProps = {
  badge: "CHỨNG NHẬN CHÍNH THỨC",
  title: "Chuẩn Wi-Fi 7 (802.11be)",
  sub: "Wi-Fi Alliance chính thức công bố từ tháng 01/2024",
  url: "wi-fi.org/news-events/newsroom",
  stampMain: "Wi-Fi CERTIFIED 7™",
  stampSub: "Tháng 01/2024 · Wi-Fi Alliance",
  note: "Chứng chỉ toàn cầu đảm bảo khả năng tương thích và tốc độ vượt trội"
};

export function renderProofCard(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: ProofCardProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: \`
      <div class="proof-container">
        <div class="sec-header">
          <span class="badge badge-mint">\${p.badge}</span>
          <h2 class="title">\${p.title}</h2>
          <div class="sub">\${p.sub}</div>
        </div>

        <div class="card-wrapper">
          <div class="browser-bar">
            <div class="window-dots"><i></i><i></i><i></i></div>
            <span class="url-text">\${p.url}</span>
          </div>
          <div class="img-box">
            <img class="doc-img" src="data:image/png;base64,${wfaB64}" alt="Wi-Fi Alliance Press"/>
            <div class="highlight-rect"></div>
          </div>
          <div class="cert-stamp">
            <div class="stamp-icon">✓</div>
            <div class="stamp-text">
              <span class="st-main">\${p.stampMain}</span>
              <span class="st-sub">\${p.stampSub}</span>
            </div>
          </div>
        </div>

        <div class="bottom-note">
          <span class="note-icon">📜</span>
          <span class="note-text">\${p.note}</span>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
        box-sizing: border-box;
      }
      .proof-container {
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
        background: \${tokens.colors.badgeMintBg};
        color: \${tokens.colors.primary};
        border: 2px solid \${tokens.colors.borderPrimary};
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
      .sub { font-size: 26px; color: \${tokens.colors.textMuted}; max-width: 860px; text-align: center; }
      .card-wrapper {
        width: 100%;
        max-width: 920px;
        background: #11232c;
        border-radius: 24px;
        overflow: hidden;
        border: 2px solid \${tokens.colors.borderPrimary};
        box-shadow: 0 30px 60px rgba(0,0,0,0.6);
        position: relative;
        opacity: 0;
        transform: translateY(30px) scale(0.95);
      }
      .browser-bar {
        background: #0d1a21;
        padding: 14px 20px;
        display: flex;
        align-items: center;
        gap: 16px;
        border-bottom: 1px solid rgba(255,255,255,0.08);
      }
      .window-dots { display: flex; gap: 8px; }
      .window-dots i { width: 14px; height: 14px; border-radius: 50%; display: inline-block; }
      .window-dots i:nth-child(1) { background: #ff5f56; }
      .window-dots i:nth-child(2) { background: #ffbd2e; }
      .window-dots i:nth-child(3) { background: #27c93f; }
      .url-text { font-size: 18px; color: \${tokens.colors.textMuted}; font-family: monospace; background: rgba(255,255,255,0.05); padding: 4px 16px; border-radius: 6px; }
      .img-box { position: relative; width: 100%; height: 500px; background: #ffffff; overflow: hidden; display: flex; align-items: center; justify-content: center; }
      .doc-img { width: 100%; height: 100%; object-fit: cover; object-position: top center; }
      .doc-placeholder { color: #333; font-size: 32px; font-weight: bold; }
      .highlight-rect {
        position: absolute;
        top: 28%;
        left: 6%;
        width: 88%;
        height: 60px;
        border: 4px solid \${tokens.colors.accent};
        background: rgba(255, 194, 26, 0.25);
        border-radius: 8px;
        box-shadow: 0 0 25px \${tokens.colors.glowAccent};
        opacity: 0;
        transform: scale(0.9);
      }
      .cert-stamp {
        position: absolute;
        bottom: 24px;
        right: 24px;
        background: rgba(11, 26, 36, 0.95);
        border: 2px solid \${tokens.colors.primary};
        border-radius: 18px;
        padding: 16px 24px;
        display: flex;
        align-items: center;
        gap: 16px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.7);
        opacity: 0;
        transform: scale(0.6);
      }
      .stamp-icon {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: \${tokens.colors.primary};
        color: #0b1a24;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        font-weight: 900;
      }
      .stamp-text { display: flex; flex-direction: column; gap: 2px; }
      .st-main { font-size: 24px; font-weight: 800; color: #ffffff; }
      .st-sub { font-size: 18px; color: \${tokens.colors.primary}; font-weight: 600; }
      .bottom-note {
        margin-top: 36px;
        display: flex;
        align-items: center;
        gap: 16px;
        background: rgba(255,255,255,0.05);
        padding: 18px 28px;
        border-radius: 16px;
        max-width: 920px;
        opacity: 0;
        transform: translateY(20px);
      }
      .note-icon { font-size: 32px; }
      .note-text { font-size: 24px; color: \${tokens.colors.textMuted}; line-height: 1.35; }
    \`,
    setup: \`
      const rootEl = root;
      const secHeader = rootEl.querySelector('.sec-header');
      const cardWrapper = rootEl.querySelector('.card-wrapper');
      const hlRect = rootEl.querySelector('.highlight-rect');
      const certStamp = rootEl.querySelector('.cert-stamp');
      const btmNote = rootEl.querySelector('.bottom-note');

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

        const pW = Math.min(1, Math.max(0, (frame - 12) / 24));
        cardWrapper.style.opacity = pW.toString();
        cardWrapper.style.transform = 'translateY(' + (30 * (1 - easeOutCubic(pW))) + 'px) scale(' + (0.95 + 0.05 * easeOutCubic(pW)) + ')';

        const pHl = Math.min(1, Math.max(0, (frame - 36) / 20));
        hlRect.style.opacity = pHl.toString();
        hlRect.style.transform = 'scale(' + (0.9 + 0.1 * easeOutBack(pHl)) + ')';

        const pS = Math.min(1, Math.max(0, (frame - 48) / 22));
        certStamp.style.opacity = pS.toString();
        certStamp.style.transform = 'scale(' + (0.6 + 0.4 * easeOutBack(pS)) + ')';

        const pN = Math.min(1, Math.max(0, (frame - 72) / 20));
        btmNote.style.opacity = pN.toString();
        btmNote.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(pN))) + 'px)';
      };
    \`
  });

  return sealVisualTrack({
    id: "proof-card-track",
    timelineId: timeline.id,
    visualIr: "hypit.visual-ir@1",
    presents: [{
      id: "proof-card-present",
      order: 0,
      z: 30,
      span: window.span,
      elements: [{
        id: "proof-card-visual",
        kind: "program",
        order: 0,
        program,
        style: [
          { name: "position", value: "absolute" },
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 5. three-cards
// -------------------------------------------------------------
writeComponentPackage({
  name: "three-cards",
  summary: "Triple vertical feature card stack with custom SVG icons and status chips",
  renderFnName: "renderThreeCards",
  propsType: "ThreeCardsProps",
  allowedAttributes: ["badge", "title", "sub", "c1Name", "c1Chip", "c1Desc", "c2Name", "c2Chip", "c2Desc", "c3Name", "c3Chip", "c3Desc"],
  readmeCode: `# @sokinl/three-cards

3-pillar feature cards scene. Highlights key architecture components with animated icons, category badges, and staggered arrival.

## Props
- \`badge\` (string): Section badge (default: "KIẾN TRÚC MỚI")
- \`title\` (string): Headline
- \`c1Name\`, \`c1Chip\`, \`c1Desc\`: First pillar
- \`c2Name\`, \`c2Chip\`, \`c2Desc\`: Second pillar
- \`c3Name\`, \`c3Chip\`, \`c3Desc\`: Third pillar

## Timing
- 0–0.20 progress: Header slides down.
- 0.15–0.45 progress: Card 1 arrives.
- 0.35–0.65 progress: Card 2 arrives.
- 0.55–0.85 progress: Card 3 arrives.

## SVML Example
\`\`\`svml
<import as="cards" from="@sokinl/three-cards@1"/>
<cards:Scene id="cards-scene" timeline={main.timeline} within={canvas.bounds} during={winCards}
  title="3 Nâng Cấp Cốt Lõi"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
    html: \`
      <div class="cards-scene">
        <div class="sec-header">
          <span class="badge badge-yellow">\${p.badge}</span>
          <h2 class="title">\${p.title}</h2>
          <div class="sub">\${p.sub}</div>
        </div>

        <div class="cards-list">
          <div class="feature-card card-1">
            <div class="card-icon-box icon-cyan">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="\${tokens.colors.primary}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 12h20M2 12l5-5M2 12l5 5M22 12l-5-5M22 12l5 5"/>
              </svg>
            </div>
            <div class="card-body">
              <div class="card-top">
                <span class="card-name">\${p.c1Name}</span>
                <span class="chip chip-mint">\${p.c1Chip}</span>
              </div>
              <div class="card-desc">\${p.c1Desc}</div>
            </div>
          </div>

          <div class="feature-card card-2">
            <div class="card-icon-box icon-yellow">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="\${tokens.colors.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
              </svg>
            </div>
            <div class="card-body">
              <div class="card-top">
                <span class="card-name">\${p.c2Name}</span>
                <span class="chip chip-yellow">\${p.c2Chip}</span>
              </div>
              <div class="card-desc">\${p.c2Desc}</div>
            </div>
          </div>

          <div class="feature-card card-3">
            <div class="card-icon-box icon-mint">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="\${tokens.colors.primary}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
              </svg>
            </div>
            <div class="card-body">
              <div class="card-top">
                <span class="card-name">\${p.c3Name}</span>
                <span class="chip chip-mint">\${p.c3Chip}</span>
              </div>
              <div class="card-desc">\${p.c3Desc}</div>
            </div>
          </div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeAccentBg};
        color: \${tokens.colors.accent};
        border: 2px solid \${tokens.colors.borderAccent};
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
      .sub { font-size: 26px; color: \${tokens.colors.textMuted}; max-width: 860px; text-align: center; }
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
        background: \${tokens.colors.cardBg};
        border: 1px solid \${tokens.colors.borderMuted};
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
      .chip-mint { background: \${tokens.colors.badgeMintBg}; color: \${tokens.colors.primary}; }
      .chip-yellow { background: \${tokens.colors.badgeAccentBg}; color: \${tokens.colors.accent}; }
      .card-desc { font-size: 24px; color: \${tokens.colors.textMuted}; line-height: 1.35; }
    \`,
    setup: \`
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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 6. big-number
// -------------------------------------------------------------
writeComponentPackage({
  name: "big-number",
  summary: "Hero metric counter with glowing light beam and comparative multiplier strip",
  renderFnName: "renderBigNumber",
  propsType: "BigNumberProps",
  allowedAttributes: ["badge", "title", "sub", "targetNum", "unit", "tag", "side6Title", "side6Val", "mult", "side7Title", "side7Val"],
  readmeCode: `# @sokinl/big-number

Large focal stat number scene with real-time numeric counting animation, animated light beam underline, and bottom ratio comparison strip.

## Props
- \`badge\` (string): Section badge (default: "BĂNG THÔNG ĐỈNH")
- \`title\` (string): Headline
- \`targetNum\` (number/string): Final counting number (default: "23")
- \`unit\` (string): Unit label (default: "Gbps")
- \`tag\` (string): Disclaimer tag
- \`side6Title\`, \`side6Val\`: Comparative reference baseline
- \`mult\`: Multiplier badge text (default: "×2,4 LẦN")
- \`side7Title\`, \`side7Val\`: Target comparative value

## Timing
- 0–0.25 progress: Header arrives.
- 0.20–0.60 progress: Center counter counts up from 0 to targetNum; beam draws across.
- 0.60–1.00 progress: Comparative strip slides up.

## SVML Example
\`\`\`svml
<import as="bignum" from="@sokinl/big-number@1"/>
<bignum:Scene id="bignum-scene" timeline={main.timeline} within={canvas.bounds} during={winBignum}
  targetNum="23" unit="Gbps" mult="×2,4 LẦN"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
    html: \`
      <div class="bignum-scene">
        <div class="sec-header">
          <span class="badge badge-mint">\${p.badge}</span>
          <h2 class="title">\${p.title}</h2>
          <div class="sub">\${p.sub}</div>
        </div>

        <div class="hero-number-box">
          <div class="number-row">
            <span class="num-digits">0</span>
            <span class="num-unit">\${p.unit}</span>
          </div>
          <div class="shine-bar"></div>
          <div class="hero-tag">\${p.tag}</div>
        </div>

        <div class="compare-strip">
          <div class="col-side col-6">
            <span class="c-title">\${p.side6Title}</span>
            <span class="c-val">\${p.side6Val}</span>
          </div>
          <div class="arrow-box">
            <span class="arrow-mult">\${p.mult}</span>
            <div class="arrow-line">➔</div>
          </div>
          <div class="col-side col-7">
            <span class="c-title mint">\${p.side7Title}</span>
            <span class="c-val mint">\${p.side7Val}</span>
          </div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeMintBg};
        color: \${tokens.colors.primary};
        border: 2px solid \${tokens.colors.borderPrimary};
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
      .sub { font-size: 26px; color: \${tokens.colors.textMuted}; max-width: 860px; text-align: center; }
      .hero-number-box {
        width: 100%;
        max-width: 920px;
        background: \${tokens.colors.cardBg};
        border-radius: 36px;
        padding: 60px 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
        border: 2px solid \${tokens.colors.borderPrimary};
        box-shadow: 0 30px 60px rgba(0,0,0,0.5), 0 0 50px rgba(82, 214, 164, 0.2);
        margin-bottom: 40px;
        opacity: 0;
        transform: scale(0.85);
      }
      .number-row { display: flex; align-items: baseline; gap: 20px; }
      .num-digits {
        font-size: 200px;
        font-weight: 900;
        color: \${tokens.colors.primary};
        line-height: 0.9;
        letter-spacing: -4px;
        text-shadow: 0 0 50px \${tokens.colors.glowPrimary};
      }
      .num-unit { font-size: 72px; font-weight: 800; color: #ffffff; }
      .shine-bar {
        width: 360px;
        height: 8px;
        background: linear-gradient(90deg, transparent, \${tokens.colors.primary}, transparent);
        border-radius: 4px;
        margin: 24px 0;
        transform: scaleX(0);
      }
      .hero-tag { font-size: 24px; color: \${tokens.colors.textMuted}; text-transform: uppercase; letter-spacing: 2px; font-weight: 700; }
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
      .c-title { font-size: 24px; color: \${tokens.colors.textMuted}; font-weight: 700; }
      .c-title.mint { color: \${tokens.colors.primary}; }
      .c-val { font-size: 38px; font-weight: 800; color: #ffffff; }
      .c-val.mint { color: \${tokens.colors.primary}; text-shadow: 0 0 20px \${tokens.colors.glowPrimary}; }
      .arrow-box { display: flex; flex-direction: column; align-items: center; gap: 4px; }
      .arrow-mult { background: \${tokens.colors.badgeAccentBg}; color: \${tokens.colors.accent}; border: 1px solid \${tokens.colors.borderAccent}; padding: 4px 16px; border-radius: 999px; font-size: 22px; font-weight: 800; }
      .arrow-line { font-size: 32px; color: \${tokens.colors.accent}; }
    \`,
    setup: \`
      const rootEl = root;
      const secHeader = rootEl.querySelector('.sec-header');
      const heroBox = rootEl.querySelector('.hero-number-box');
      const numDigits = rootEl.querySelector('.num-digits');
      const shineBar = rootEl.querySelector('.shine-bar');
      const cmpStrip = rootEl.querySelector('.compare-strip');
      const targetVal = \${target};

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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 7. karaoke
// -------------------------------------------------------------
writeComponentPackage({
  name: "karaoke",
  summary: "Word-synchronized karaoke subtitle container operating over the full film timeline",
  renderFnName: "renderKaraoke",
  propsType: "KaraokeProps",
  allowedAttributes: ["cuesJson"],
  readmeCode: `# @sokinl/karaoke

Dynamic word-by-word karaoke subtitle track. Receives cues with word-level or character-proportional timings and highlights the active word in real time matching speech audio.

## Props
- \`cues\` (Array<KaraokeCue>): Array of subtitle cues with timestamps and word boundaries
- \`cuesJson\` (string): Serialized JSON array of cues

## Timing
- Real-time global synchronization: \`t = frame / 30.0\`
- Seamlessly activates active subtitle cue and highlights current spoken word.

## SVML Example
\`\`\`svml
<import as="karaoke" from="@sokinl/karaoke@1"/>
<karaoke:Scene id="karaoke-scene" timeline={main.timeline} within={captionFrame} during={fullWindow}/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
  cues: [
    {
      idx: 1,
      start: 0.0,
      end: 2.0,
      text: "Wi-Fi 7 nhanh gấp 2,4 lần Wi-Fi 6?",
      words: [
        { word: "Wi-Fi", start: 0.0, end: 0.3 },
        { word: "7", start: 0.3, end: 0.5 },
        { word: "nhanh", start: 0.5, end: 0.8 },
        { word: "gấp", start: 0.8, end: 1.1 },
        { word: "2,4", start: 1.1, end: 1.4 },
        { word: "lần", start: 1.4, end: 1.7 },
        { word: "Wi-Fi", start: 1.7, end: 2.0 }
      ]
    }
  ]
};

export function renderKaraoke(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: KaraokeProps = defaultProps) {
  let cues = userProps.cues || [];
  if (userProps.cuesJson) {
    try {
      cues = JSON.parse(userProps.cuesJson);
    } catch (e) {}
  }
  if (!cues || cues.length === 0) {
    const candidates = [
      path.resolve("./assets/cues.json"),
      path.resolve("../demo/assets/cues.json"),
      path.resolve(__render_dirname, "cues.json"),
      path.resolve(__render_dirname, "../src/cues.json")
    ];
    for (const cPath of candidates) {
      if (fs.existsSync(cPath)) {
        try {
          const loaded = JSON.parse(fs.readFileSync(cPath, "utf-8"));
          if (loaded && loaded.length > 0) {
            cues = loaded;
            break;
          }
        } catch (e) {}
      }
    }
  }
  if (!cues || cues.length === 0) {
    cues = defaultProps.cues || [];
  }
  const cuesJson = JSON.stringify(cues);

  const program = htmlVisual({
    html: \`
      <div class="karaoke-container">
        <div class="caption-pill" id="capBox">
          <div class="caption-content" id="capText"></div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        font-family: \${tokens.typography.fontFamily};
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
        padding: 16px 36px;
        border-radius: 999px;
        background: rgba(11, 26, 36, 0.85);
        backdrop-filter: blur(12px);
        border: 2px solid \${tokens.colors.borderPrimary};
        box-shadow: 0 10px 30px rgba(0,0,0,0.6);
        transition: opacity 0.15s ease;
      }
      .caption-content {
        font-size: 52px;
        font-weight: 800;
        text-align: center;
        line-height: 1.35;
        letter-spacing: -0.5px;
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
        color: \${tokens.colors.accent};
        text-shadow: 0 0 20px \${tokens.colors.glowAccent};
        transform: scale(1.08);
      }
    \`,
    setup: \`
      const rootEl = root;
      const capBox = rootEl.querySelector('#capBox');
      const capText = rootEl.querySelector('#capText');
      const cues = \${cuesJson};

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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 8. tree-branches (New 1)
// -------------------------------------------------------------
writeComponentPackage({
  name: "tree-branches",
  summary: "Hierarchical architecture diagram with 1 root and 3 branches with animated lines",
  renderFnName: "renderTreeBranches",
  propsType: "TreeBranchesProps",
  allowedAttributes: ["badge", "rootTitle", "rootSub", "b1Title", "b1Desc", "b2Title", "b2Desc", "b3Title", "b3Desc", "bottomNote"],
  readmeCode: `# @sokinl/tree-branches

Hierarchical tree diagram component. Represents a core standard branching into 3 key technological pillars with animated SVG connecting conduits.

## Props
- \`badge\` (string): Section badge (default: "BÍ MẬT CÔNG NGHỆ")
- \`rootTitle\`, \`rootSub\`: Root parent node
- \`b1Title\`, \`b1Desc\`: Branch 1 (Left - 320 MHz)
- \`b2Title\`, \`b2Desc\`: Branch 2 (Center - 4096-QAM)
- \`b3Title\`, \`b3Desc\`: Branch 3 (Right - MLO)
- \`bottomNote\`: Summary footer

## Timing
- 0–0.25 progress: Root node scales into position.
- 0.20–0.50 progress: Curved connector branches draw outwards.
- 0.35–0.80 progress: 3 branch cards pop in sequentially.
- 0.70–1.00 progress: Bottom note reveals.

## SVML Example
\`\`\`svml
<import as="tree" from="@sokinl/tree-branches@1"/>
<tree:Scene id="tree-scene" timeline={main.timeline} within={canvas.bounds} during={winTree}
  rootTitle="Wi-Fi 7 (802.11be)" b1Title="320 MHz" b2Title="4096-QAM" b3Title="MLO"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
    html: \`
      <div class="tree-scene">
        <div class="sec-header">
          <span class="badge badge-mint">\${p.badge}</span>
          <div class="root-card">
            <span class="root-title">\${p.rootTitle}</span>
            <span class="root-sub">\${p.rootSub}</span>
          </div>
        </div>

        <div class="branches-area">
          <div class="branch-card branch-1">
            <div class="b-icon">↔</div>
            <div class="b-content">
              <span class="b-title">\${p.b1Title}</span>
              <span class="b-desc">\${p.b1Desc}</span>
            </div>
          </div>

          <div class="branch-card branch-2">
            <div class="b-icon">◆</div>
            <div class="b-content">
              <span class="b-title">\${p.b2Title}</span>
              <span class="b-desc">\${p.b2Desc}</span>
            </div>
          </div>

          <div class="branch-card branch-3">
            <div class="b-icon">⛓</div>
            <div class="b-content">
              <span class="b-title">\${p.b3Title}</span>
              <span class="b-desc">\${p.b3Desc}</span>
            </div>
          </div>
        </div>

        <div class="bottom-pill">
          <span class="pill-icon">⚡</span>
          <span class="pill-text">\${p.bottomNote}</span>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeMintBg};
        color: \${tokens.colors.primary};
        border: 2px solid \${tokens.colors.borderPrimary};
      }
      .root-card {
        padding: 24px 48px;
        border-radius: 24px;
        background: \${tokens.colors.cardBg};
        border: 2px solid \${tokens.colors.primary};
        box-shadow: 0 0 40px rgba(82, 214, 164, 0.25);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }
      .root-title { font-size: 48px; font-weight: 800; color: #ffffff; }
      .root-sub { font-size: 22px; color: \${tokens.colors.primary}; font-weight: 600; }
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
        background: \${tokens.colors.cardBg};
        border: 1px solid \${tokens.colors.borderMuted};
        box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        opacity: 0;
        transform: translateY(30px);
      }
      .branch-2 { border: 2px solid \${tokens.colors.borderAccent}; }
      .branch-3 { border: 2px solid \${tokens.colors.borderPrimary}; }
      .b-icon {
        width: 70px;
        height: 70px;
        border-radius: 18px;
        background: rgba(255,255,255,0.06);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 38px;
        color: \${tokens.colors.primary};
        flex-shrink: 0;
      }
      .branch-2 .b-icon { color: \${tokens.colors.accent}; }
      .b-content { display: flex; flex-direction: column; gap: 4px; }
      .b-title { font-size: 32px; font-weight: 800; color: #ffffff; }
      .b-desc { font-size: 22px; color: \${tokens.colors.textMuted}; }
      .bottom-pill {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 18px 32px;
        border-radius: 16px;
        background: rgba(82, 214, 164, 0.08);
        border: 1px solid \${tokens.colors.borderPrimary};
        opacity: 0;
        transform: translateY(20px);
      }
      .pill-icon { font-size: 28px; }
      .pill-text { font-size: 24px; color: #ffffff; font-weight: 600; }
    \`,
    setup: \`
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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 9. compare-table (New 2)
// -------------------------------------------------------------
writeComponentPackage({
  name: "compare-table",
  summary: "Structured 2-column by 3-row comparative matrix with highlighted active column",
  renderFnName: "renderCompareTable",
  propsType: "CompareTableProps",
  allowedAttributes: ["badge", "title", "col1Header", "col2Header", "r1Label", "r1V1", "r1V2", "r2Label", "r2V1", "r2V2", "r3Label", "r3V1", "r3V2"],
  readmeCode: `# @sokinl/compare-table

Detailed 2-column by 3-row comparison table. Highlights key technical differences across parameters with active column glowing accent.

## Props
- \`badge\` (string): Section badge (default: "SO SÁNH CHI TIẾT")
- \`title\` (string): Headline
- \`col1Header\`: Column 1 Header (Wi-Fi 6)
- \`col2Header\`: Column 2 Header (Wi-Fi 7)
- \`r1Label\`, \`r1V1\`, \`r1V2\`: Row 1 parameters
- \`r2Label\`, \`r2V1\`, \`r2V2\`: Row 2 parameters
- \`r3Label\`, \`r3V1\`, \`r3V2\`: Row 3 parameters

## Timing
- 0–0.20 progress: Header & table headers drop in.
- 0.20–0.45 progress: Row 1 reveals.
- 0.40–0.65 progress: Row 2 reveals.
- 0.60–0.85 progress: Row 3 reveals.
- 0.75–1.00 progress: Highlight glow pulsates on column 2.

## SVML Example
\`\`\`svml
<import as="table" from="@sokinl/compare-table@1"/>
<table:Scene id="table-scene" timeline={main.timeline} within={canvas.bounds} during={winTable}
  col1Header="Wi-Fi 6" col2Header="Wi-Fi 7"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
    html: \`
      <div class="table-scene">
        <div class="sec-header">
          <span class="badge badge-yellow">\${p.badge}</span>
          <h2 class="title">\${p.title}</h2>
        </div>

        <div class="table-wrapper">
          <div class="table-header-row">
            <div class="th th-param">Tiêu chí</div>
            <div class="th th-col1">\${p.col1Header}</div>
            <div class="th th-col2 mint">\${p.col2Header}</div>
          </div>

          <div class="t-row row-1">
            <div class="td td-param">\${p.r1Label}</div>
            <div class="td td-val1">\${p.r1V1}</div>
            <div class="td td-val2 mint">\${p.r1V2}</div>
          </div>

          <div class="t-row row-2">
            <div class="td td-param">\${p.r2Label}</div>
            <div class="td td-val1">\${p.r2V1}</div>
            <div class="td td-val2 mint">\${p.r2V2}</div>
          </div>

          <div class="t-row row-3">
            <div class="td td-param">\${p.r3Label}</div>
            <div class="td td-val1">\${p.r3V1}</div>
            <div class="td td-val2 mint">\${p.r3V2}</div>
          </div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeAccentBg};
        color: \${tokens.colors.accent};
        border: 2px solid \${tokens.colors.borderAccent};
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
        background: \${tokens.colors.cardBg};
        border-radius: 28px;
        overflow: hidden;
        border: 1px solid \${tokens.colors.borderMuted};
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
      }
      .table-header-row {
        display: flex;
        background: rgba(11, 26, 36, 0.9);
        padding: 24px 30px;
        border-bottom: 2px solid rgba(255,255,255,0.1);
        font-weight: 800;
        font-size: 28px;
      }
      .th-param { width: 32%; color: \${tokens.colors.textMuted}; }
      .th-col1 { width: 34%; color: #ffffff; text-align: center; }
      .th-col2 { width: 34%; text-align: center; }
      .th-col2.mint { color: \${tokens.colors.primary}; text-shadow: 0 0 15px \${tokens.colors.glowPrimary}; }
      .t-row {
        display: flex;
        align-items: center;
        padding: 28px 30px;
        border-bottom: 1px solid rgba(255,255,255,0.08);
        opacity: 0;
        transform: translateY(20px);
      }
      .t-row:last-child { border-bottom: none; }
      .td-param { width: 32%; font-size: 26px; font-weight: 700; color: #ffffff; }
      .td-val1 { width: 34%; font-size: 24px; color: \${tokens.colors.textMuted}; text-align: center; font-weight: 600; }
      .td-val2 { width: 34%; font-size: 26px; font-weight: 800; text-align: center; }
      .td-val2.mint { color: \${tokens.colors.primary}; }
    \`,
    setup: \`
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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 10. verdict-stat (New 3)
// -------------------------------------------------------------
writeComponentPackage({
  name: "verdict-stat",
  summary: "High-impact verdict scene with prominent 'KHÔNG' warning banner and reality breakdown",
  renderFnName: "renderVerdictStat",
  propsType: "VerdictStatProps",
  allowedAttributes: ["badge", "bigWord", "verdict", "sub", "example"],
  readmeCode: `# @sokinl/verdict-stat

Reality check and limitation verdict scene. Delivers high retention punch with giant warning text and concrete example cards.

## Props
- \`badge\` (string): Section badge (default: "THỰC TẾ CẦN BIẾT")
- \`bigWord\` (string): High impact centerpiece word (default: "KHÔNG")
- \`verdict\` (string): Main takeaway
- \`sub\` (string): Explanation details
- \`example\` (string): Real-world example (e.g. 300 Mbps broadband)

## Timing
- 0–0.25 progress: Giant word slams onto screen with elastic recoil.
- 0.25–0.60 progress: Main verdict container slides in.
- 0.55–0.90 progress: Detailed explanation and example card appear.

## SVML Example
\`\`\`svml
<import as="verdict" from="@sokinl/verdict-stat@1"/>
<verdict:Scene id="verdict-scene" timeline={main.timeline} within={canvas.bounds} during={winVerdict}
  bigWord="KHÔNG" verdict="Chỉ nhanh hơn đoạn router – máy"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
}

export const defaultProps: VerdictStatProps = {
  badge: "THỰC TẾ CẦN BIẾT",
  bigWord: "KHÔNG",
  verdict: "Chỉ nhanh hơn ở đoạn Router ➔ Thiết bị",
  sub: "Gói cước mạng Internet nhà bạn bao nhiêu, tốc độ ra ngoài vẫn là bấy nhiêu.",
  example: "Ví dụ: Gói 300 Mbps vẫn là 300 Mbps, không thể tự tăng lên 23 Gbps."
};

export function renderVerdictStat(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps: VerdictStatProps = defaultProps) {
  const p = { ...defaultProps, ...userProps };
  const durationFrames = Math.max(1, (window.span.endFrameExclusive - window.span.startFrame));
  const durationSec = durationFrames / 30.0;

  const program = htmlVisual({
    html: \`
      <div class="verdict-scene">
        <div class="sec-header">
          <span class="badge badge-accent">\${p.badge}</span>
        </div>

        <div class="big-word-box">
          <div class="big-word">\${p.bigWord}</div>
          <div class="word-subtitle">Wi-Fi 7 có tự động làm mạng nhanh hơn?</div>
        </div>

        <div class="verdict-card">
          <div class="vc-icon">⚠️</div>
          <div class="vc-content">
            <span class="vc-title">\${p.verdict}</span>
            <span class="vc-desc">\${p.sub}</span>
          </div>
        </div>

        <div class="example-card">
          <span class="ex-icon">💡</span>
          <span class="ex-text">\${p.example}</span>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeAccentBg};
        color: \${tokens.colors.accent};
        border: 2px solid \${tokens.colors.borderAccent};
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
        color: \${tokens.colors.accent};
        line-height: 1;
        letter-spacing: -2px;
        text-shadow: 0 0 50px \${tokens.colors.glowAccent}, 0 8px 30px rgba(0,0,0,0.8);
      }
      .word-subtitle { font-size: 30px; font-weight: 700; color: #ffffff; margin-top: 10px; text-align: center; }
      .verdict-card {
        width: 100%;
        max-width: 920px;
        background: \${tokens.colors.cardBg};
        border-radius: 28px;
        padding: 32px 36px;
        display: flex;
        align-items: center;
        gap: 28px;
        border: 2px solid \${tokens.colors.borderAccent};
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        margin-bottom: 28px;
        opacity: 0;
        transform: translateY(30px);
      }
      .vc-icon { font-size: 56px; flex-shrink: 0; }
      .vc-content { display: flex; flex-direction: column; gap: 8px; }
      .vc-title { font-size: 34px; font-weight: 800; color: #ffffff; }
      .vc-desc { font-size: 24px; color: \${tokens.colors.textMuted}; line-height: 1.35; }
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
      .ex-text { font-size: 22px; color: \${tokens.colors.textMuted}; font-weight: 600; line-height: 1.35; }
    \`,
    setup: \`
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
        exCard.style.opacity = pEx.toString();
        exCard.style.transform = 'translateY(' + (20 * (1 - easeOutCubic(pEx))) + 'px)';
      };
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 11. flow-steps (New 4)
// -------------------------------------------------------------
writeComponentPackage({
  name: "flow-steps",
  summary: "Sequential 4-step adoption prerequisite workflow with animated connection progress",
  renderFnName: "renderFlowSteps",
  propsType: "FlowStepsProps",
  allowedAttributes: ["badge", "title", "s1Title", "s1Desc", "s2Title", "s2Desc", "s3Title", "s3Desc", "s4Title", "s4Desc"],
  readmeCode: `# @sokinl/flow-steps

4-step sequential prerequisite workflow scene. Displays conditions required to realize full benefits with staggered node illumination.

## Props
- \`badge\` (string): Section badge (default: "ĐIỀU KIỆN SỬ DỤNG")
- \`title\` (string): Headline
- \`s1Title\`, \`s1Desc\`: Step 1
- \`s2Title\`, \`s2Desc\`: Step 2
- \`s3Title\`, \`s3Desc\`: Step 3
- \`s4Title\`, \`s4Desc\`: Step 4

## Timing
- 0–0.20 progress: Header drops in.
- 0.15, 0.35, 0.55, 0.75 progress: Steps 1 through 4 sequentially illuminate.

## SVML Example
\`\`\`svml
<import as="flow" from="@sokinl/flow-steps@1"/>
<flow:Scene id="flow-scene" timeline={main.timeline} within={canvas.bounds} during={winFlow}
  title="4 Yếu Tố Để Thấy Khác Biệt"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
    html: \`
      <div class="flow-scene">
        <div class="sec-header">
          <span class="badge badge-mint">\${p.badge}</span>
          <h2 class="title">\${p.title}</h2>
        </div>

        <div class="steps-list">
          <div class="step-card s1">
            <div class="step-num">01</div>
            <div class="step-body">
              <span class="step-title">\${p.s1Title}</span>
              <span class="step-desc">\${p.s1Desc}</span>
            </div>
          </div>

          <div class="step-card s2">
            <div class="step-num">02</div>
            <div class="step-body">
              <span class="step-title">\${p.s2Title}</span>
              <span class="step-desc">\${p.s2Desc}</span>
            </div>
          </div>

          <div class="step-card s3">
            <div class="step-num">03</div>
            <div class="step-body">
              <span class="step-title">\${p.s3Title}</span>
              <span class="step-desc">\${p.s3Desc}</span>
            </div>
          </div>

          <div class="step-card s4">
            <div class="step-num">04</div>
            <div class="step-body">
              <span class="step-title">\${p.s4Title}</span>
              <span class="step-desc">\${p.s4Desc}</span>
            </div>
          </div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeMintBg};
        color: \${tokens.colors.primary};
        border: 2px solid \${tokens.colors.borderPrimary};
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
        background: \${tokens.colors.cardBg};
        border: 1px solid \${tokens.colors.borderMuted};
        opacity: 0;
        transform: translateX(-30px);
      }
      .s4 { border: 2px solid \${tokens.colors.borderPrimary}; }
      .step-num {
        font-size: 36px;
        font-weight: 900;
        color: \${tokens.colors.primary};
        background: \${tokens.colors.badgeMintBg};
        padding: 12px 18px;
        border-radius: 14px;
        border: 1px solid \${tokens.colors.borderPrimary};
      }
      .step-body { display: flex; flex-direction: column; gap: 4px; }
      .step-title { font-size: 30px; font-weight: 800; color: #ffffff; }
      .step-desc { font-size: 22px; color: \${tokens.colors.textMuted}; }
    \`,
    setup: \`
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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

// -------------------------------------------------------------
// 12. outro-cta (New 5)
// -------------------------------------------------------------
writeComponentPackage({
  name: "outro-cta",
  summary: "Outro engagement screen with closing discussion prompt and SoKinL AI brand signature",
  renderFnName: "renderOutroCta",
  propsType: "OutroCtaProps",
  allowedAttributes: ["badge", "question", "chipCta", "brandName", "brandTagline", "url"],
  readmeCode: `# @sokinl/outro-cta

Outro call-to-action scene for social video completion. Prompts audience discussion in comments and reinforces SoKinL AI brand identity.

## Props
- \`badge\` (string): Section badge (default: "TỔNG KẾT")
- \`question\` (string): Call to action question
- \`chipCta\` (string): Interactive comment prompt button
- \`brandName\`, \`brandTagline\`, \`url\`: Brand signature block

## Timing
- 0–0.30 progress: Question drops into focus.
- 0.25–0.65 progress: Interactive comment chip pulses with accent color.
- 0.60–1.00 progress: SoKinL AI brand footer reveals.

## SVML Example
\`\`\`svml
<import as="outro" from="@sokinl/outro-cta@1"/>
<outro:Scene id="outro-scene" timeline={main.timeline} within={canvas.bounds} during={winOutro}
  question="Router nhà bạn đang là Wi-Fi mấy?"/>
\`\`\`
`,
  renderTsCode: `import { sealVisualTrack } from "@hypit/composition";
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
    html: \`
      <div class="outro-scene">
        <div class="sec-header">
          <span class="badge badge-mint">\${p.badge}</span>
        </div>

        <div class="question-box">
          <h2 class="q-title">\${p.question}</h2>
          <div class="cta-chip">\${p.chipCta}</div>
        </div>

        <div class="brand-card">
          <div class="brand-logo-mark">⚡</div>
          <div class="brand-info">
            <span class="b-name">\${p.brandName}</span>
            <span class="b-tagline">\${p.brandTagline}</span>
            <span class="b-url">\${p.url}</span>
          </div>
        </div>
      </div>
    \`,
    css: \`
      :scope {
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 25%, \${tokens.colors.bgTeal} 0%, \${tokens.colors.bgDark} 75%);
        font-family: \${tokens.typography.fontFamily};
        color: \${tokens.colors.text};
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
        background: \${tokens.colors.badgeMintBg};
        color: \${tokens.colors.primary};
        border: 2px solid \${tokens.colors.borderPrimary};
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
        background: \${tokens.colors.accent};
        color: #0b1a24;
        font-size: 30px;
        font-weight: 800;
        box-shadow: 0 0 30px \${tokens.colors.glowAccent};
      }
      .brand-card {
        width: 100%;
        max-width: 860px;
        background: \${tokens.colors.cardBg};
        border-radius: 28px;
        padding: 32px 40px;
        display: flex;
        align-items: center;
        gap: 28px;
        border: 2px solid \${tokens.colors.borderPrimary};
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        opacity: 0;
        transform: translateY(30px);
      }
      .brand-logo-mark {
        width: 80px;
        height: 80px;
        border-radius: 22px;
        background: \${tokens.colors.primary};
        color: #0b1a24;
        font-size: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
      }
      .brand-info { display: flex; flex-direction: column; gap: 4px; }
      .b-name { font-size: 34px; font-weight: 900; color: #ffffff; letter-spacing: -0.5px; }
      .b-tagline { font-size: 22px; color: \${tokens.colors.textMuted}; }
      .b-url { font-size: 20px; color: \${tokens.colors.primary}; font-family: monospace; margin-top: 4px; }
    \`,
    setup: \`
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
    \`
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
          { name: "left", value: \`\${within.xPx}px\` },
          { name: "top", value: \`\${within.yPx}px\` },
          { name: "width", value: \`\${within.widthPx}px\` },
          { name: "height", value: \`\${within.heightPx}px\` }
        ]
      }]
    }]
  });
}
`
});

console.log("=== All 12 Packages Generated Successfully ===");
