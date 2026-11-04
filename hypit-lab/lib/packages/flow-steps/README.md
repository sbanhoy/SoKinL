# @sokinl/flow-steps

4-step sequential prerequisite workflow scene. Displays conditions required to realize full benefits with staggered node illumination.

## Props
- `badge` (string): Section badge (default: "ĐIỀU KIỆN SỬ DỤNG")
- `title` (string): Headline
- `s1Title`, `s1Desc`: Step 1
- `s2Title`, `s2Desc`: Step 2
- `s3Title`, `s3Desc`: Step 3
- `s4Title`, `s4Desc`: Step 4

## Timing
- 0–0.20 progress: Header drops in.
- 0.15, 0.35, 0.55, 0.75 progress: Steps 1 through 4 sequentially illuminate.

## SVML Example
```svml
<import as="flow" from="@sokinl/flow-steps@1"/>
<flow:Scene id="flow-scene" timeline={main.timeline} within={canvas.bounds} during={winFlow}
  title="4 Yếu Tố Để Thấy Khác Biệt"/>
```
