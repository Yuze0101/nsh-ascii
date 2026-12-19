# Coding-agent UI gap report

## Scope and state

- Workspace: `/Users/gengyuan/orca/workspaces/nsh-ascii/porbeagle`, branch
  `Yuze0101/feat-coding-agent-ui` (base `3ec99be`). The branch was clean at the
  start; all changes are additive on top of it and were committed locally.
- The Dot Code workspace was read only as a usage reference and was never
  modified.
- No Cargo or npm dependencies were added.
- Every component has one Rust implementation, registered for TSX through
  `#[native_module("nsh-glyph")]`. Presentation switches inside the Rust
  source; there are no separate desktop and TUI implementations.
- The `nsh-glyph` catalog now has 126 entries: 93 top-level pages (103
  selectable variants) and 23 composition-only parts, with generated API
  metadata in `examples/gallery/src/api.ts`.

### Contract reconciliation

- **Whitespace in the TUI.** The brief says TUI `Text` drops leading
  whitespace. A direct probe on NSH 0.10.1 showed that ordinary leading spaces
  are preserved across newlines and wraps in the Cell engine. The actual loss
  is control characters such as tab, which the terminal draws as blank.
  `CodeText` therefore preserves ordinary spaces, normalises CR/CRLF, and
  expands tabs to ordinary spaces at fixed tab stops. It never emits NBSP, so
  copying yields ordinary spaces. The probe and this reconciliation are
  recorded in `docs/components/code-text.md`.
- **Flex shrink.** NSH follows React Native flex defaults, so
  `flex-shrink` is 0 unless requested. `Button` truncation needed
  `min-w-0 shrink` on the button and `min-w-0 shrink truncate` on the label;
  `min-w-0` alone did not shrink the label. The docs and test cover this.
- **Cargo and disk hygiene.** `nsh` does not need stock toolchain Cargo here.
  Running with the forked Cargo first and the toolchain `bin` only after it
  (`PATH="$HOME/.cargo/bin:$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH"`)
  lets `nsh check`, `nsh test`, and TUI host builds resolve `cargo` to the
  huacnlee fork while still finding `rustc`, `rustfmt`, and `cargo-clippy`.
  Artifacts land in the fork's shared `/Volumes/DevData/cargo-cache/targets`,
  not in workspace `target/` directories. All workspace `target/` directories
  were removed after verification.

## Local consumption

From an app directory:

```sh
nsh add --path /path/to/nsh-glyph
```

That records `nsh-glyph` in `nsh.json` and `nsh.lock` and adds it to the app's
Rust crate. The gallery and blocks examples use the equivalent
`"nsh-glyph": { "path": "../.." }` entry.

TSX imports are normal named exports; the components are registered from Rust:

```tsx
import {
  Alert,
  AlertAction,
  AsciiRule,
  CodeText,
  Composer,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
  MessageScroller,
  ToolCall,
  ToolCallChanges,
  ToolCallCommand,
  ToolCallHeader,
  ToolCallOutput,
} from "nsh-glyph";
```

Rust apps use the same crate:

```rust
use nsh_core::prelude::*;
use nsh_glyph as ui;
```

The gallery is the live reference: each catalog entry has a live demo in
`examples/gallery/src/demos.tsx`, a Rust/TSX usage pair in
`examples/gallery/src/usage.ts`, and generated metadata in
`examples/gallery/src/api.ts`.

## Item-by-item

### 1. Multiline submit input, Textarea and Composer — complete

**What changed.** Extend `Textarea` and `InputGroupTextarea` with the full
native multiline field surface; add `Composer` as a thin composition.
`src/ui/forms_ext/textarea.rs`, `src/ui/forms_ext/input_group.rs`,
`src/ui/forms_ext/composer.rs`, `src/ui/forms_ext/mod.rs`, `src/ui/input.rs`.

**API.**

- `Textarea` / `InputGroupTextarea`: `value`, `defaultValue`, `placeholder`,
  `disabled=false`, `readonly=false`, `invalid=false`, `maxLength`,
  `autoFill="default"`, `autoCapitalize="sentences"`, `autoCorrect=true`,
  `keyboardType="default"`, `returnKeyType="default"`,
  `submitBehavior="newline"` (or `"submit"`), `pasteBehavior="insert"`,
  `autoFocus=false`, `selectTextOnFocus=false`, `caret=true`,
  `accessibilityLabel`, `accessibilityHint`.
- Events: `Change`, `Submit`, `SelectionChange { start, end }`, `Paste`,
  `KeyPress`, `Focus`, `Blur`. All are forwarded to `nsh_core::element::input`
  with `multiline(true)`.
