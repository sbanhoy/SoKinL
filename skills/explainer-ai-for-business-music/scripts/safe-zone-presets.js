// Editable publication margins, in pixels on a 1080x1920 canvas; these are design assumptions, not platform guarantees.
// "universal" clears both TikTok and Facebook Reels (iPhone screenshots 2026-10-01: Reels covers ~350 px at the top
// with the status bar and back/search icons, ~160 px on the right and ~280 px at the bottom).
window.ExplainerSafeZonePresets = {
  "universal": {"top":360,"right":180,"bottom":300,"left":80},
  "tiktok": {"top":140,"right":160,"bottom":340,"left":80},
  "instagram-reels": {"top":150,"right":140,"bottom":320,"left":80},
  "youtube-shorts": {"top":120,"right":180,"bottom":300,"left":80}
};
