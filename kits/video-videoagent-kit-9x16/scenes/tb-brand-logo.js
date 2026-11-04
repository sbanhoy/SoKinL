/* tb-brand-logo.js: which brand logo (if any) goes next to the wordmark. window.TB.brandLogo(BRAND, style) -> project-relative path or "".
 * The shipped AgentVid brand (name "AgentVid" + the default assets/brand/logo-*.png) returns "" so default videos keep the plain text wordmark.
 * night-teal (dark) prefers logoMark then logo; grid-whiteboard (light) prefers logoOnLight then logoMark.
 * The same rule lives in skill/scripts/lib/cover-html.mjs (covers run in node); tests/tb-brand-logo.test.mjs keeps them identical. */
(function (root) {
  const DEFAULT_LOGO = /^assets\/brand\/logo-(dark-bg|light-bg|mark)\.png$/;
  function brandLogo(brand, style) {
    const b = brand || {};
    const keys = style === "grid-whiteboard" ? ["logoOnLight", "logoMark"] : ["logoMark", "logo"];
    const isDefaultBrand = (b.name || "AgentVid") === "AgentVid";
    for (const k of keys) {
      const p = typeof b[k] === "string" ? b[k].trim().replaceAll("\\", "/") : "";
      if (p && !(isDefaultBrand && DEFAULT_LOGO.test(p))) return p;
    }
    return "";
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { brandLogo };
  if (root) root.TB = Object.assign(root.TB || {}, { brandLogo });
})(typeof window !== "undefined" ? window : null);
