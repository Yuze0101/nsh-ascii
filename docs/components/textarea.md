# Textarea and Composer

Status: stable.

## Usage

```rust
ui::textarea()
    .default_value("Ship the change.")
    .submit_behavior(SubmitBehavior::Submit)
    .auto_correct(false)
    .on_change(|value| note.set(value.clone()))
    .on_submit(|value| send(value.clone()));

ui::composer()
    .value(draft.get())
    .running(running.get())
    .hint("Enter sends / Shift+Enter adds a line")
    .on_change(|value| draft.set(value.clone()))
    .on_submit(|value| send(value.clone()))
    .on_stop(|| cancel());
```

```tsx
<Textarea
  value={notes()}
  submitBehavior="submit"
  autoCorrect={false}
  onChange={(event) => notes.set(event.value)}
  onSubmit={(event) => submit(event.value)}
/>

<Composer
  value={draft()}
  running={running()}
  hint="Enter sends / Shift+Enter adds a line"
  onChange={(event) => draft.set(event.value)}
  onSubmit={(event) => send(event.value)}
  onStop={cancel}
/>
```

## Parts

- `Textarea`: the native multiline field with glyph edges. `InputGroupTextarea`
  forwards the same props and events inside an `InputGroup`.
- `Composer`: a thin composition of an ASCII prompt (`>`), a native multiline
  field configured for submission, a toolbar with Send/Stop, and a hint or
  error row. It does not reimplement editing, IME, selection or paste.

## Props and defaults

`Textarea` and `InputGroupTextarea` share:

- `value`, `defaultValue`, `placeholder`: optional text or controlled value.
- `disabled=false`, `readonly=false`, `invalid=false`.
- `maxLength`: optional character limit.
- `autoFill="default"`, `autoCapitalize="sentences"`, `autoCorrect=true`,
  `keyboardType="default"`, `returnKeyType="default"`.
- `submitBehavior="newline"` (native multiline default) or `"submit"`;
  `pasteBehavior="insert"`.
- `autoFocus=false`, `selectTextOnFocus=false`, `caret=true`.
- `accessibilityLabel`, `accessibilityHint`.

`Composer`:

- `value`, `defaultValue`, `placeholder`.
- `prompt=">"`, `submitLabel="Send"`, `stopLabel="Stop"`.
- `hint`, `error`; `running=false`, `disabled=false`, `invalid=false`.
- `accessibilityLabel` for the field.

## Events

`Textarea` emits `Change`, `Submit`, `SelectionChange { start, end }`, `Paste`,
`KeyPress`, `Focus` and `Blur`. `Composer` emits `Change`, `Submit` and `Stop`.

## States and keys

- Empty: placeholder shown; the Composer's Send action is disabled and Return
  does not emit `Submit` for whitespace-only text.
- Focused: visible `focus-within` frame; the native caret and selection remain
  available.
- Disabled: editing and actions are blocked; the value stays legible.
- Running: Composer shows Stop instead of Send and marks the group busy; the
  field remains editable so the next prompt can be written.
- Error: destructive frame, `invalid` accessibility state and a plain-language
  error line.
- Return with `submitBehavior="newline"` inserts a newline. With `"submit"` it
  emits `Submit` and keeps focus; Shift+Return inserts a newline. The TUI uses
  the same keys through `nsh/base`'s terminal input.

## Accessibility

`Textarea` maps every text-input prop to `nsh/base`, including autofill,
autocorrection, submit behavior, paste, selection, keyboard events and focus.
The Composer is a named group; the field keeps its own label, Send/Stop are
named buttons, and running or invalid state is not color-only. The inner
`InputGroupTextarea` keeps the same roles and labels as a standalone field.

## TUI dialect

The terminal renders the native multiline input and its caret; selection,
paste, undo/redo, IME and shift-newline behavior stay on `nsh/base`. Mobile
keyboard hints (`keyboardType`, `returnKeyType`, `autoFill`) are inert in a
terminal, while `submitBehavior`, `autoCorrect` and every event keep their
meaning. The prompt, toolbar and hint row use Cells and box-free ASCII chrome.

## Open questions

- Should Stop be destructive by default, or stay neutral because cancellation
  is not an error?
- Should Composer grow vertically to a configured maximum before scrolling?
- Should `autoCorrect=false` be the Composer default in every localization?
