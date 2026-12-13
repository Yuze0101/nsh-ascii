# Accessibility contract

`nsh-ascii` is a visual layer over NSH's native semantics. A component may
change its glyphs, borders and density, but it must not replace the platform's
roles, focus movement, dismissal or value reporting.

## Component rules

- Every interactive control has a plain-language accessible name. ASCII
  prefixes such as `>`, `[x]`, `[!]` and `[v]` never replace that name.
- Decorative rules, grids, dither and cursor glyphs are hidden from assistive
  technology.
- Disabled, invalid, busy, selected, pressed and expanded states are exposed
  through `AccessibilityState`, not color alone.
- Focus is visible in grayscale. Controls use a rectangular focus ring or
  reverse video, and custom controls must be keyboard reachable.
- Overlays delegate focus containment, Escape dismissal and focus restoration
  to `nsh/base`.
- `NavigationMenu` and `Menubar` use toolbar roving: one tab stop, arrow-key
  movement between triggers, expanded state on the active trigger, and Escape
  returning focus to it.
- `Toaster` keeps every toast's title and description on the native toast root;
  the close control and action are named buttons, and the stack cancels the
  newest toast with Escape.
- `Chart` exposes the Plot's native image semantics and label; its legend has a
  list role and the tooltip content mirrors the hovered row as text.
- `IconButton` and `RoundButton` carry their glyph as decoration only: the
  accessible name comes from `accessibilityLabel` and is required.
- `Stat`'s label, value, unit and note are read together; a decorative tone is
  never the only signal.
- `Select`, `Popover` and the modal families put the expanded state and popup
  role on their `Trigger` parts, and keep focus containment and dismissal in
  `nsh/base`.
- `Trace` marks a running step as busy and a failed one with the destructive
  role; the chevron that opens its detail is decorative.
- `DataTable`, `Terminal` and the native application menu bar preserve the
  focus, selection, keyboard and ref semantics of their `nsh/base`
  counterparts.
- Motion is optional. Pulsing and blinking components respect reduced motion;
  no state depends on an animation completing.
- Small visual controls may keep a compact appearance, but interactive hit
  areas must meet the target platform's touch guidance where touch is used.

## Showcase rules

- Each component page has Preview, Usage and API views.
- API tables are generated from `examples/gallery/.nsh/types/nsh-ascii.d.ts`;
  the Rust declarations remain the source of truth.
- Component and section titles expose header roles and levels.
- The mobile navigation is a labeled dialog, closes after choosing a
  destination and returns focus to its trigger.
- Navigation links and destinations are addressable so browser history,
  reload and assistive technology all see the same route.

## Known upstream differences

- `DataTable` sorting indicators provided by `nsh/base` use Unicode chevrons.
- Plot marks and axes use native NSH semantics; first-party chrome around them
  remains printable ASCII.
- Feature-gated document editors inherit the accessibility contract of their
  `nsh/base` implementation.
