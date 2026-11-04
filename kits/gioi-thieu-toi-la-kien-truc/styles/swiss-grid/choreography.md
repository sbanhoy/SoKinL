# Swiss Grid — choreography

Source: `plans/reports/video-ref-260928-duy-ak-motion-video` (mot-006, mot-007, str-004, vis-015).
Cream flush-left grid canvas; the one look in the library built around a vertical panel-wipe carrier (mot-006).

- **statement**: headline **slides** in flush-left (`power3.out`, x -40 -> 0, 0.3-0.4s), a thin black rule draws
  in under it (`scaleX` 0 -> 1, 0.25s) once the headline lands. Hold >= 1.0s, hard cut.
- **stat** (signature type): a giant flush-left numeral **slides** in the same way as statement, a short mono
  spec line ("GRID . RED . FLUSH LEFT") **pops** in beneath it (`back.out(1.5)`, 0.2s) slightly after.
- **list**: numbered items **stagger** slide in flush-left top to bottom (0.08-0.1s apart, `power3.out`), each
  paired with its own thin rule.
- **diagram**: not this look's device — hand off to `blueprint-engineering`.
- **ui**: not this look's device — hand off to `precision-dark-ui`.
- **terminal**: not this look's device — hand off to `terminal-ops`.
- **cta**: headline slides in flush-left, rule draws under it, then a small accent-red tab **pops** at the rule's
  end; hold >= 1.2s.

## Shared
- **Transition** (signature device): a hard-edged vertical panel boundary crosses the frame — the outgoing look
  stays visible screen-right while this look's grid content reveals screen-left, boundary shows motion blur
  (`expo.inOut`, 0.3-0.4s). Use this wipe specifically when swiss-grid hands off to or from another look; plain
  cuts elsewhere in the mix stay hard cuts.
- **Caption**: bottom-centre dark pill, one accent keyword in the swiss-red `--accent`.
