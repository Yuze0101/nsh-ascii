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

Icon-only buttons use `Button` with the `icon` prop and one of the four
`icon*` sizes; provide `accessibility_label` because the icon is decorative.

## Sizes

- `default`: 36 points high.
- `xs`: 24 points high.
- `sm`: 32 points high.
- `lg`: 40 points high.
- `icon`, `icon-xs`, `icon-sm`, `icon-lg`: 36, 24, 32 and 40 point square
  icon-only controls.

## Accessibility

The root is announced as a button. `accessibility_label` overrides visible
text when needed. `loading` blocks presses, keeps the spoken label, and shows
the stepped Braille spinner. ASCII decoration is added visually and is not
required to understand the action.

## Open questions

- Whether every button should use bracket chrome by default.
- Whether hover should invert, shift by one pixel, or both.
- Whether the focus ring should sit outside the border or replace it.