- `Composer`: `value`, `defaultValue`, `placeholder`, `prompt=">"`,
  `submitLabel="Send"`, `stopLabel="Stop"`, `hint`, `error`, `running=false`,
  `disabled=false`, `invalid=false`, `accessibilityLabel`. Events: `Change`,
  `Submit`, `Stop`.

**States and keys.** Empty disables the Send action and suppresses submits of
whitespace-only text; focused uses a `focus-within` border/ring; disabled
blocks editing and both actions; running swaps Send for Stop and marks the
group busy while keeping the field editable; error shows a destructive frame
and a plain-language error line. Return submits with `submitBehavior="submit"`
and keeps focus; Shift+Return inserts a newline; the default newline behavior
is unchanged.

**TUI dialect.** The same native multiline input and key handling come from
`nsh/base`; Return submits in `Composer` and Shift+Return adds a line. The
prompt, toolbar and hint row use Cells and box-free ASCII chrome. Mobile-only
keyboard hints are inert, while `submitBehavior`, `autoCorrect`, focus and
every event keep their meaning.

**Showcase and tests.** `Composer` is a catalog entry and `Textarea` has an
updated live demo; the class-parser tests cover all new states. The headless
and TUI coding-agent tests exercise submit, shift-newline, Stop and running
state.

### 2. Following transcript, MessageScroller — complete

**What changed.** `src/ui/chat/thread/message_scroller.rs` now has a shared
controller over the existing flat parts. Existing exports and behavior remain.

**API.**

- New props on `MessageScroller`, `MessageScrollerProvider` and viewport:
  `follow` (controlled when set), `threshold=32` points,
  `initialScrollAtEnd=true`, `scrollToBottomLabel="Jump to latest"`,
  `renderJump` (custom content for the named jump button).
- Event: `onFollowChange({ follow })` (`MessageScrollerEvent::FollowChange`).
- Ref API on `MessageScroller` and `MessageScrollerProvider`:
  `scrollToEnd(animated?)` and `following()`.
- Existing parts remain: `MessageScrollerProvider`, `MessageScrollerViewport`,
  `MessageScrollerContent`, `MessageScrollerItem`, `MessageScrollerButton`.

**Behavior.** Content and viewport growth scroll to the end while following;
scrolling farther than `threshold` pauses following and shows the jump control
when content overflows; returning within the threshold, activating the jump
control, or calling `scrollToEnd` resumes following and emits the state
change. A controlled `follow` remains authoritative. `initialScrollAtEnd=false`
keeps the top and offers the jump control only on overflow. No timer is
involved; jump animation is native scrolling, and `scrollToEnd(false)` is
immediate.

**TUI dialect.** The same component renders a native Cell scroll view; wheel,
Page and arrow scrolling and Enter/Space activation of the jump button come
from `nsh/base`. `threshold` is measured through the layout engine in points,
and the default jump control is ASCII text. The TUI suite passes the
follow/pause/jump/ref interactions.

**Showcase and tests.** The MessageScroller demo uses controlled follow,
shows `FOLLOW / ON` / `FOLLOW / PAUSED`, the custom
`MessageScrollerButton`, and a ref-driven `Jump via ref` action. Headless
layout tests verify pause, jump resume and ref resume.

### 3. Tool call block with output viewer, ToolCall — complete

**What changed.** New `src/ui/chat/core/tool_call.rs` with a flat, composable
family; registered in `src/ui/chat/core/mod.rs` and exported from the crate
root. It has no agent-specific concepts.

**Parts and API.**

- `ToolCall`: square-cornered card; `accessibilityLabel`, children.
- `ToolCallHeader`: `name`, `status="queued"` (`queued`, `running`, `ok`,
  `error`, `cancelled`), `durationMs`, `exitCode`, `accessibilityLabel`,
  children. The spoken label composes name, status, duration and exit code;
  the visual row is hidden from AT to avoid duplicate announcements. Status is
  carried by an ASCII marker and word:
  `[ ] QUEUED`, `[~] RUNNING`, `[OK] OK`, `[ERR] ERROR`, `[-] CANCELLED`.
  `cancelled` is quiet and is never destructive/error-styled.
- `ToolCallCommand`: `command`, `prompt="$"`, `accessibilityLabel`; renders a
  selectable `CodeText`.
- `ToolCallChanges`: `files`, `maxFiles=8` (0 shows all), controlled
  `expanded`, `defaultExpanded=false`, `showAllLabel`, `showFewerLabel`,
  `accessibilityLabel`, children. Event: `onOpenChange({ open })`. It caps the
  list and offers `Show all N files` / `Show fewer files`.
