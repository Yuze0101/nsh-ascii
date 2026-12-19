# Coding-agent UI adoption follow-up

Base: `43e63ad feat: add coding-agent UI components` on
`Yuze0101/feat-coding-agent-ui`. This pass makes three additive fixes for
consumers adopting the library and re-evaluates the deferred items in
[GAP_REPORT.md](GAP_REPORT.md). No dependencies were added, no breaking API
changes were made, and no existing gallery state or test was removed.

## 1. DialogBody natural height on desktop TSX

**What changed.** `src/ui/overlays/modal/dialog.rs` no longer gives
`DialogBody`'s root a zero flex basis. The root is now content-sized
(`flex min-h-0 w-full flex-none flex-col`) and the inner native scroll view
keeps the semantic `size` cap (`sm` 160, `md` 320, `lg` 480 points) without
`flex-1`. A short body fits its content; an overflowing body stops at its cap
and scrolls. `DialogHeader` and `DialogFooter` remain `shrink-0`, so they stay
visible without application height classes.

**API.** No prop or event changes. Existing `DialogBody.size`, `gutter`,
`accessibilityLabel` and `children` keep their behavior.

**Test.** `examples/gallery/tests/coding-agent-ui.test.tsx` ›
"dialog body has a natural bounded height without app classes on desktop"
opens the overflowing twelve-field dialog, asserts the labelled scroll region
has height greater than zero and at most 160 points, asserts the header and
footer are visible and unclipped, scrolls the body by 80 points, and confirms
the content moves while the footer remains visible. The existing dialog test
continues to open and dismiss the dialog with Escape.

**TUI dialect.** The same Rust tree uses a content-sized Cell body bounded by
the semantic size cap. The TUI gallery smoke sweep covers the page and the
full terminal suite passes.

**Consumer update.** Remove the app-side `h-[384px] flex-none` workaround
classes from `DialogBody`; natural sizing now works. Choose a different cap
with the existing `size` prop when needed.

## 2. Spinner spoken-only label

**What changed.** `Spinner` (`src/ui/display/spinner.rs`) gains
`accessibilityLabel` (Rust: `accessibility_label`). The accessible name now
uses `accessibilityLabel`, then `label`, then the existing `Loading`
fallback. The visible `label` prop keeps its exact existing behavior: when
set, it still draws beside the spinner and is still spoken unless
`accessibilityLabel` overrides the spoken name. When only
`accessibilityLabel` is set, no text is drawn.

**API.** New prop on `SpinnerProps`:

- `accessibility_label` / `accessibilityLabel`: `Option<SharedString>` /
  `string | null`, spoken only.

Existing `label`, `size`, `variant`, and `animated` props are unchanged.

**Test.** The Rust unit test
`ui::display::spinner::tests::accessibility_label_overrides_the_spoken_name`
checks precedence and the `Loading` fallback.
`examples/gallery/tests/coding-agent-ui.test.tsx` ›
"spinner can announce a spoken-only label without drawing it" first confirms
the unchanged visible `syncing` label and its progressbar name, then confirms
an icon-only spinner with `accessibilityLabel="Background sync in progress"`
exposes that accessible label while no rendered text contains it.

