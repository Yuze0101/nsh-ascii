# Trace

Status: stable.

## Usage

```tsx
<Trace>
  <TraceLine status="running">
    <TraceIcon>[ ]</TraceIcon>
    <TraceTitle text="Compiling the crate" />
    <TraceDescription text="2.4s" />
  </TraceLine>
</Trace>
```

## Parts

- `Trace`: the column of lines.
- `TraceLine`: one step, with `status` (`done`, `running`, `pending`, `error`)
  and an optional `onPress` that makes it a pressable row.
- `TraceIcon`, `TraceTitle`, `TraceDescription`: the icon slot, the title that
  hard-blinks while running, and the quieter note after it.
- `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceCollapsibleContent`: a
  line that opens onto what it did.

## Accessibility

A running line is busy; a failed line takes the destructive role. The trigger
exposes its expanded state and the chevron is decorative. The status is never
carried by color alone.

## Open questions

- Whether the collapsible panel should animate height by default.
