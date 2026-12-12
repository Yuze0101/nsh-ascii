# Design contract

This document is the visual and interaction source of truth. Update it before
changing a shared rule or component convention.

## Thesis

**A terminal printed on graph paper.**

The library should feel like a small machine UI: legible, tactile, slightly
low-resolution, and comfortable to use for real work. It is not a skin that
puts ASCII decoration around otherwise generic widgets. The grid, typography,
states and component structure all participate in the same pixel language.

## Visual grammar

| Element | Rule |
|---|---|
| Pixel unit | 2 points |
| Layout grid | 4 points |
| Corners | Square by default |
| Borders | 2 points for controls and frames; 1 point for quiet dividers |
| Type | System monospace first; uppercase for controls and labels |
| Contrast | Near-black and paper-white surfaces; one chromatic accent |
| Shadows | Hard stepped offsets or none; no soft blurred elevation |
| Icons | Pixel glyphs or printable ASCII, never mixed with smooth line icons |
| Decoration | Dither, scanlines and ASCII rules are optional surfaces, not required chrome |

## ASCII rules

First-party glyphs use printable 7-bit ASCII (`0x20` through `0x7e`). Unicode
box drawing and block characters may become an opt-in preset later, but the
default must remain portable and copyable.

ASCII can express:

- action chrome: `> RUN_`, `< BACK`, `[ EXECUTE ]`;
- state: `[x]`, `[ ]`, `[!]`, `[?]`;
- structure: `:: SECTION`, `+----+`, `// comment`, `---`;
- progress: `[####......]`, `[=>        ]`;
- cursor and activity: `_`, `*`, `...`.

ASCII cannot be the only label for an interactive control. Every symbol gets a
plain-language accessibility label. Decorative art is hidden from assistive
technology and does not enter the reading order.

## Type and rhythm

- Use a monospace family for all component text.
- Controls use uppercase labels; body copy keeps normal sentence case.
- Tracking is wider on short control labels and normal on paragraphs.
- The pixel grid controls insets and gaps, not font rendering. Text remains
  native and selectable; the library does not rasterize labels into images.
- Prefer 4, 8, 12, 16, 24 and 32 point spacing steps.

## Color

The default palette is intentionally narrow:

- `background`: paper or terminal black;
- `foreground`: ink or phosphor white;
- `primary`: one accent used sparingly;
- `destructive`, `warning`, `success`: semantic exceptions, never decoration.

Selection and focus should be unmistakable in grayscale. Color is an
enhancement, not the only state signal.

Bright accent colors are fills, borders and decoration. Text and icons that
must stay readable use `accent-foreground` or `foreground`; a bright accent is
not used as small text on the page background.

## Interaction

- Hover may invert foreground and background, but must not depend on subtle
  color shifts.
- Press feedback is immediate: a one-pixel sink, a hard inversion or a glyph
  change. No springy scaling.
- Focus uses a visible rectangular ring or a reverse-video outline.
- Disabled controls remain readable and lose interaction without becoming
  nearly invisible.
- Motion is optional: cursor blink, type-on labels, stepped progress and
  dither reveal. Reduced motion turns all of it off.

## Component layers

1. **Foundation**: tokens, spacing, typography, ASCII glyphs, focus and press
   behavior, motion guards.
2. **Primitives**: `AsciiFrame`, `AsciiRule`, `PixelGrid`, `DitherSurface`,
   `Cursor`, `GlyphIcon`, `StatusLine`.
3. **Controls**: Button, IconButton, Badge, Checkbox, Radio, Switch, Input,
   Textarea, Select, Slider, Tabs.
4. **Surfaces**: Card, Table, Dialog, Menu, Tooltip, Toast, Command palette.
5. **Recipes**: terminal window, status bar, boot screen, data console; built
   only from primitives and controls, not one-off visual hacks.

## API principles

- Preserve NSH's names and behavior where `nsh/base` already provides them.
- Rust and TSX share one implementation through `nshm`.
- Props describe state and modes; visual choices are tokens or classes.
- Every public prop, event and variant is documented.
- Components accept app-level classes/styles last, as NSH elements do.
- Unknown Tailwind classes are test failures, not silent runtime drops.

## Open visual decisions

1. **Brutalist terminal** (recommended): monochrome, one acid accent, sparse
   ASCII and dense information. Best fit for developer tools and AI products.
2. **8-bit game UI**: more decorative frames, chunky shadows, sprites and
   stronger color. More expressive, less suitable for long-form work.
3. **Printed ASCII zine**: paper texture, rules and typographic composition,
   lighter interaction and less terminal chrome.

The current scaffold follows direction 1 so later changes can be judged against
a concrete baseline.

