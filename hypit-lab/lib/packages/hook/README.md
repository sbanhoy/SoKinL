# @sokinl/hook

Hook scene for tech-brief and explainer videos. Features animated tag pills, high-impact stat number with glowing underline, and dual theory/reality comparison cards.

## Props
- `badge1` (string): Top left badge text (default: "TECH BRIEF")
- `badge2` (string): Top right badge text (default: "Wi-Fi 7 (802.11be)")
- `line1` (string): Headline first line (default: "Wi-Fi 7 nhanh gấp")
- `statNumber` (string): Large centerpiece statistic (default: "2,4×")
- `line2` (string): Headline second line (default: "lần Wi-Fi 6?")
- `card1Title`, `card1Desc`: Theory card content
- `card2Title`, `card2Desc`: Reality card content

## Timing
- 0–0.25 progress: Badges and first line drop in.
- 0.25–0.50 progress: Big stat number scales up with elastic bounce, underline expands.
- 0.50–0.75 progress: Headline line 2 slides in.
- 0.75–1.00 progress: Dual cards slide up.

## SVML Example
```svml
<import as="hook" from="@sokinl/hook@1"/>
<hook:Scene id="hook-scene" timeline={main.timeline} within={canvas.bounds} during={winHook}
  badge1="TECH BRIEF" statNumber="2,4×" line1="Wi-Fi 7 nhanh gấp" line2="lần Wi-Fi 6?"/>
```