- `ToolCallFile`: one changed-file row (`file`, `accessibilityLabel`).
- `ToolCallFileChange`: `{ path, status="modified", added=0, removed=0,
  binary=false }`; statuses `added` (`+ ADDED`), `modified` (`~ MODIFIED`),
  `deleted` (`- DELETED`); counts are `+n -m` or `BIN`. Long paths truncate
  visually while the accessibility label retains the full path and counts.
- `ToolCallOutput`: `output`, `path`, `expanded`, `defaultExpanded=false`,
  `previewLines=6`, `previewChars=900`, `loading=false`, `eof=true`,
  `loadedBytes`, `totalBytes`, `error`, `openFileLabel="Open file"`,
  `loadMoreLabel="Load more output"`, `expandLabel="Show full output"`,
  `collapseLabel="Collapse output"`, `accessibilityLabel`. Events:
  `onOpenChange({ open })`, `onLoadMore`, `onOpenFile`.

**Bounds and states.** The preview is capped by both lines and characters; a
visible note reports hidden lines or shortened text and `Show full output`
opens a native scroll region capped at `max-h-64`. Lazy output shows
`LOADING / <loaded>` or `<loaded> / <total>` with an ASCII meter; Load more is
disabled while loading and hidden at EOF. An optional `error` renders a
destructive banner above the output so failure context and the bounded
output remain available together. Empty output shows loading, loaded or
no-output guidance. Open-file appears when a path is present; selecting it
emits `OpenFile`.

**TUI dialect.** The same tree renders Cell borders, ASCII status markers,
command prefixes, truncating file rows, a bounded Cell scroll region and the
ASCII meter. `CodeText` preserves command/output indentation and expands
tabs. The TUI test covers running/cancelled status, lazy load, expansion,
open-file and file-list expansion.

**Showcase and tests.** The ToolCall page demonstrates a running command with
all four sections and a queued/ok/error/cancelled status matrix. Rust unit
tests cover duration/byte formatting, preview bounds (lines, characters,
trailing newlines) and cancelled styling; headless and TUI tests cover the
interactions.

### 4. Selectable, truncating rows and cards — complete

**What changed.**

- `Button` (`src/ui/button.rs`) gains `truncate=false`. With it, the button
  can shrink (`min-w-0 shrink`) and its label uses
  `min-w-0 shrink truncate text-left` while keeping the size's padding and
  height. Without it, existing `shrink-0` behavior is unchanged.
- `Item` (`src/ui/display/item.rs`) was extended rather than duplicated:
  `variant="row" | "card"`, `density="default" | "compact"`,
  `pressable=false`, `selected=false`, `disabled=false`, `accessibilityLabel`,
  and `onPress` (`ItemEvent`). `ItemTitle`/`ItemDescription` gain
  `truncate=false` and `maxLines=0`. `ItemMedia` is 9×9 by default and 7×7 in
  compact density.

**States and keyboard.** Pressable items become `nsh/base` buttons, are
focusable, emit `onPress` on Enter/Space or press, and expose selected and
disabled accessibility state. Selected items use a muted surface plus a
2-point primary leading rule; every item reserves that rule width
(`border-l-transparent` when unselected) so selection does not shift content.
Disabled items block presses and dim while staying legible. Two-line cards
compose `ItemContent` (title + description with clamp), `ItemActions` (badge
or trailing control) and optional `ItemMedia`.

**TUI dialect.** The same `Item` maps to Cell rows and cards; the selected
rule becomes a leading Cell line. Badge dots use the `■` terminal glyph
(hidden from AT) instead of the desktop 2×2 pixel well. Focus, activation and
Tab order come from `nsh/base`. Truncated labels become Cell ellipsis in both
dialects.

**Showcase and tests.** The Button page has a truncating-label section; the
Item page has selectable cards with badges, a disabled card and a compact
state. Headless tests verify selection and truncated button width; class tests
cover all variants.

### 5. Whitespace-preserving code and output text — complete

**What changed.** New `CodeText` (`src/ui/document/code_text.rs`) plus
integration into `CodeBlock` (`src/ui/document/code_block.rs`), and use by
`ToolCallCommand` and `ToolCallOutput`.

**API.** `CodeText`: `text`, `selectable=true`, `wrap=true`, `maxLines=0`,
`tabSize=4`, `accessibilityLabel`.

