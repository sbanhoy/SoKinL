# @sokinl/verdict-stat

Reality check and limitation verdict scene. Delivers high retention punch with giant warning text and concrete example cards.

## Props
- `badge` (string): Section badge (default: "THỰC TẾ CẦN BIẾT")
- `bigWord` (string): High impact centerpiece word (default: "KHÔNG")
- `verdict` (string): Main takeaway
- `sub` (string): Explanation details
- `example` (string): Real-world example (e.g. 300 Mbps broadband)

## Timing
- 0–0.25 progress: Giant word slams onto screen with elastic recoil.
- 0.25–0.60 progress: Main verdict container slides in.
- 0.55–0.90 progress: Detailed explanation and example card appear.

## SVML Example
```svml
<import as="verdict" from="@sokinl/verdict-stat@1"/>
<verdict:Scene id="verdict-scene" timeline={main.timeline} within={canvas.bounds} during={winVerdict}
  bigWord="KHÔNG" verdict="Chỉ nhanh hơn đoạn router – máy"/>
```
