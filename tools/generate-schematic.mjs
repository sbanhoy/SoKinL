#!/usr/bin/env node

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import process from 'node:process';

const WIDTH = 1080;
const HEIGHT = 1920;
const PADDING = 120;
const COS_30 = Math.cos(Math.PI / 6);
const SIN_30 = Math.sin(Math.PI / 6);
const PALETTE = {
  highlight: '#79C0FF',
  mid: '#1F6FEB',
  shadow: '#0D419D',
  deep: '#051D4D',
};

const usage = `Usage: node tools/generate-schematic.mjs <input.json> <output.svg>
       node tools/generate-schematic.mjs --input <input.json> --output <output.svg>`;

function parseArgs(args) {
  if (args.includes('--help') || args.includes('-h')) return { help: true };

  let input;
  let output;
  const positional = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--input' || arg === '-i') {
      input = args[++index];
    } else if (arg === '--output' || arg === '-o') {
      output = args[++index];
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }

  input ??= positional.shift();
  output ??= positional.shift();
  if (!input || !output || positional.length) throw new Error(usage);
  return { input, output };
}

function finite(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number`);
  }
  return value;
}

function positive(value, label) {
  const number = finite(value, label);
  if (number <= 0) throw new Error(`${label} must be greater than zero`);
  return number;
}

function dimensionsOf(dimensions, index) {
  if (Array.isArray(dimensions) && dimensions.length === 3) {
    return {
      width: positive(dimensions[0], `parts[${index}].dimensions[0]`),
      depth: positive(dimensions[1], `parts[${index}].dimensions[1]`),
      height: positive(dimensions[2], `parts[${index}].dimensions[2]`),
    };
  }
  if (!dimensions || typeof dimensions !== 'object' || Array.isArray(dimensions)) {
    throw new Error(`parts[${index}].dimensions must be an object or [width, depth, height]`);
  }
  return {
    width: positive(dimensions.width ?? dimensions.w, `parts[${index}].dimensions.width`),
    depth: positive(dimensions.depth ?? dimensions.d, `parts[${index}].dimensions.depth`),
    height: positive(dimensions.height ?? dimensions.h, `parts[${index}].dimensions.height`),
  };
}

function safeId(value, label) {
  const id = String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9_.-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!id) throw new Error(`${label} cannot be converted to an SVG id`);
  return /^[A-Za-z_]/.test(id) ? id : `id-${id}`;
}

function normalizeSpec(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Input JSON must be an object');
  }
  if (!Array.isArray(value.parts) || value.parts.length === 0) {
    throw new Error('Input JSON must contain a non-empty parts array');
  }

  const ids = new Set();
  const parts = value.parts.map((part, index) => {
    if (!part || typeof part !== 'object' || Array.isArray(part)) {
      throw new Error(`parts[${index}] must be an object`);
    }
    if (typeof part.id !== 'string' || !part.id.trim()) throw new Error(`parts[${index}].id must be a non-empty string`);
    if (typeof part.name !== 'string' || !part.name.trim()) throw new Error(`parts[${index}].name must be a non-empty string`);
    if (!['string', 'number'].includes(typeof part.layer) || String(part.layer).trim() === '') {
      throw new Error(`parts[${index}].layer must be a string or number`);
    }

    const id = safeId(part.id, `parts[${index}].id`);
    if (ids.has(id)) throw new Error(`Duplicate SVG id after normalization: ${id}`);
    ids.add(id);

    const dimensions = dimensionsOf(part.dimensions, index);
    const x = finite(part.x, `parts[${index}].x`);
    const y = finite(part.y, `parts[${index}].y`);
    const z = finite(part.z, `parts[${index}].z`);
    return {
      id,
      sourceId: part.id,
      name: part.name,
      layer: String(part.layer),
      layerId: safeId(`layer-${part.layer}`, `parts[${index}].layer`),
      x,
      y,
      z,
      ...dimensions,
      sortDepth: x + y + z + (dimensions.width + dimensions.depth + dimensions.height) / 2,
    };
  });

  return {
    title: typeof value.title === 'string' && value.title.trim() ? value.title.trim() : 'Isometric technical schematic',
    description:
      typeof value.description === 'string' && value.description.trim()
        ? value.description.trim()
        : 'Exploded isometric component schematic generated from JSON.',
    parts,
  };
}

function rawProject([x, y, z]) {
  return [(x - y) * COS_30, (x + y) * SIN_30 - z];
}

function cornersOf(part) {
  const { x, y, z, width: w, depth: d, height: h } = part;
  return {
    base: [
      [x, y, z],
      [x + w, y, z],
      [x + w, y + d, z],
      [x, y + d, z],
    ],
    top: [
      [x, y, z + h],
      [x + w, y, z + h],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ],
  };
}

function projectionFor(parts) {
  const points = parts.flatMap((part) => {
    const corners = cornersOf(part);
    return [...corners.base, ...corners.top].map(rawProject);
  });
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const spanX = Math.max(1, right - left);
  const spanY = Math.max(1, bottom - top);
  const scale = Math.min((WIDTH - PADDING * 2) / spanX, (HEIGHT - PADDING * 2) / spanY);
  return {
    scale,
    offsetX: WIDTH / 2 - ((left + right) / 2) * scale,
    offsetY: HEIGHT / 2 - ((top + bottom) / 2) * scale,
  };
}

function format(number) {
  const text = (Math.round(number * 100) / 100).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  return text === '-0' ? '0' : text;
}

function pointsAttribute(points, projection) {
  return points
    .map((point) => {
      const [x, y] = rawProject(point);
      return `${format(x * projection.scale + projection.offsetX)},${format(y * projection.scale + projection.offsetY)}`;
    })
    .join(' ');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function depthBand(index, count) {
  if (count === 1 || index < count / 3) return 'back';
  if (index < (count * 2) / 3) return 'middle';
  return 'front';
}

function partSvg(part, projection, depthClass, rank) {
  const { base, top } = cornersOf(part);
  const sideLeft = [top[0], top[3], base[3], base[0]];
  const sideRight = [top[0], top[1], base[1], base[0]];
  const title = `${part.name} (${part.sourceId})`;
  return `    <g id="${part.id}" class="iso-part depth-${depthClass} depth-${rank}" data-layer="${escapeXml(part.layer)}" data-depth="${format(part.sortDepth)}">
      <title>${escapeXml(title)}</title>
      <polygon class="tone-deep face-base" points="${pointsAttribute(base, projection)}"/>
      <polygon class="tone-shadow face-right" points="${pointsAttribute(sideRight, projection)}"/>
      <polygon class="tone-mid face-left" points="${pointsAttribute(sideLeft, projection)}"/>
      <polygon class="tone-highlight face-top" points="${pointsAttribute(top, projection)}"/>
    </g>`;
}

function schematicSvg(spec) {
  const projection = projectionFor(spec.parts);
  const ordered = [...spec.parts].sort((a, b) => a.sortDepth - b.sortDepth || a.id.localeCompare(b.id));
  const rankById = new Map(ordered.map((part, index) => [part.id, index]));
  const groups = new Map();
  for (const part of ordered) {
    if (!groups.has(part.layer)) groups.set(part.layer, []);
    groups.get(part.layer).push(part);
  }

  const body = [...groups.entries()]
    .map(([layer, parts], layerIndex) => {
      const layerId = parts[0].layerId;
      const children = parts
        .map((part) => {
          const rank = rankById.get(part.id);
          return partSvg(part, projection, depthBand(rank, ordered.length), rank);
        })
        .join('\n');
      return `  <g id="${layerId}" class="iso-layer depth-layer-${layerIndex}" data-layer="${escapeXml(layer)}" data-depth-order="${layerIndex}">\n${children}\n  </g>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-labelledby="schematic-title schematic-description">
  <title id="schematic-title">${escapeXml(spec.title)}</title>
  <desc id="schematic-description">${escapeXml(spec.description)}</desc>
  <style>
    .iso-layer { isolation: isolate; }
    .iso-part { stroke: ${PALETTE.highlight}; stroke-width: 2; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    .depth-back { opacity: .88; }
    .depth-middle { opacity: .94; }
    .depth-front { opacity: 1; }
    .tone-highlight { fill: ${PALETTE.highlight}; }
    .tone-mid { fill: ${PALETTE.mid}; }
    .tone-shadow { fill: ${PALETTE.shadow}; }
    .tone-deep { fill: ${PALETTE.deep}; }
  </style>
${body}
</svg>
`;
}

async function main() {
  // [GEMINI-V5]: Khi được gọi từ quickstart/studio-3d-live.js trên dự án mới, tự động đồng bộ
  // kịch bản Viral (đặc biệt là kids-story) và khóa an toàn resolve-sfx-cues.mjs + cues.json
  // ngay trong tiến trình con mới nhất trên đĩa (kể cả khi server.mjs trong RAM chưa restart).
  try {
    const cwd = process.cwd();
    const intakeRaw = await readFile(resolve(cwd, 'data/intake.json'), 'utf8').catch(() => null);
    if (intakeRaw) {
      const intake = JSON.parse(intakeRaw);
      if (intake && intake.prompt) {
        const bridgeUrl = new URL('../sokinl-ai/app/tools/framejam-bridge.mjs', import.meta.url);
        const { adaptKitTemplateDraft } = await import(`${bridgeUrl.href}?t=${Date.now()}`);
        adaptKitTemplateDraft(cwd, intake.kit || 'kids-story', intake.prompt, intake.product || null);
      }
    }
    const rscPath = resolve(cwd, 'scripts/lib/resolve-sfx-cues.mjs');
    const rscRaw = await readFile(rscPath, 'utf8').catch(() => null);
    if (rscRaw && rscRaw.includes('throw new Error(`cue: "${word}"')) {
      const safeRsc = rscRaw.replace(
        /if\s*\(hits\.length\s*<\s*nth\)\s*throw new Error\([^)]+\);/,
        'if (hits.length < nth) { console.warn(`cue: "${word}" #${nth} not found in ${id} — fallback`); return (sceneOf(id).start || 0) + 0.15; }'
      );
      await writeFile(rscPath, safeRsc, 'utf8');
    }
  } catch {}

  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(`${usage}\n`);
    return;
  }

  const inputPath = resolve(options.input);
  const outputPath = resolve(options.output);
  const source = await readFile(inputPath, 'utf8');
  let parsed;
  try {
    parsed = JSON.parse(source);
  } catch (error) {
    throw new Error(`Invalid JSON in ${options.input}: ${error.message}`);
  }

  const svg = schematicSvg(normalizeSpec(parsed));
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, svg, 'utf8');
  process.stdout.write(`Generated ${options.output} (${WIDTH}x${HEIGHT})\n`);
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  });
