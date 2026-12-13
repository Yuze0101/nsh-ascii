# Button

Status: stable.

## Usage

```rust
ui::button("Run").on_press(run);
ui::button("Stop").outline().destructive();
ui::button("Open log").ascii();
```

```tsx
<Button label="Run" onPress={run} />
<Button label="Stop" variant="outline" size="lg" />
<Button label="Open log" variant="ascii" />
```

## Variants

- `default`: reverse-video fill for the primary action.
- `outline`: bordered action on the page surface.
- `ghost`: borderless until interaction.
- `destructive`: destructive action.
- `ascii`: text-only `> LABEL_` treatment for low-emphasis command actions.

`IconButton` and `RoundButton` are the glyph-only forms: `IconButton` has
`outline`, `ghost`, `secondary` and `destructive` variants in four sizes; `RoundButton`
has `default` and `secondary`. Both require an accessible name.

## Sizes

- `sm`: 32 points high.
- `md`: 40 points high.
- `lg`: 48 points high.

## Accessibility

The root is announced as a button. `accessibility_label` overrides visible
text when needed. ASCII decoration is added visually and is not required to
understand the action.

## Open questions

- Whether every button should use bracket chrome by default.
- Whether hover should invert, shift by one pixel, or both.
- Whether the focus ring should sit outside the border or replace it.

