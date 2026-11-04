# @sokinl/bar-compare

Dual bar chart comparison component for tech-brief and option-compare scenes. Shows side-by-side animated growth bars with real-time counting numbers.

## Props
- `badge` (string): Section badge (default: "BĂNG THÔNG KÊNH")
- `title` (string): Headline title (default: "160 MHz vs 320 MHz")
- `sub` (string): Subtitle description
- `label6`, `num6` (number/string), `note6`: Left/Top bar specs (Wi-Fi 6)
- `label7`, `num7` (number/string), `note7`: Right/Bottom bar specs (Wi-Fi 7)
- `hlBadge`, `hlTitle`, `hlDesc`: Bottom highlight card

## Timing
- 0–0.20 progress: Header drops in.
- 0.15–0.50 progress: Baseline bar animates and counts up.
- 0.40–0.75 progress: Target bar animates to 100% with primary mint glow.
- 0.70–1.00 progress: Highlight card pops up.

## SVML Example
```svml
<import as="bar" from="@sokinl/bar-compare@1"/>
<bar:Scene id="bar-scene" timeline={main.timeline} within={canvas.bounds} during={winBar}
  title="160 MHz vs 320 MHz" hlTitle="Băng thông mở rộng 100%"/>
```
