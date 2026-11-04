# @sokinl/qam-grid

Visual simulation of digital modulation constellation grids (1024-QAM vs 4096-QAM). Dynamically generates and renders glowing matrix points with subtle pulsing waves.

## Props
- `badge` (string): Section badge (default: "MẬT ĐỘ TÍN HIỆU")
- `title` (string): Headline
- `nameA`, `badgeA`, `subA`: Left constellation card (Wi-Fi 6)
- `nameB`, `badgeB`, `subB`: Right constellation card (Wi-Fi 7)
- `boostNum`, `boostTitle`, `boostDesc`: Bottom highlight card

## Timing
- 0–0.25 progress: Header drops in.
- 0.20–0.60 progress: Matrices scale up and dots pulse with wave effects.
- 0.60–1.00 progress: Capacity boost summary card slides up.

## SVML Example
```svml
<import as="qam" from="@sokinl/qam-grid@1"/>
<qam:Scene id="qam-scene" timeline={main.timeline} within={canvas.bounds} during={winQam}
  title="Điều Chế QAM: 1024 vs 4096" boostNum="+20%"/>
```
