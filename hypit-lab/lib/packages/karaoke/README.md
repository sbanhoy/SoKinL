# @sokinl/karaoke

Dynamic word-by-word karaoke subtitle track. Receives cues with word-level or character-proportional timings and highlights the active word in real time matching speech audio.

## Props
- `cues` (Array<KaraokeCue>): Array of subtitle cues with timestamps and word boundaries
- `cuesJson` (string): Serialized JSON array of cues

## Timing
- Real-time global synchronization: `t = frame / 30.0`
- Seamlessly activates active subtitle cue and highlights current spoken word.

## SVML Example
```svml
<import as="karaoke" from="@sokinl/karaoke@1"/>
<karaoke:Scene id="karaoke-scene" timeline={main.timeline} within={captionFrame} during={fullWindow}/>
```
