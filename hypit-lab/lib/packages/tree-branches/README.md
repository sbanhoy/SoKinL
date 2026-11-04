# @sokinl/tree-branches

Hierarchical tree diagram component. Represents a core standard branching into 3 key technological pillars with animated SVG connecting conduits.

## Props
- `badge` (string): Section badge (default: "BÍ MẬT CÔNG NGHỆ")
- `rootTitle`, `rootSub`: Root parent node
- `b1Title`, `b1Desc`: Branch 1 (Left - 320 MHz)
- `b2Title`, `b2Desc`: Branch 2 (Center - 4096-QAM)
- `b3Title`, `b3Desc`: Branch 3 (Right - MLO)
- `bottomNote`: Summary footer

## Timing
- 0–0.25 progress: Root node scales into position.
- 0.20–0.50 progress: Curved connector branches draw outwards.
- 0.35–0.80 progress: 3 branch cards pop in sequentially.
- 0.70–1.00 progress: Bottom note reveals.

## SVML Example
```svml
<import as="tree" from="@sokinl/tree-branches@1"/>
<tree:Scene id="tree-scene" timeline={main.timeline} within={canvas.bounds} during={winTree}
  rootTitle="Wi-Fi 7 (802.11be)" b1Title="320 MHz" b2Title="4096-QAM" b3Title="MLO"/>
```
