# Final coding-agent UI follow-up

Base: `a629596 fix: improve coding-agent component adoption` on
`Yuze0101/feat-coding-agent-ui`. This pass closes the remaining component gaps
that Dot Code still worked around. Changes are additive: no dependency was
added, no existing API, test or gallery state was removed, and the Dot Code
workspace was not modified.

## 1. Composer cancelling state

**What changed.** `Composer` (`src/ui/forms_ext/composer.rs`) gains a
`cancelling` state independent of `disabled`. While `cancelling` is true with
`running`, the input remains editable unless `disabled` is also set, the Stop
button stays rendered but is disabled and emits no `Stop`, Send stays
unavailable, Return does not submit, the group is marked busy, and a polite
live region reads
`Cancelling. Stop is unavailable.` Clearing `cancelling` restores the normal
Stop state. Existing `disabled`, `running`, error and hint behavior is
unchanged.

**API.**

- `ComposerProps.cancelling: Prop<bool>` (Rust), `cancelling?: boolean`
  (TSX), default `false`.

**Test.** `examples/gallery/tests/coding-agent-ui.test.tsx` > "composer
exposes fieldTestID and a cancelling state that keeps editing but locks Stop"
submits a draft, requests cancellation, verifies that Stop is disabled and
reports disabled accessibility state, types and submits while cancelling to
confirm the field stays editable and Return is blocked, then finishes
cancellation and confirms the normal state returns. The TUI test "terminal:
composer cancelling, fieldTestID and DiffView bounds work in Cells" covers the
same state transitions in the Cell dialect.

**TUI dialect.** The single Rust component drives both hosts. The terminal
keeps the native multiline editor editable, disables the Cell Stop action and
renders the same status text and accessibility state.

**Consumer update.** Replace the `disabled={cancelling}` workaround with
`running={running}` and `cancelling={isCancellationPending}`; keep `disabled`
for a genuinely non-interactive composer. Clear `cancelling` when the
cancellation finishes.

## 2. Composer field test hook

**What changed.** `Composer` forwards an optional `fieldTestID` to the inner
native multiline field as `id:<fieldTestID>`. The Composer's existing `testID`
still names the outer group, and its accessibility label still names the
field.

**API.**

- `ComposerProps.field_test_id: Prop<Option<SharedString>>` (Rust, renamed
  `fieldTestID`), `fieldTestID?: string` (TSX).

**Test.** The desktop and terminal Composer tests above use
`app.clear("id:agent-prompt")`, `app.type("id:agent-prompt", ...)`,
`app.value("id:agent-prompt")` and `app.layout("id:agent-prompt")` to target
the native field directly instead of resolving it by accessibility label.

**TUI dialect.** The same `test_id` is attached to the native terminal input,
so `id:<fieldTestID>` resolves in both hosts.

**Consumer update.** Pass a stable `fieldTestID` and target
`id:<fieldTestID>` in tests. The previous accessibility-label lookup still
works.

## 3. DiffView parse errors

**What changed.** `DiffView` (`src/ui/document/diff_view.rs`) now delegates to
the full `nsh/base` diff surface instead of a minimal wrapper, preserving all
upstream props, events and behavior. A structural validator
(`src/ui/document/diff_patch.rs`) checks a unified `patch` before rendering
when `oldValue` and `newValue` are unset. Valid patches, including CRLF, `\ No
newline` markers, binary/rename and header-only patches, render exactly as
before. A malformed, truncated or non-diff patch renders a complete
plain-language fallback in a destructive frame:
`[ERR] DIFF UNAVAILABLE` and
`Could not parse this unified diff: <line and reason>`. No partial hunks are
drawn. The fallback is an assertive live-region alert and the same message is
emitted to the app.

**API.**

- Event `DiffViewEvent::ParseError(SharedString)` (Rust) /
  `onParseError={({ message }) => ...}` (TSX), additive after the complete
  upstream event set.
