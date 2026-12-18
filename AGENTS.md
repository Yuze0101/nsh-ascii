# Working on nsh-glyph

A dot-pixel and ASCII-art component library for NSH 0.10.x.

## Read first

- `README.md`: purpose and repository layout.
- `DESIGN.md`: the visual and interaction contract.
- `docs/ROADMAP.md`: current phase and open decisions.

## Conventions

- Rust is the single source of truth. TSX consumption goes through the
  `#[native_module("nsh-glyph")]` registry.
- Keep component behavior on `nsh/base` where a counterpart exists.
- Use semantic theme tokens or named design tokens. Do not scatter color
  literals through components.
- First-party glyphs combine Unicode (box drawing, block/shade elements,
  geometric symbols), Braille/LED matrix-dot graphics and ASCII prompts.
  Decorative glyphs must not be the only label.
- Code, comments, documentation, commit titles and pull requests are in
  English.
- Add a unit test proving every Tailwind class used by a component is known to
  NSH.

## Checks

```sh
cargo test
cargo fmt --check
cargo clippy --all-targets
nsh check examples/gallery
nsh check examples/blocks
nsh test examples/gallery
nsh test examples/blocks
nsh test examples/gallery --target tui --filter "terminal"
examples/gallery/tools/serve-web.sh
```

CI runs the Rust, gallery and blocks checks in `.github/workflows/ci.yml`.
Manual workflow runs also run the TUI checks; `main` builds and deploys Pages.

