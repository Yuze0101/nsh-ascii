# nsh-glyph

A glyph-drawn and dot-pixel component library for [NSH (Native Shell)](https://nsh.dev),
with ASCII art as part of the visual and interaction language.

Status: **planned catalog complete**. The Rust nshm and TSX web showcase cover
all 121 top-level components; the API is still allowed to evolve.

## Direction

The working visual thesis is **ASCII + Unicode + Matrix Dot precision UI**:

- monospace type, uppercase control chrome, hard edges and square corners;
- 2-point pixel rhythm inside a 4-point layout grid;
- two strong surface colors plus at most one accent;
- Unicode box drawing, corner brackets (`⌜ ⌝ ⌞ ⌟`), shade blocks (`░▒▓█`) and
  geometric symbols (`▸ ◆ ● ✓ ✕`) for structure and texture;
- Matrix-dot surfaces — Braille 2×4 dot grids (`⠁⠃⠇⠏⠟⠿⡿⣿`), LED/flip-dot
  arrays and 5×7 dot-matrix numerals (`DotDigits`) — for focal readouts and
  stepped frame motion;
- ASCII prompts and status chrome (`> RUN_`, `[OK]`, `:: TITLE`), never as the
  only carrier of meaning;
- stepped, deliberate motion on fixed clocks: immediate state keys, a
  ~90 ms frame clock for Braille/LED spinners, flip-dot waves, type-on and
  scanline reveals, a 530 ms hard blink and a slow standby heartbeat, all
  frozen on a resting frame under reduced-motion settings.

The design contract and open visual questions are in [DESIGN.md](DESIGN.md).
The build plan is in [docs/ROADMAP.md](docs/ROADMAP.md), and the terminal
(Cell) dialect is documented in [docs/TUI.md](docs/TUI.md).

One Rust component tree renders on every NSH target, including the terminal:
`nsh run --target tui` draws the same components in their Cell dialect
(Braille, block and box-drawing glyphs, one-Cell rows, `nsh/base` terminal
marks) while desktop and web keep the pixel-grid presentation.

## Architecture

`nsh-glyph` follows the `nshm` model used by other NSH component libraries:

```text
src/                  Rust component crate, the single implementation
  ui/                 components and their public props/events
examples/gallery/     standalone NSH app for visual and interaction review
docs/                 design, roadmap and component specifications
```

The Rust crate is the source of truth. Rust apps call constructors such as
`button("Run")`; TSX apps import components registered by
`#[native_module("nsh-glyph")]`. This avoids maintaining separate React and
Rust component implementations.

## Current components

The showcase follows the reference `nsh-shadcn` families and page order:

- Actions: button, with every variant, size, icon and state.
- Basics: alert, aspect ratio, avatar, badge, breadcrumb, card, empty, item,
  kbd, label, pagination, progress, separator, skeleton, spinner and table,
  with their composable parts.
- Forms: input, textarea, checkbox, radio group, switch, slider, toggle,
  toggle group, button group, native select, input OTP, input group and field.
- Overlays: dialog, alert dialog, sheet, drawer, popover, hover card, tooltip
  and toast.
- Menus: dropdown menu, context menu, menubar, select, combobox, command and
  navigation menu, plus the platform application menu and emoji picker.
- Layout: tabs, accordion, collapsible, scroll area, resizable, sidebar,
  carousel, calendar and chart.
- Chat: message, message scroller, bubble, attachment, marker and direction.

The runtime theme module ships three built-in palettes (ASCII Terminal,
Amber Phosphor and Monochrome) and switches them with `selectTheme(id)`,
read through the same tokens `nsh/base` and the Tailwind classes name.

The library also keeps its extended Data, Documents, Workspace, Recipes, ASCII
and Motion families: the Plot-backed chart system and recipes, data table and
tree, diff/editor/text/rich document surfaces, dockable workspace and terminal,
the terminal/status recipes, and the dot-pixel primitives (rules, grids,
dither, dot matrix, cursor, pixel icons and LED frame motion).
- Recipes: terminal windows, boot sequences, log viewers, process tables and
  status dashboards.

The completion checklist contains **121 top-level components** plus exported
compound parts such as menu checkbox rows, table captions and the individual
color-picker controls. The Plot catalog entry exposes the native NSH plot
engine with line, area, bar, rule, dot, cell, grid, axis, label, pie, arc,
radial, Sankey and treemap marks. The Chart family composes the same engine
with typed rows, axes, grid, tooltip, legend and registered line, area and bar
marks; Sparkline remains the compact summary form. The Plot page mirrors the
official NSH gallery's complete market, structural and analytical scenario set
without an ASCII mirror overlay.

`examples/gallery` is the TSX documentation showcase. Its landing page follows
the structure of the `nsh-shadcn` docs site: a component index with family
filters, a searchable sidebar, and per-component live preview, usage and API
pages with compact metadata and a full-width preview. Variant families such as
Dialog/AlertDialog/Sheet/Drawer share one route, so related concepts stay
together instead of becoming separate destinations. The demo bodies expose
state matrices at desktop and compact widths instead of a single happy-path
sample. Six consolidated playgrounds keep the controlled fields, overlays,
menus, advanced layouts, document surfaces, chat surfaces and recipes together
for interaction review.
Routes are addressable (`#/components`, `#/c/button`, `#/c/button/usage`,
`#/playground/forms/08`), and every component opens its relevant playground
section.

The authoritative completion checklist is tracked in
[docs/COMPONENTS.md](docs/COMPONENTS.md).

## Run

```sh
cargo test
cd examples/gallery
nsh test
nsh test --target tui --filter "terminal"
./tools/preview-tui.sh
./tools/serve-web.sh
```

The library targets NSH 0.10.x. `serve-web.sh` builds and serves the static web
showcase at `http://127.0.0.1:4173/`. `preview-tui.sh` (or
`nsh run --target tui`) opens the gallery in the terminal: its Components page
becomes a single-column TUI catalog with a live cell-dialect specimen for
every component, and each detail page opens the full TUI demo plus usage and
API. `nsh test --target tui --filter "terminal"` runs the terminal-only gallery
tests (the TUI catalog, every component page, LED/Skeleton/control adapters and
menu marks).

## References

- [NSH](https://github.com/longbridge/nsh)
- [nsh-shadcn](https://github.com/caoxing9/nsh-shadcn) for the Rust `nshm`
  packaging pattern and shadcn-compatible API discipline.
- [nsh-longbridge](https://github.com/longbridge/nsh-longbridge) for token
  tiers, component specs and contribution conventions.

## License

TBD before the first public release.

