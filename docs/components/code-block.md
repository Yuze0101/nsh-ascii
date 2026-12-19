# CodeBlock

Status: stable.

## Usage

```rust
ui::code_block()
    .child(ui::code_block_header().child(ui::code_block_title().title("main.rs")))
    .child(ui::code_block_content().code("fn main() {\n    run();\n}").line_numbers(true))
```

```tsx
<CodeBlock>
  <CodeBlockHeader><CodeBlockTitle title="main.rs" /></CodeBlockHeader>
  <CodeBlockContent code={source} lineNumbers />
</CodeBlock>
```

## Parts

- `CodeBlock`: the bordered block surface, with `variant` (`default` or
  `destructive`) and `size` (`md` or `sm`).
- `CodeBlockHeader`, `CodeBlockTitle`, `CodeBlockActions`: the row above the
  code, its filename, and the buttons at its end.
- `CodeBlockCopyButton`: a copy control that names the text it copies.
- `CodeBlockContent`: the selectable code, numbered with `lineNumbers` and
  `startLine`. Unnumbered content uses `CodeText`, keeping leading spaces and
  expanding tabs to ordinary spaces; numbered rows use the same tab expansion.
- `CodeBlockLine`: one line for app-drawn code, with `variant` (`default`,
  `highlighted`, `added`, `removed`) and the `+`/`-` marker of a diff.
- `CodeBlockFooter`: a row under the code, below a hairline.

## Accessibility

The block is a group, each line's text is selectable, and the copy button is a
named button. Non-ASCII decoration is not the only signal for line state.

## Open questions

- Whether a language should switch the block to `nsh/base`'s read-only Editor.
- Whether `CodeBlockContent` should expose `wrap` and `tabSize` directly.
