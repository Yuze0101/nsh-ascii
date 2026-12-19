# DiffView

Status: stable.

## Usage

```rust
ui::diff_view()
    .old_value("let ready = false;")
    .new_value("let ready = true;")
    .language("rust")
    .layout(DiffLayout::Split)
    .max_height(Points(220.0));

ui::diff_view()
    .patch(unified_patch)
    .layout(DiffLayout::Unified)
    .max_height(Points(220.0))
    .on_parse_error(|message: &SharedString| log(message.as_str()));
```

```tsx
<DiffView
  oldValue={"let ready = false;"}
  newValue={"let ready = true;"}
  language="rust"
  layout="split"
  maxHeight={220}
/>

<DiffView
  patch={unifiedPatch}
  layout="unified"
  maxHeight={220}
  onParseError={(event) => report(event.message)}
/>
```

## Parts

`DiffView` is one component over `nsh/base`'s diff surface and preserves its
complete prop, event and part surface. The `nsh-glyph` additions are the
bounded viewport and the parse-failure state; there is no second diff
implementation.

## Props and defaults

All `nsh/base` props keep their names, defaults and behavior:
`oldValue`, `newValue`, `patch`, `language`, `ignoreWhitespace`,
`layout="split"`, `inline`, `indicators`, `contextLines=3`, `expandAll`,
`lineNumbers=true`, `background=true`, `fontFamily`, `fontSize=13`,
`lineHeight=20`, `renderSeparator`, `renderHunkActions`, `classes`, `styles`,
`softWrap`, `contentInset`, `selectLineOnPress`, `annotations`,
`renderAnnotation`, `renderAddAnnotation`, `renderFileHeader`, `decorations`
and `highlighting=true`.

Additive props:

- `maxHeight`: optional maximum height in points. Content shorter than the cap
  keeps its natural height; taller content scrolls inside the viewport. When
  unset, the natural height is kept with a 192-point floor. App classes still
  work, but `maxHeight` replaces a `class="max-h-[220px]"` workaround.
- `testID` (host prop): names the outer frame for tests.

## Events

All `nsh/base` events remain (`onChange`, `onLineNumberPress`,
`onStatsChange`, `onLineSelectionChange`, `onFileToggle`, `onScroll`,
`onHunkBoundsChange`).

- `onParseError({ message })`: additive event emitted when a unified `patch`
  fails structural validation or the reported error changes. The message is the
  same plain-language text shown in the fallback.

## States and bounds

- **Valid text diff**: `oldValue`/`newValue` render through `nsh/base`
  unchanged.
- **Valid unified patch**: a patch whose hunk headers and line counts pass the
  structural check renders through `nsh/base` unchanged, including binary,
  rename and mode-only headers.
- **Malformed or truncated patch**: when `oldValue` and `newValue` are unset,
  the patch is checked before rendering. A malformed header, unexpected hunk
  line, count mismatch, early-ending hunk or text without any diff structure
  shows a destructive-framed fallback with `[ERR] DIFF UNAVAILABLE` and
  `Could not parse this unified diff: <line and reason>` instead of a blank
  view. No partial hunks are rendered and no misleading diff rows appear.
- **Bounded viewport**: `maxHeight` caps the viewport height in points; rows
  beyond the cap scroll with the native diff scroll view. In a terminal the
  same cap is mapped through the Cell layout.
- **Empty patch**: an empty or whitespace-only patch is not an error; it
  renders as an empty diff as upstream does.

No timers or motion are involved. The parse-failure fallback is a complete
resting frame.

## Accessibility

The fallback is a role `Alert` with an assertive live region, visible text and
the same message delivered to `onParseError`, so parse failure is never
color-only. Valid diffs keep `nsh/base`'s line numbers, selection, navigation,
labels and keyboard behavior. `maxHeight` changes only layout; focus and
keyboard scrolling remain native.

## TUI dialect

The same Rust component renders in the terminal Cell grid. `maxHeight` uses
the same layout cap and native scrolling; `layout`, syntax highlighting,
line numbers, hunk navigation and events behave as on desktop. A malformed
patch shows the same ASCII `[ERR] DIFF UNAVAILABLE` fallback and emits the same
`onParseError` event. The gallery terminal tests cover the bounded patch and
the fallback.

## Open questions

- Should the fallback include the original patch text in a collapsed detail
  region for copy/paste recovery?
- Should `maxHeight` also accept the semantic `sm`/`md`/`lg` sizes used by
  `DialogBody`, or is a numeric point cap enough?
- Should malformed patches render valid hunks before the failure, or keep the
  current all-or-nothing fallback?
