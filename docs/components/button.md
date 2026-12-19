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

## Truncation

`truncate` keeps the selected size's padding and height while allowing the
button to shrink inside a constrained parent. The label gets a single-line
ellipsis (`min-w-0 shrink truncate`) instead of forcing the whole button to
expand. NSH's default flex shrink is 0, so the label and button both opt into
shrinking explicitly. When `truncate` is false (default), the button keeps
`shrink-0` and never breaks its label.

```tsx
<View class="w-44">
  <Button label="Connect to production workspace" truncate class="w-full" />
</View>
```

In the TUI the same constraint becomes Cell ellipsis; padding and the button's
keyboard target are unchanged.

## Accessibility

The root is announced as a button. `accessibility_label` overrides visible
text when needed. `loading` blocks presses, keeps the spoken label, and shows
the stepped Braille spinner. ASCII decoration is added visually and is not
required to understand the action.

## Open questions

- Whether every button should use bracket chrome by default.
- Whether hover should invert, shift by one pixel, or both.
- Whether the focus ring should sit outside the border or replace it.
- Whether a truncated label needs a built-in tooltip showing the whole text.

