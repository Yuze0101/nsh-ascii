# CodeText

Status: stable.

## Usage

```rust
ui::code_text()
    .text("fn main() {\n    run();\n}")
    .selectable(true)
    .max_lines(8)
    .tab_size(4)
    .accessibility_label("Generated code");
```

```tsx
<CodeText
  text={"fn main() {\n    run();\n}"}
  selectable
  maxLines={8}
  tabSize={4}
  accessibilityLabel="Generated code"
/>
```

## Props and defaults

- `text`: the code or output string.
- `selectable=true`: text selection and copy remain native.
- `wrap=true`: long lines wrap; `false` keeps one line per row.
- `maxLines=0`: unclamped; a positive value clamps with the native tail
  ellipsis.
- `tabSize=4`: columns between tab stops.
- `accessibilityLabel`: optional spoken name for the text region.

## Behaviour

Leading spaces are kept exactly. Tabs are expanded to ordinary spaces at fixed
column stops before layout, so terminal Cells (which draw control characters as
blank) and desktop text share the same alignment. CRLF is normalized to LF for
display. The rendered glyphs and selection contain ordinary spaces, never
non-breaking spaces; copy actions therefore yield ordinary spaces.

`CodeBlock` uses `CodeText` for unnumbered content and expands tabs for its
numbered and line-part views. `ToolCallCommand` and `ToolCallOutput` use it for
commands and bounded output previews.

## TUI dialect

NSH 0.10.1's Cell text engine keeps leading spaces across newlines and wraps
in a direct probe; the previous app workaround (converting indentation to
NBSP) is therefore not needed for plain spaces. `CodeText` still expands tabs
because the terminal intentionally draws tab/control glyphs as blanks. The
same text, selection and clipboard contents are used in both dialects.

Wrapping still follows normal word-wrap rules: if a line wraps at a space, the
space at the break is consumed by the layout, not presented as indentation on
the continuation row. Use `wrap={false}` for exact horizontal code.

## Accessibility

The text region is a named group when a label is supplied. Text remains
selectable and exposes the original spaces to assistive technology. Clamping
does not truncate the underlying accessibility text.

## Open questions

- Should tab stops account for wide East Asian glyphs instead of Unicode scalar
  counts?
- Should copying from a clamped region copy all text or only what is visible?