**Behavior.** Leading spaces are kept exactly. Tabs are expanded to ordinary
spaces at fixed column stops before layout; CRLF and lone CR are normalised to
LF. Selection and copy remain native and contain ordinary spaces, never NBSP.
`wrap=false` keeps one row per line; `maxLines>0` clamps with the native tail
ellipsis while keeping the underlying text for AT. Unnumbered `CodeBlock`
content uses `CodeText`; numbered lines and `CodeBlockLine` use the same tab
expansion.

**TUI dialect.** The TUI Cell engine preserves ordinary leading spaces in
NSH 0.10.1; the previous app workaround (NBSP) was therefore not needed.
`CodeText` still expands tabs because the terminal draws control characters as
blanks. The TUI test verifies that `let delta` appears at least four columns
right of `fn compare` in the screenshot Cell rows.

**Showcase and tests.** The Code Text page shows preserved indentation, a
two-line clamp, no-wrap and plain copyable text; CodeBlock's demo was checked
by existing tests. Rust unit tests cover tab stops and CR/CRLF.

### 6. Scrollable dialog body — complete

**What changed.** `DialogContent` is capped to the modal viewport with
`max-h-full min-h-0 overflow-hidden`; header and footer are `shrink-0`. New
`DialogBody` (`src/ui/overlays/modal/dialog.rs`, exported as
`ui::dialog_body()`).

**API.** `DialogBody`: `size="md"` (`sm` 160, `md` 320, `lg` 480 points
maximum), `gutter=true` (trailing padding so an overlay scrollbar does not
cover text), `accessibilityLabel`, `children`.

**Behavior and TUI.** `DialogBody` is a bounded native scroll region
(`flex-1 min-h-0` with a maximum height) between fixed header and footer.
The terminal uses the same capped Cell scroll region, keeps header and footer
visible, and ignores overlay scrollbar pixels; `gutter` remains harmless
trailing padding.

**Showcase and tests.** The Dialog page has a "Scrollable body" state with
twelve fields at `size="sm"`; the headless test opens it, verifies the title
and footer action, and closes it with Escape.

### 7. Full-width AsciiRule — complete

**What changed.** `AsciiRule` gains `stretch=false` in
`src/ui/foundation/ascii_rule.rs`.

**API and behavior.** Existing `label`, `orientation`, `glyph`, `length=12`
(horizontal clamped 1..60, vertical 2..16) and `decorative=true` are unchanged.
With `stretch=true` on a horizontal rule, `on_layout` measures the container
width, reserves the label width (measured with `text_metrics`), both gaps and
the two equal rule segments, and repeats the glyph to fill the available
width (safety cap 4096). Vertical rules keep `length` because the container
has no defined height.

**TUI dialect.** `text_metrics` uses the terminal's Cell width, so the rule
fills the available terminal columns; box-drawing and ASCII glyphs are one
Cell. The class test and the TUI page-preview test cover it.

**Showcase and tests.** The AsciiRule demo includes a labeled stretched rule,
fixed rules, vertical dividers and decorative ASCII variants; headless tests
verify a stretched rule produces a width-derived run of glyphs.

### 8. Alert structured action area — complete

**What changed.** New `AlertAction` part in `src/ui/alert.rs`, exported from
`src/ui/alert.rs` and the crate root.

**API.** `AlertAction`: `accessibilityLabel`, `children`. It renders a
top-hairline, wrapping action row with `role=Group` and an optional group
label. Existing `Alert` API and tones are unchanged.

**Behavior and TUI.** Actions sit under the alert body with the same bordered
Cell panel and leading rule in the terminal; `nsh/base` buttons provide
Enter/Space activation. The alert title and description remain the textual
labels; tone is never conveyed by color alone.

**Showcase and tests.** The Alert page's "Structured actions" state uses
`AlertAction` with Reconnect and Copy actions and a toast on activation; the
headless test presses the action and asserts the toast.

## Coordinator follow-ups

Complete:

- **Badge terminal dot glyph.** `src/ui/badge.rs` renders a hidden `■` text
  glyph instead of the 2×2 pixel well in the terminal dialect; desktop is
  unchanged. Covered by the TUI Badge assertion.
- **Dialog scrollbar gutter/padding.** `DialogBody`'s `gutter=true` reserves
  trailing padding; `size` caps the scroll region. Covered in `dialog.md`.
- **Selectable config cards with badge, two-line description and trailing
  action.** Implemented through the existing `Item` family (`variant="card"`,
  `pressable`, `selected`, `ItemContent`, `ItemActions`), rather than a second
  card component. Covered by the Item demo and headless test.

Deferred (with reasons):

