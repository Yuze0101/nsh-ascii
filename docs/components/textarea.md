# Textarea and Composer

Status: stable.

## Usage

```rust
let composer = component_ref::<Composer>();

ui::textarea()
    .default_value("Ship the change.")
    .submit_behavior(SubmitBehavior::Submit)
    .auto_correct(false)
    .on_change(|value| note.set(value.clone()))
    .on_submit(|value| send(value.clone()));

ui::composer()
    .component_ref(&composer)
    .value(draft.get())
    .running(running.get())
    .cancelling(cancelling.get())
    .field_test_id("prompt")
    .hint("Enter sends / Shift+Enter adds a line")
    .trailing(ui::button("Retry").outline())
    .footer(text("CMD+N NEW · ENTER SEND"))
    .on_change(|value| draft.set(value.clone()))
    .on_submit(|value| send(value.clone()))
    .on_stop(|| cancel());

// Move focus back to the prompt from a command or shortcut:
if let Some(api) = composer.api::<ComposerApi>() {
    api.focus();
}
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
  ref={(node) => {
    composerRef = node;
  }}
  value={draft()}
  running={running()}
  cancelling={cancelling()}
  fieldTestID="prompt"
  hint="Enter sends / Shift+Enter adds a line"
  trailing={
    <Button label="Retry" variant="outline" size="sm" onPress={retry} />
  }
  footer={
    <Text class="font-mono text-[11px] text-muted-foreground">
      CMD+N NEW · ENTER SEND
    </Text>
  }
  onChange={(event) => draft.set(event.value)}
  onSubmit={(event) => send(event.value)}
  onStop={cancel}
/>

<Button label="Focus prompt" onPress={() => composerRef?.focus()} />
```

## Parts

- `Textarea`: the native multiline field with glyph edges. `InputGroupTextarea`
  forwards the same props and events inside an `InputGroup`. `Textarea` also
  exposes a ref with `focus()`.
- `Composer`: a thin composition of an ASCII prompt (`>`), a native multiline
  field configured for submission, a toolbar with Send/Stop, and a hint or
  error row. It does not reimplement editing, IME, selection or paste. Its
  optional `trailing` slot adds app-owned controls to the action row before
  Send/Stop, its `footer` slot adds a full-width row below the toolbar, and
  its ref exposes `focus()` to return keyboard focus to the prompt field.
  `fieldTestID` forwards a stable test identity to the inner native multiline
  field so a test can target it by `id:<fieldTestID>` instead of its
  accessibility label.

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
- `hint`, `error`; `running=false`, `cancelling=false`, `disabled=false`,
  `invalid=false`.
- `accessibilityLabel` for the field.
- `fieldTestID`: optional test identity forwarded to the inner native
  multiline field (`id:<fieldTestID>` in tests; `field_test_id` in Rust). It
  does not change the Composer's own `testID`, which names the outer group.
- `trailing`: optional named slot for extra action controls (for example
  Retry or Cancel). It renders in the actions row before the built-in
  Send/Stop button; the app owns the controls' labels, disabled state and
  events.
- `footer`: optional named slot rendered as a separate full-width row below
  the toolbar (for example shortcut hints). It is omitted entirely when not
  provided.

`Composer` and `Textarea` refs expose `focus()`. In Rust this is
`ComposerApi::focus` / `TextareaApi::focus`; in TSX it is
`composerRef?.focus()` / `textareaRef?.focus()`. A disabled composer or
disabled textarea stays unfocused.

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
- Cancelling (`running` with `cancelling`): the field remains editable (unless
  `disabled` is set), the Stop action is disabled and does not emit `Stop`,
  and the status row shows `Cancelling. Stop is unavailable.` as a polite live
  region. Pressing Return does not emit `Submit` while running or cancelling.
  Clearing `cancelling` or setting `running=false` restores the normal action
  state.
- Error: destructive frame, `invalid` accessibility state and a plain-language
  error line.
- Return with `submitBehavior="newline"` inserts a newline. With `"submit"` it
  emits `Submit` and keeps focus; Shift+Return inserts a newline. The TUI uses
  the same keys through `nsh/base`'s terminal input.

## Accessibility

`Textarea` maps every text-input prop to `nsh/base`, including autofill,
autocorrection, submit behavior, paste, selection, keyboard events and focus.
The Composer is a named group; the field keeps its own label, Send/Stop are
named buttons, and running or invalid state is not color-only. Controls
passed into `trailing` or `footer` keep their own roles and names, so the app
must label them as it would standalone actions. Focusing through the ref
moves the native keyboard focus to the multiline field without changing the
group's state. `fieldTestID` adds a test identifier to the inner native field
without replacing its spoken label or the outer group's identity. The group is
busy while `running` or `cancelling`; the cancelling status is a polite live
region and Stop exposes its disabled state. The inner `InputGroupTextarea`
keeps the same roles and labels as a standalone field.

## TUI dialect

The terminal renders the native multiline input and its caret; selection,
paste, undo/redo, IME and shift-newline behavior stay on `nsh/base`. Mobile
keyboard hints (`keyboardType`, `returnKeyType`, `autoFill`) are inert in a
terminal, while `submitBehavior`, `autoCorrect` and every event keep their
meaning. The prompt, toolbar, hint row and optional `footer` use Cells and
box-free ASCII chrome. `trailing` controls keep their native keyboard order
before Send/Stop; the `focus()` ref and the Return/Shift+Return key behavior
are identical to desktop. `cancelling` disables the terminal Stop action and
shows the same status line; `fieldTestID` names the native terminal input for
tests.

## Open questions

- Should Stop be destructive by default, or stay neutral because cancellation
  is not an error?
- Should Composer grow vertically to a configured maximum before scrolling?
- Should `autoCorrect=false` be the Composer default in every localization?
