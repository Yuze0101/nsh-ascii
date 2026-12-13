# Combobox

Status: stable.

## Usage

```tsx
<Combobox multiple value={tags()} onValueChange={(event) => tags.set(event.value)}>
  <ComboboxChips />
  <ComboboxTrigger />
  <ComboboxContent>
    <ComboboxItem value="core" title="Core" />
    <ComboboxItem value="forms" title="Forms" />
    <ComboboxEmpty label="No matching family" />
  </ComboboxContent>
</Combobox>
```

## Parts

- `Combobox`: the root. It owns the value, the open flag and the rows its
  parts register, and reports `onValueChange` and `onOpenChange`.
- `ComboboxTrigger`: the disclosure at the field's end. It registers its
  mark (`label`, otherwise a chevron) and its spoken name, and draws
  nothing itself: the content draws the field.
- `ComboboxChips`, `ComboboxChip`: the chosen values as chips before the
  input. `ComboboxChips` may be given a `render` function to draw each
  chip; `ComboboxChip` shows one value and a remove button.
- `ComboboxContent`: the field and its filterable list, built on
  `nsh/base`'s combobox. Its `items` are the registered `ComboboxItem`
  parts; it takes the search query, placement and a `renderItem`.
- `ComboboxItem`, `ComboboxGroup`, `ComboboxLabel`: the rows and their
  sections. A row's value, title, disabled state and group are registered
  with the root; a label names its group for its rows.
- `ComboboxEmpty`: the message while nothing matches.
- `ComboboxOption`, `ComboboxGroupLabel`: the default row and header,
  for `renderItem` and `renderGroup`.

## Accessibility

The input is a combobox with an expanded state and the active row as its
active descendant; the trigger and the chips' remove buttons are named
buttons, and the mark is decorative. `[x]`/`[ ]` is never the only signal
for a chosen row.

## Open questions

- Whether a chip should animate in, or appear still.
