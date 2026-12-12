# nsh-ascii

A dot-pixel component library for [NSH (Native Shell)](https://nsh.dev), with
ASCII art as part of the visual and interaction language.

Status: **planned catalog complete**. The Rust nshm and TSX web showcase cover
all 101 top-level components; the API is still allowed to evolve.

## Direction

The working visual thesis is **1-bit terminal brutalism on a pixel grid**:

- monospace type, uppercase controls, hard edges and square corners;
- 2-point pixel rhythm inside a 4-point layout grid;
- two strong surface colors plus at most one accent;
- 1- or 2-point borders, stepped shadows and deliberate misalignment;
- printable ASCII as structure (`> RUN_`, `[x]`, `:: TITLE`, `+----+`),
  never as the only carrier of meaning;
- short, deliberate motion: cursor blink, type-on labels, dither transitions,
  all disabled by reduced-motion settings.

The design contract and open visual questions are in [DESIGN.md](DESIGN.md).
The build plan is in [docs/ROADMAP.md](docs/ROADMAP.md).

## Architecture

`nsh-ascii` follows the `nshm` model used by other NSH component libraries:

```text
src/                  Rust component crate, the single implementation
  ui/                 components and their public props/events
examples/gallery/     standalone NSH app for visual and interaction review
docs/                 design, roadmap and component specifications
```

The Rust crate is the source of truth. Rust apps call constructors such as
`button("Run")`; TSX apps import components registered by
`#[native_module("nsh-ascii")]`. This avoids maintaining separate React and
Rust component implementations.

## Current components

- Foundation: ASCII rules, pixel grids, dither surfaces, cursors and glyph icons.
- Actions: buttons, grouped actions, toggles and links.
- Display/data: cards, items, labels, pagination, avatars, loading states,
  tables, data tables, 21 gallery-grade chart scenarios, reusable waterfall,
  funnel, candlestick, heatmap and radar recipes, and trees.
- Forms: text fields, multiline fields, selects, comboboxes, OTP, sliders,
  checkboxes, switches, radios, fields and grouped inputs.
- Navigation/layout: tabs, accordions, collapsibles, breadcrumbs, steppers,
  calendars, carousels, resizable panes, scroll areas and sidebars.
- Overlays: dialogs, alert dialogs, sheets, drawers, popovers, tooltips,
  hover cards, controlled toasts and a global toaster.
- Menus: dropdown, context, composable menubar, native application menu bar,
  select, combobox, command, shared-viewport navigation menus and an emoji
  picker.
- Documents/workspace: diff review, code editor, rich editor, text view,
  dockable workspace and native terminal.
- Chat: attachments, direction helpers, markers, bubbles, messages and
  message scrollers.
- Recipes: terminal windows, boot sequences, log viewers, process tables and
  status dashboards.

The completion checklist contains **101 top-level components** plus exported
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
./tools/serve-web.sh
```

The library targets NSH 0.9.x. `serve-web.sh` builds and serves the static web
showcase at `http://127.0.0.1:4173/`.

## References

- [NSH](https://github.com/longbridge/nsh)
- [nsh-shadcn](https://github.com/caoxing9/nsh-shadcn) for the Rust `nshm`
  packaging pattern and shadcn-compatible API discipline.
- [nsh-longbridge](https://github.com/longbridge/nsh-longbridge) for token
  tiers, component specs and contribution conventions.

## License

TBD before the first public release.

