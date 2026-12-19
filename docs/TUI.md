# Terminal (TUI) dialect

NSH's terminal backend (`nsh run --target tui`, `nsh-platform-tui`) renders
the same TSX or Rust component tree into a terminal's Cell grid. `nsh-glyph`
stays one Rust implementation: behavior comes from `nsh/base`, props and
events stay semantic, and components switch their **presentation dialect**
inside the Rust source when the platform idiom is `terminal`
(`nsh_base::terminal::is_terminal()`, TSX `platform.idiom === "terminal"`).

## Guarantees

Every component keeps these in both dialects:

- `nsh/base` behavior: presses, keyboard traversal and activation, focus and
  focus-within, disabled, selection, scrolling, modals, menus, text editing;
- role, label, accessibility state and reading order;
- a complete resting frame: terminal hosts report reduced motion, so motion
  never carries information on its own;
- semantic theme tokens (the terminal maps them to its own palette: default
  ink, dim, accent).

Best-effort GUI-only decoration (fills, rings, outlines, shadows, opacity,
radial gradients, blur, non-translation transforms, pixel sizes) is left out
by the terminal painter rather than imitated.

## Cell mappings

| Component family | GUI dialect | Terminal dialect |
|---|---|---|
| `DotMatrix` (`Characters` / `Braille`) | character ramp / Braille text | unchanged; one Cell per glyph |
| `DotMatrix` (`Led`) | 5px LED views | `braille_lines` 2×4 Braille rows |
| `DotDigits` (`Led`) | 5×7 pixel dot views | 2-row Braille text (`encode_braille_string`) |
| `DotDigits` (`Braille` / `Unicode`) | Braille / block text | unchanged |
| `PixelMotion` | 5×5 LED views | 3×2 Braille cells (`braille_5x5`) |
| `Spinner` (`Matrix` / `Dots` / `Led`) | LED views | single-cell Braille frames; `Ascii` stays `\|/-\`; `accessibilityLabel` is spoken only |
| `RefreshIndicator` | LED orbit chip | single-cell Braille frame, `v` while pulling |
| `Skeleton` | 18 × 8pt dither rows | rows from the app's height / Cell height, absolute fill so the explicit height applies |
| `Progress` | segmented LED view bar | `nsh/base` terminal bar (`━` / `─`) |
| `Switch` / `Checkbox` | pixel track / well | `nsh/base` terminal marks (`[✓]` / `[ ]` / `[-]`) |
| `Radio` | 3×3 pixel well | `nsh/base` terminal mark (`[●]` / `[ ]`), custom mark omitted |
| `Slider` | 2.5px rail + box thumb | `nsh/base` terminal track (`━` / `─` / `●`), perpendicular root so the track fills |
| `Tabs` | underline pixel strip | selected reversed band from `nsh/base`; custom strip omitted |
| `Separator` | 1px filled rule | `─` row / `│` column sized to the Cell grid |
| `StatusLine` | 8px filled dot | `●` / `○` glyph in the tone's ink |
| `DropdownMenu` / `ContextMenu` / `Menubar` checkable items | 3×3 pixel well | `nsh/base` menu mark at the row's end (`✓` / `●`) |
| `Select` / `Combobox` rows | pixel well / render item | `nsh/base` listbox terminal row and mark |
| `ResizablePanelGroup` | grip dots | `nsh/base` terminal divider line |
| `PixelIcon` | 24×24 SVG | rasterized by the terminal image renderer, or its accessibility label where the terminal cannot draw it |
| `AsciiRule` / `DitherSurface` / `PixelGrid` / `AsciiFrame` / `Cursor` / status chrome | glyph text | unchanged |
| `AsciiRule` (`stretch`) | fills measured width | fills measured Cell width; label and gaps reserved |
| `Textarea` / `Composer` | native multiline input | native terminal multiline input; Return submits in `Composer`, Shift+Return adds a line; `cancelling` disables Stop, `fieldTestID` names the native input, and `trailing`/`footer` slots and the focus ref match desktop |
| `DiffView` | native diff with `maxHeight` cap and parse fallback | native Cell diff; `maxHeight` caps the Cell viewport, and a malformed patch shows the same ASCII `[ERR] DIFF UNAVAILABLE` fallback plus `onParseError` |
| `CodeText` / `CodeBlock` | selectable monospace text | leading spaces preserved; tabs expanded to ordinary spaces |
| `MessageScroller` | native scroll + follow controller | native Cell scroll; same follow state, threshold, jump control and ref |
| `ToolCall` | card with header, command, changes and output | Cell card, ASCII status/prefixes, bounded scroll output, inline byte readout with compact ASCII meter |
| `Bubble` | fit-content bubble capped at 80% | full-width fit-content bubble so long text wraps instead of clipping |
| `Empty` | centered header capped by `max-w-sm` | `EmptyHeader` takes `w-full max-w-sm` so its description wraps inside the bound |
| `DialogBody` | content-sized body capped by its semantic size + scrollbar gutter | content-sized Cell body bounded by its size cap with content padding |
| `AlertAction` | bordered action strip | wrapping Cell action row with native buttons |
| `Badge` (`dot`) | 2×2 LED dot | `■` glyph in the badge's text color |

## Preview

```sh
# inside examples/gallery
./tools/preview-tui.sh
# or directly
nsh run --target tui
```

In the terminal host the gallery's **Components** page switches to a
single-column TUI catalog: every component has a live `TUI SPECIMEN` preview
in the Cell dialect and opens its full live demo, usage and API page. The
sidebar lists all component pages, and the command palette (`Cmd/Ctrl+K`)
jumps to any component. Use the mouse or the terminal key scheme (Tab to move
focus, Enter/Space to press, Esc to close or go back, arrows to move, scroll
keys to read).

Automated coverage:

```sh
nsh test examples/gallery --target tui --filter "terminal"
```

runs the terminal-only gallery tests: the TUI catalog, every component page
smoke sweep, LED/Skeleton/control adapters and menu marks. Without
`--target tui` the same tests are skipped.

## Known NSH terminal backend limits

These are `nsh-platform-tui` limits, not nsh-glyph styles: the native
`nsh_base::Terminal` VT emulator view is not drawn by the terminal host (its
frame stays an empty box), and the gallery's `Terminal` page still previews
its frame and status chrome. Small SVG `PixelIcon`s rasterize to Braille or
half-block cells; on 16-colour terminals pictures fall back to their label.
Focus rings, outlines, shadows, opacity, gradients and non-translation
transforms are intentionally left out by the terminal painter.

## Notes for new components

1. Keep behavior on `nsh/base`. Do not encode meaning in `ring-*`, opacity,
   fills or motion.
2. Put a visual branch behind `crate::ui::foundation::terminal::is_terminal()`
   and keep the same props/events.
3. Pixel view grids (`size-[Npx]`, sub-Cell gaps, tiny fills) need a glyph
   encoding in the terminal; use Braille 2×4 for dot matrices, block/box
   drawing for rulers and bars.
4. If a `nsh/base` control renders its own terminal form, do not mount your
   custom indicator as a child that survives; use the base `indicator` /
   `track` / `thumb` props or omit the part in the terminal.
5. When size comes from the app's classes in a terminal, remember content
   boxes take their height from content: make the fill absolute (as
   `Skeleton` does) so `h-*` classes still apply.
6. Add terminal classes to the component's `every_class_is_known_to_nsh`
   test and to the TUI gallery tests when behavior changes.
7. A container's `max-w-*` does not narrow the room its children measure in
   when it is narrower than the parent's width. Give the container an explicit
   width alongside the maximum (as `EmptyHeader` does with `w-full`), or let
   the text take the available width (as `Bubble` does with `max-w-full` in
   the terminal); otherwise measured text wraps to the wider room and clips
   at the box edge.
