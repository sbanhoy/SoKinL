# @sokinl/big-number

Large focal stat number scene with real-time numeric counting animation, animated light beam underline, and bottom ratio comparison strip.

## Props
- `badge` (string): Section badge (default: "BĂNG THÔNG ĐỈNH")
- `title` (string): Headline
- `targetNum` (number/string): Final counting number (default: "23")
- `unit` (string): Unit label (default: "Gbps")
- `tag` (string): Disclaimer tag
- `side6Title`, `side6Val`: Comparative reference baseline
- `mult`: Multiplier badge text (default: "×2,4 LẦN")
- `side7Title`, `side7Val`: Target comparative value

## Timing
- 0–0.25 progress: Header arrives.
- 0.20–0.60 progress: Center counter counts up from 0 to targetNum; beam draws across.
- 0.60–1.00 progress: Comparative strip slides up.

## SVML Example
```svml
<import as="bignum" from="@sokinl/big-number@1"/>
<bignum:Scene id="bignum-scene" timeline={main.timeline} within={canvas.bounds} during={winBignum}
  targetNum="23" unit="Gbps" mult="×2,4 LẦN"/>
```
