# @sokinl/three-cards

3-pillar feature cards scene. Highlights key architecture components with animated icons, category badges, and staggered arrival.

## Props
- `badge` (string): Section badge (default: "KIẾN TRÚC MỚI")
- `title` (string): Headline
- `c1Name`, `c1Chip`, `c1Desc`: First pillar
- `c2Name`, `c2Chip`, `c2Desc`: Second pillar
- `c3Name`, `c3Chip`, `c3Desc`: Third pillar

## Timing
- 0–0.20 progress: Header slides down.
- 0.15–0.45 progress: Card 1 arrives.
- 0.35–0.65 progress: Card 2 arrives.
- 0.55–0.85 progress: Card 3 arrives.

## SVML Example
```svml
<import as="cards" from="@sokinl/three-cards@1"/>
<cards:Scene id="cards-scene" timeline={main.timeline} within={canvas.bounds} during={winCards}
  title="3 Nâng Cấp Cốt Lõi"/>
```
