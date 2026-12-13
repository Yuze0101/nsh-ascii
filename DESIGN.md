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
| Borders | 2 points of ink for frames, cards and page chrome; 1 point of muted ink for dividers inside a frame |
| Type | System monospace first; uppercase for control chrome and micro-labels, sentence case for content |
| Meta type | 11 points at the smallest; eyebrows, group labels and shortcuts never shrink below it |
| Contrast | Near-black and paper-white surfaces; one chromatic accent |
| Shadows | Hard stepped offsets or none; no soft blurred elevation |
| Icons | Pixel glyphs or printable ASCII, never mixed with smooth line icons |
| Decoration | Dither, scanlines and ASCII rules are optional surfaces, not required chrome |

Borders carry hierarchy rather than decoration. Frames, cards, tables and
page chrome draw 2 points of ink; a divider inside one of those surfaces draws
1 point of muted `border`, so the outer edge stays the strongest line on
screen. A ghost control rests on a dashed quiet frame instead of vanishing, so
it still reads as a control beside bordered neighbours.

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
- Uppercase is chrome, the machine's own voice. It is reserved for control
  labels (buttons, tabs, badges, toggles, keycaps), field labels, micro-labels
  of 12 characters or fewer, `::` frame and panel headers, and ASCII glyph
  chrome such as prompts, meters, cursors and status prefixes.
- Content is sentence case: navigation, headings, titles, table headers, menu
  items, disclosure triggers, chat text and field content. Capitals are not
  emphasis — when everything shouts, nothing is emphasised, and uppercase
  monospace at 11 points is the least readable form of the typeface.
- Form option labels (checkbox, radio, switch) are content and use sentence
  case; toolbar labels (buttons, tabs, toggles, badges, keycaps) stay
  uppercase. A menu trigger and a selected value render the label as written,
  never upper-cased by the component.
- Tracking follows the label. Wide tracking exists only to open up short
  capitals, so it stays with uppercase chrome and never rides on sentence case
  content or paragraphs.
- Meta text — eyebrows, group labels, shortcuts, timestamps and state dots —
  is 11 points at the smallest. Meta text is raised to that floor instead of
  body copy or control labels being enlarged.
- Glyph art (dot matrices, ASCII diagrams, texture grids) is not meta text and
  keeps the size its cell pitch requires.
- The pixel grid controls insets and gaps, not font rendering. Text remains
  native and selectable; the library does not rasterize labels into images.
- Prefer 4, 8, 12, 16, 24 and 32 point spacing steps.

## Color

The default palette is intentionally narrow:

- `background`: paper or terminal black;
- `foreground`: ink or phosphor white;
- `primary`: one accent used sparingly;
- `destructive`, `warning`, `success`: semantic exceptions, never decoration.

Each token has one job, taken from NSH's semantic vocabulary:

- `input` marks text-entry and selection controls: fields, textareas,
  one-time-code cells, pickers and the select, combobox and date triggers. A
  control that accepts input reads differently from a frame that only contains
  it, and focus and invalid states override the border explicitly. `input`
  clears 3:1 against `background` and `card`; a field placed on `muted` or
  `secondary` overrides its border because those surfaces dilute it below 3:1.
- `popover` and `popover-foreground` carry floating surfaces: dropdown, context,
  menubar, navigation, application and submenu content, the select and combobox
  panels, the command palette, tooltips and pickers. Modal page surfaces —
  dialog, alert dialog, sheet and drawer — keep `background`, because they
  replace the page instead of floating above it.
- `secondary` and `secondary-foreground` mark a secondary action, such as the
  secondary button and badge. `muted` is a quiet surface, not an action.
- `accent` and `accent-foreground` mark hover and selected surfaces only. They
  are never emphasis text on the page background; that text is `foreground`.
- `sidebar-*` tokens stay inside a sidebar.

Selection and focus should be unmistakable in grayscale. Color is an
enhancement, not the only state signal.

The accent is a line and a state. A large surface — a frame, a panel, a
header — keeps the paper background and marks itself with a primary rule or
border, so the accent says "this surface is live" instead of painting an area.
At control size the fill is the signal: dots, bars, thumbs, selected cells and
badges may use a primary fill, because a border cannot mark an 8-point state.
Fills stay out of page and panel surfaces, and remain reserved for reverse
video and for destructive states outside those controls.

Bright accent colors are borders, rules and decoration. Text and icons that
must stay readable use `foreground`, and `accent-foreground` only on top of an
accent surface; a bright accent is not used as small text on the page
background.

Semantic tones do not invent a third hue. Warning has no colour of its own: a
status row shows it as a hollow dot, sized to match the solid state dots, and a
bordered surface marks it with an ink frame and the `!!` chrome, so the state
still reads in grayscale.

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

