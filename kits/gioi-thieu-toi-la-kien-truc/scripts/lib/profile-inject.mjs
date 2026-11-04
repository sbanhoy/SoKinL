// Writes the profile data, scene slots, style and accent into index.html between stable markers, so
// build-profile can run again and again on the same project.
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Readable text colour on an accent (#rrggbb): dark ink on light accents, white on dark ones. */
export function onAccent(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.18 ? "#050a12" : "#ffffff";
}

export function injectProfile(html, { profile, slots, style, width, height, beat0, hud = true }) {
  const scenes = slots.scenes.map((s) =>
    `<div id="el-${s.id}" data-composition-id="pi-${s.id}" data-composition-src="compositions/pi-${s.id}.html" data-start="${s.start}" data-duration="${s.duration}" data-track-index="1" data-width="${width}" data-height="${height}"></div>`);
  const block = [
    ...scenes,
    ...(hud ? [`<div id="el-hud" data-composition-id="pi-hud" data-composition-src="compositions/pi-hud.html" data-start="0" data-duration="${slots.duration}" data-track-index="3" data-width="${width}" data-height="${height}"></div>`] : []),
    `<audio id="mix" src="assets/audio/mix.m4a" data-start="0" data-duration="${slots.duration}" data-track-index="10" data-volume="1"></audio>`,
  ].map((l) => `      ${l}`).join("\n");
  const S = {
    duration: slots.duration, beat0, beatLen: 0.5, tones: slots.tones,
    scenes: slots.scenes.map(({ id, start, duration, label }) => ({ id, start, duration, label })),
  };
  // JSON inside <script>: neutralise "</" so a profile string can never close the tag
  const data = `window.__PROFILE = ${JSON.stringify(profile)}; window.__SLOTS = ${JSON.stringify(S)};`.replace(/<\//g, "<\\/");
  const accent = /^#[0-9a-f]{6}$/i.test(profile.accent || "") ? profile.accent : null;
  const rootStyle = accent
    ? ` style="--accent: ${accent}; --accent-hi: color-mix(in srgb, ${accent} 72%, var(--fg)); --on-accent: ${onAccent(accent)};"`
    : "";
  const rootTag = `<div id="root" data-composition-id="main" data-start="0" data-duration="${slots.duration}" data-width="${width}" data-height="${height}"${style ? ` data-style="${esc(style)}"` : ""}${rootStyle}>`;
  const out = html
    .replace(/\/\*PROFILE:BEGIN\*\/[\s\S]*?\/\*PROFILE:END\*\//, () => `/*PROFILE:BEGIN*/ ${data} /*PROFILE:END*/`)
    .replace(/<div id="root"[^>]*>/, () => rootTag)
    .replace(/<!--SLOTS:BEGIN-->[\s\S]*?<!--SLOTS:END-->/, () => `<!--SLOTS:BEGIN-->\n${block}\n      <!--SLOTS:END-->`)
    .replace(/<html lang="[^"]*"/, `<html lang="${esc(profile.language || "vi")}"`);
  for (const marker of ["/*PROFILE:BEGIN*/", "<!--SLOTS:BEGIN-->", 'id="root"'])
    if (!out.includes(marker)) throw new Error(`index.html is missing ${marker}; restore it from the skill template`);
  return out;
}
