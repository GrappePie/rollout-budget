# Design: the deployment worksheet

**Mode:** Operate. The audience is an engineer checking a planned rolling update before making changes. The design should put the settings, limits, exact numbers and interpretation next to one another, not pretend to represent live cluster telemetry.

**Visual world:** blueprint drafting sheet meets workshop capacity labels. The navy gridded mast and output bay are where the schematic lives; off-white paper carries editable values and notes. Orange is reserved for surge, warnings and the main action. Blue solid, slate hatch, and orange dashed modules remain distinguishable without relying on hue. Use fine rules, square corners, calibrated spacing and no ornamental card stacks.

**Schematic:** individual slots represent Pods only through 36 total slots. Above that, distribute at most 36 modules among nonzero categories with a proportional sample and a minimum of one per active category; explicitly label the sample approximate. The text legend and formulas are always exact, and the drawing is not read as a timeline or cluster state.

**Structure:** worksheet header, inputs alongside schematic on desktop, linear inputs before output on phones; below 370px numeric summaries stack. The SVG title sheet is original and decorative in-product; README graphics have alternate text. Form errors persist until recalculation; exact output changes are announced together. No remote fonts, scripts, icons or live data. Only documentation links intentionally navigate externally.
