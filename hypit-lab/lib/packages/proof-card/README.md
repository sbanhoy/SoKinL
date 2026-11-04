# @sokinl/proof-card

Official documentation and certification evidence scene. Displays a mock browser window containing an embedded source press release with highlight indicator and certification badge.

## Props
- `badge` (string): Section badge (default: "CHỨNG NHẬN CHÍNH THỨC")
- `title` (string): Headline
- `url` (string): Mock browser address URL
- `stampMain`, `stampSub`: Certification badge text
- `note`: Bottom explanation

## Timing
- 0–0.25 progress: Header enters.
- 0.20–0.60 progress: Browser proof window expands.
- 0.50–0.80 progress: Highlight box and certified stamp appear.
- 0.70–1.00 progress: Bottom note reveals.

## SVML Example
```svml
<import as="proof" from="@sokinl/proof-card@1"/>
<proof:Scene id="proof-scene" timeline={main.timeline} within={canvas.bounds} during={winProof}
  stampMain="Wi-Fi CERTIFIED 7™"/>
```
