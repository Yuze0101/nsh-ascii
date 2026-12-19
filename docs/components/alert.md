# Alert

Status: stable.

## Usage

```rust
ui::alert("Credential required")
    .tone(AlertTone::Warning)
    .child(ui::alert_description().description("Reconnect the provider."))
    .child(
        ui::alert_action()
            .accessibility_label("Credential actions")
            .child(ui::button("Reconnect")),
    );
```

```tsx
<Alert title="Credential required" tone="warning">
  <AlertDescription description="Reconnect the provider." />
  <AlertAction accessibilityLabel="Credential actions">
    <Button label="Reconnect" size="sm" />
  </AlertAction>
</Alert>
```

## Parts

`Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`.
`AlertAction` is the structured action strip inside the alert body: a
top-hairline flex row that wraps controls, with an optional group label.
Existing alerts without `AlertAction` are unchanged.

## States and semantics

`tone` remains `info` (default), `success`, `warning` or `danger`. Warning
uses the hollow/`!!` ink treatment rather than a new hue; danger uses the
destructive token. The state is always carried by the title text and shape,
not color alone.

## TUI dialect

The alert renders the same bordered Cell panel with a leading rule, icon
glyph, title and description. `AlertAction` wraps buttons in the same Cell
row; Enter/Space activation comes from `nsh/base`, so credential prompts work
without pointer input.

## Accessibility

The alert is read as a group containing its title, description and named
action region. `AlertAction`'s label names the decisions; its child buttons
remain named controls. Decorative tone glyphs are hidden from assistive
technology, while the title/description words carry the meaning.

## Open questions

- Should `AlertAction` align left or right when it contains more than two
  actions?
- Should an alert expose an explicit `role=alert` when `tone=danger`?
