# @sokinl/compare-table

Detailed 2-column by 3-row comparison table. Highlights key technical differences across parameters with active column glowing accent.

## Props
- `badge` (string): Section badge (default: "SO SÁNH CHI TIẾT")
- `title` (string): Headline
- `col1Header`: Column 1 Header (Wi-Fi 6)
- `col2Header`: Column 2 Header (Wi-Fi 7)
- `r1Label`, `r1V1`, `r1V2`: Row 1 parameters
- `r2Label`, `r2V1`, `r2V2`: Row 2 parameters
- `r3Label`, `r3V1`, `r3V2`: Row 3 parameters

## Timing
- 0–0.20 progress: Header & table headers drop in.
- 0.20–0.45 progress: Row 1 reveals.
- 0.40–0.65 progress: Row 2 reveals.
- 0.60–0.85 progress: Row 3 reveals.
- 0.75–1.00 progress: Highlight glow pulsates on column 2.

## SVML Example
```svml
<import as="table" from="@sokinl/compare-table@1"/>
<table:Scene id="table-scene" timeline={main.timeline} within={canvas.bounds} during={winTable}
  col1Header="Wi-Fi 6" col2Header="Wi-Fi 7"/>
```