- **DiffView invalid-patch error state and incremental patch input.** The
  library's `DiffView` is intentionally a thin wrapper preserving the exact
  `nsh/base::DiffView` prop/event surface (verified by the parity test in
  `src/ui/document/mod.rs`; 28 props, 7 events). A malformed-patch banner and
  incremental-patch update semantics need a designed diagnostics/streaming
  contract (what counts as invalid, whether partial hunks render, how
  `oldValue`/`newValue` interact) that is not settled in `DESIGN.md`. Adding a
  parallel parser wrapper without that contract would diverge from the
  upstream surface and risk misleading states.
- **DiffView bounded height props.** Apps can already constrain the view with
  host `class="h-[...]"` / `max-h-*` utilities, which pass through the wrapper
  unchanged. A semantic `height`/`maxHeight` prop would be a new public
  extension over the upstream wrapper and should be designed alongside the
  other DiffView additions; it is deferred rather than guessing token names.
- **Read-only document viewer with `READ ONLY`, path, byte progress and
  `LOAD MORE`.** Not one of items 1–8. `TextView` already provides read-only
  Markdown/HTML and `CodeText` provides selectable code with preserved
  whitespace, so the remaining piece is a file/document composite with an
  explicit file-loading and progress model. That is a new component family
  whose parts and ownership of loading should be designed before
  implementation.

Follow-up review: these three items were re-evaluated while fixing adoption
issues in [FOLLOWUP_REPORT.md](FOLLOWUP_REPORT.md). None is a cheap additive
fix without settling a new contract, so they remain deferred with the reasons
above.

## Open questions

The detailed per-component lists are in `docs/components/*.md`; the decisions
that need an owner call are:

- **Composer:** Should editing stay enabled while running (current choice:
  yes, so the next prompt can be drafted)? Should Stop be neutral or
  destructive? Should the field grow to a maximum before scrolling? Should
  `autoCorrect=false` be the default in every locale?
- **MessageScroller:** Should any upward scroll pause, or only scrolling
  farther than `threshold` (current: beyond threshold)? Should the jump
  control reserve layout space? Should auto-follow during streaming ever be
  animated?
- **ToolCall:** Do loaded/total bytes mean logical text bytes or transport
  chunks? Should long paths use middle ellipsis? Should output have a
  built-in copy action? We render an error banner above the surviving output
  rather than replacing it; confirm that when an error also carries output.
- **Item:** Is the reserved 2-point leading selection rule preferable to an
  overlay/inset mark? Do compact cards need a separate touch-size token? Do
  cards want both a leading rule and a corner mark at large sizes?
- **CodeText:** Should tab stops account for East Asian wide glyphs? Should
  copying from a clamped region copy all text or only what is visible?
- **DialogBody:** Is a `gutter` boolean enough, or should there be named
  scrollbar variants? Should a modal remember body scroll position between
  openings?
- **AsciiRule:** Should vertical stretch follow a measured parent height? Is a
  cap class needed for intentionally short viewport rules?
- **AlertAction:** Left or right align when there are more than two actions?
  Should `tone="danger"` expose `role=alert`?

## Verification (forked Cargo)

All commands below were run from the workspace root with:

```sh
PATH="$HOME/.cargo/bin:$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH"
```

| Check | Result |
|---|---|
| `cargo fmt --check` | pass |
| `cargo test` | 197 passed, 0 failed; 2 doc tests ignored |
| `cargo clippy --all-targets` | pass |
| `nsh check examples/gallery` | pass |
| `nsh check examples/blocks` | pass |
| `nsh test examples/gallery` | 49 passed, 0 failed |
| `nsh test examples/blocks` | 2 passed, 0 failed |
| `nsh test examples/gallery --target tui --filter "terminal"` | 5 passed, 0 failed (includes the coding-agent TUI test) |

New automated coverage lives in
`examples/gallery/tests/coding-agent-ui.test.tsx` (five headless tests and one
TUI test) plus the Rust unit tests in `tool_call.rs`, `code_text.rs`,
`message_scroller.rs`, `composer.rs`, `item.rs`, `button.rs`, `dialog.rs`,
`alert.rs` and `ascii_rule.rs`.

Observation: the existing gallery `showToast`/Toaster path emits NSH's
debug-only "signal was written in a component body" warning when an action
fires a toast. It predates this work and is not emitted by the new
components; it was left untouched. The pre-existing TUI assertion that
screenshotted `Skeleton` while specifically on its `▓` animation phase was
made phase-independent (`[░▒▓]{6,}`) so the Cell-fill check no longer depends
on animation timing; the component itself is unchanged.
