# @sokinl/outro-cta

Outro call-to-action scene for social video completion. Prompts audience discussion in comments and reinforces SoKinL AI brand identity.

## Props
- `badge` (string): Section badge (default: "TỔNG KẾT")
- `question` (string): Call to action question
- `chipCta` (string): Interactive comment prompt button
- `brandName`, `brandTagline`, `url`: Brand signature block

## Timing
- 0–0.30 progress: Question drops into focus.
- 0.25–0.65 progress: Interactive comment chip pulses with accent color.
- 0.60–1.00 progress: SoKinL AI brand footer reveals.

## SVML Example
```svml
<import as="outro" from="@sokinl/outro-cta@1"/>
<outro:Scene id="outro-scene" timeline={main.timeline} within={canvas.bounds} during={winOutro}
  question="Router nhà bạn đang là Wi-Fi mấy?"/>
```