- Existing upstream events retain their names and argument shapes.

**Test.** Eight Rust tests in `src/ui/document/diff_patch.rs` cover valid
patches, CRLF/no-newline markers, binary/rename headers, truncated hunks,
malformed headers, unexpected hunk lines, count overflow and non-diff text.
`ui::document::tests::wrappers_keep_the_upstream_prop_and_event_surface`
asserts exact prefix parity with `nsh/base::DiffView` plus exactly the
`maxHeight` prop and `onParseError` event.
`examples/gallery/tests/coding-agent-ui.test.tsx` > "diff view bounds its
viewport and reports malformed patches" asserts that a valid diff still
renders, a malformed patch shows both fallback lines, and `onParseError`
receives the line-numbered message. The terminal test above verifies the same
fallback in Cells.

**TUI dialect.** The same validator and fallback run in the terminal; the
message is rendered as Cell text and the same event is emitted.

**Consumer update.** Apps can handle `onParseError` to update their own
status, but no longer need a blank-state workaround. Valid diff callers need
no change.

## 4. DiffView bounded height

**What changed.** `DiffView` gains an optional semantic viewport cap,
`maxHeight`. When set, the outer frame caps at that height in points and the
upstream diff viewport scrolls inside it. When unset, the prior 192-point
minimum and natural height are preserved. Existing app classes still work,
but the prop removes the need to wrap or size the component with
`max-h-[...]`.

**API.**

- `DiffViewProps.max_height: Prop<Option<Points>>` (Rust, renamed
  `maxHeight`), `maxHeight?: number | null` in points (TSX).

**Test.** The gallery "diff view bounds its viewport and reports malformed
patches" test asserts a valid diff stays visible with positive height inside
its existing 300-point frame and the `maxHeight={160}` diff has positive
height at most 160 points. The TUI test asserts the same bound holds for the
Cell viewport.

**TUI dialect.** The same style refinement caps the terminal viewport; rows
scroll natively in Cells.

**Consumer update.** Replace fixed wrapper height classes with
`maxHeight={<points>}`. Content shorter than the cap keeps its natural height.

## 5. Read-only document viewer

Still deferred. `TextView` already provides read-only Markdown/HTML and
`CodeText` provides selectable code with preserved whitespace. The remaining
piece is a file/document composite with a path, byte progress and
`LOAD MORE`; its loading ownership, progress units and parts need a contract
design before implementation, so it was not added as a drive-by prop.

## Documentation and showcase

- Added `docs/components/diff-view.md`.
- Updated `docs/components/textarea.md`, `docs/COMPONENTS.md`, `docs/TUI.md`
  and `docs/GAP_REPORT.md`.
- Added the cancelling Composer controls and the valid, bounded and malformed
  DiffView states to the gallery; refreshed `examples/gallery/src/usage.ts`
  and regenerated `examples/gallery/src/api.ts` (126 components).
- Added the Composer and DiffView coverage to
  `examples/gallery/tests/coding-agent-ui.test.tsx`, including terminal
  coverage.

## Verification

Run from the workspace root with the forked Cargo first on `PATH`:

```sh
PATH="$HOME/.cargo/bin:$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH"
```

| Check | Result |
|---|---|
| `cargo fmt --check` | pass |
| `cargo test` | 206 passed, 0 failed; 2 doc tests ignored |
| `cargo clippy --all-targets` | pass |
| `nsh check examples/gallery` | pass |
| `nsh check examples/blocks` | pass |
| `nsh test examples/gallery` | 54 passed, 0 failed |
| `nsh test examples/blocks` | 2 passed, 0 failed |
| `nsh test examples/gallery --target tui --filter "terminal"` | 6 passed, 0 failed |

Pre-existing debug warnings about signals written in component bodies/effects
remain in gallery tests triggered by existing demos; they are outside these
changes. No workspace target directories are left behind after the final
check. All changes are committed locally on the existing branch; nothing was
pushed and no pull request was opened.
