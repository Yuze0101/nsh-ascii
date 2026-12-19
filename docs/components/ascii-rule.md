# AsciiRule

Status: stable.

## Usage

```rust
ui::ascii_rule()
    .label("Section")
    .stretch(true);
ui::ascii_rule().label("Fixed").length(18).with_glyph("=");
```

```tsx
<AsciiRule label="Section" stretch />
<AsciiRule label="Fixed" length={18} glyph="=" />
```

## Props and defaults

- `label`: optional centered `[ LABEL ]`.
- `orientation="horizontal"` or `"vertical"`.
- `glyph`: `─` horizontally, `│` vertically by default.
- `length=12`: fixed repeat count (horizontal clamped to 1..60; vertical
  2..16).
- `stretch=false`: horizontal rules measure the container width through
  `on_layout`, reserve the label and gaps, and repeat the glyph to fill both
  sides (safety cap 4096). Vertical stretch uses `length` because the
  container has no defined height.
- `decorative=true`: hidden from assistive technology.

## TUI dialect

The same glyph string is drawn in Cells. `text_metrics` uses the terminal's
Cell width when measuring `stretch`, so the rule fills the available terminal
columns rather than pixel width. Box-drawing and ASCII glyphs remain one Cell
and need no visual fallback.

## Accessibility

Rules are decorative by default. When `decorative=false`, the label is exposed
as plain text; the repeated glyph itself is not required to understand the
section. The optional label is text, not an icon.

## Open questions

- Should a stretched vertical rule follow a measured parent height?
- Should there be a cap class for intentionally short viewport rules?