**TUI dialect.** The same component maps `Matrix`, `Dots`, and `Led` to
single-cell Braille frames and `Ascii` to `|/-\`; a visible `label` still
draws Cells and `accessibilityLabel` remains spoken only. The mapping is
documented in `docs/TUI.md`.

**Spec.** Added `docs/components/spinner.md`, including both label
behaviors and the accessibility precedence.

**Consumer update.** Consumers that removed `label` to avoid visible duplicate
status text can pass `accessibilityLabel` instead. Anyone relying on visible
`label` needs no change.

## 3. Composer focus ref and action/footer slots

**What changed.** `Composer` (`src/ui/forms_ext/composer.rs`) now exposes a
ref and two optional named slots. The existing prompt, native multiline
field, Send/Stop toolbar, hint/error row, key handling, and states remain
unchanged.

**API.**

- `ComposerRef` / `ComposerApi::focus()`: moves keyboard focus into the native
  multiline field. A disabled Composer stays unfocused.
- `trailing`: optional slot rendered in the action row before the built-in
  Send/Stop button. Apps supply Retry, extra actions, or a small row of
  controls; the app owns those controls' labels, disabled state, and events.
- `footer`: optional slot rendered as a separate full-width row below the
  toolbar, for example shortcut hints. When unset, no empty footer row is
  rendered.
- `TextareaRef` / `TextareaApi::focus()`: additive focus ref on `Textarea`,
  used internally by Composer and available to direct `Textarea` consumers.

**Test.** `examples/gallery/tests/coding-agent-ui.test.tsx` ›
"composer exposes slots and ref focus while keeping Return, shift-newline and
Stop" asserts the Retry trailing control and footer shortcuts render, presses
Retry and waits for its log, types a multiline draft with Shift+Return,
presses a toolbar button to move focus off the field, presses the demo's
`Focus prompt` button (which calls `composerRef?.focus()`), presses Enter and
waits for the 29-character submission, then presses Stop. The terminal test
"terminal: coding-agent components keep their Cell layout and interactions"
exercises the same footer, Retry, ref focus and Enter/Stop flow in the Cell
dialect. The Composer class-parser test includes the new `TRAILING` and
`FOOTER` classes.

**TUI dialect.** `src/ui/forms_ext/composer.rs` is the single implementation;
the terminal uses the same native `Textarea` and `nsh/base` key handling. The
`trailing` slot keeps native keyboard order before Send/Stop, the `footer`
slot is a Cell row, and `focus()` moves the native terminal input focus.

**Consumer update.** Dot Code can replace its wrapper chrome with `Composer`
and pass RETRY / extra actions through `trailing`, shortcut hints through
`footer`, and a `ComposerRef` through `ref`; call `ref.focus()` from commands
or shortcuts. Use `stopLabel` when custom Stop wording is wanted. Existing
`Composer` callers need no update, and controls supplied in slots remain
app-owned (including their disabled states).

## Deferred items re-evaluated

All three items deferred in [GAP_REPORT.md](GAP_REPORT.md) were reviewed and
left deferred; none is a cheap additive fix without settling a new contract:

- **DiffView invalid-patch error state and incremental patch input.** `DiffView`
  is intentionally a thin wrapper preserving the exact `nsh/base::DiffView`
  prop/event surface and its parity test. Upstream has no parse-error or
  incremental-edit surface; deciding whether malformed input renders partial
  hunks, replaces output, or emits diagnostics is a new API design.
- **DiffView bounded height props.** Apps already constrain `DiffView` with
  pass-through host classes such as `max-h-*`. Adding semantic height props
  would diverge from the upstream wrapper and should be designed with any
  other DiffView additions rather than guessed here.
- **Read-only document viewer.** `TextView` already provides read-only
  Markdown/HTML and `CodeText` provides selectable code with preserved
  whitespace. A composite with path, byte progress, and `LOAD MORE` needs a
  designed file-loading ownership model and new parts; it is not a small prop
  extension.

No changes were made to `src/ui/document/diff_view.rs` or
`src/ui/document/text_view.rs`.

## Verification

Run from the workspace root with:

```sh
PATH="$HOME/.cargo/bin:$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH"
```

| Check | Result |
|---|---|
| `cargo fmt --check` | pass |
| `cargo test` | 198 passed, 0 failed; 2 doc tests ignored |
| `cargo clippy --all-targets` | pass |
| `nsh check examples/gallery` | pass |
| `nsh check examples/blocks` | pass |
| `nsh test examples/gallery` | 51 passed, 0 failed |
| `nsh test examples/blocks` | 2 passed, 0 failed |
| `nsh test examples/gallery --target tui --filter "terminal"` | 5 passed, 0 failed |

All changes are committed locally on the existing branch; nothing was pushed
and no pull request was opened. The generated
`examples/gallery/src/api.ts` metadata was refreshed from the emitted
declarations.
