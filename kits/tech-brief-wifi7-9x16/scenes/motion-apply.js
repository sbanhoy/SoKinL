/* motion-apply.js — gắn tầng chuyển động 3 cấp vào engine đã có, KHÔNG sửa scene handler.
 *
 * [GEMINI-V5 — làm thay DSH]:
 * - Đặt bản chuẩn vào `sokinl-ai/kits/_shared/motion-apply.js` (trước đó DSH chưa tạo file này
 *   trong `_shared/`, chỉ để rời ở `kits/tech-brief-wifi7-9x16/scenes/`).
 * - Bổ sung tự động kích hoạt:
 *   1. `T.rhythm` (Luật 1.2 Giây)
 *   2. `T.punchBeats` ở cảnh climax/outro
 *   3. `T.enterHero` + `T.sheen` cho số liệu/nhãn chính
 *   4. `T.envPeaks` + `T.envEmphasis` theo biên độ giọng đọc `window.TIMING.env`
 *   5. `T.anchorStroke` cho các hình SVG/gạch chân tại mốc giữa cảnh.
 */
(function () {
  const T = window.MotionTiers;
  const MK = window.MotionKit;
  if (!T || !MK || typeof MK.registerScene !== "function" || MK.__motionApplied) return;
  MK.__motionApplied = true;
  const orig = MK.registerScene.bind(MK);
  MK.registerScene = (type, fn) =>
    orig(type, (el, spec, ctx) => {
      fn(el, spec, ctx);
      const kit = ctx.kit;
      if (!kit) return;
      T.rhythm(kit, el, ctx.start, ctx.end);
      if (spec.climax || spec.outro || type === "outro") {
        T.punchBeats(kit, ctx.start, ctx.end, (kit.T && kit.T.beatLen) || 0.5);
      }
      const big = el.querySelector(".em, .num, .big, .stat, .pt-num, .gc-big");
      if (big) {
        T.enterHero(kit, big, ctx.start + 0.25, { from: 1.35, y: 14 });
        T.sheen(kit, big.parentElement || el, ctx.start + 0.95);
      }
      const midTime = ctx.start + Math.min(1.3, (ctx.end - ctx.start) * 0.45);
      T.anchorStroke(kit, el, midTime);
      const env = window.TIMING && window.TIMING.env;
      const fps = (window.TIMING && window.TIMING.fps) || 30;
      if (Array.isArray(env) && env.length) {
        const peaks = T.envPeaks(env, fps, ctx.start + 0.2, ctx.end - 0.2);
        const target = big || el.querySelector("h1, h2, .title, .jl-title, .gc-title");
        if (target && peaks.length) T.envEmphasis(kit, target, peaks);
      }
    });
})();
