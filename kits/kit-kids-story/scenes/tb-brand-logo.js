/* tb-brand-logo.js: which brand logo (if any) goes next to the wordmark. window.TB.brandLogo(BRAND, style) -> project-relative path or "".
 * night-teal (dark) prefers logoMark then logo; grid-whiteboard (light) prefers logoOnLight then logoMark.
 * If brand has a logo, returns its relative path; if none, returns "".
 * The same rule lives in skill/scripts/lib/cover-html.mjs (covers run in node). */
(function (root) {
  function brandLogo(brand, style) {
    const b = brand || {};
    const keys = style === "grid-whiteboard" ? ["logoOnLight", "logoMark"] : ["logoMark", "logo"];
    for (const k of keys) {
      const p = typeof b[k] === "string" ? b[k].trim().replaceAll("\\", "/") : "";
      if (p) return p;
    }
    return "";
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { brandLogo };
  if (root) root.TB = Object.assign(root.TB || {}, { brandLogo });
})(typeof window !== "undefined" ? window : null);
