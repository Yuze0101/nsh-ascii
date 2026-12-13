# Command

Status: stable.

## Usage

```tsx
<Command
  items={[{ id: "run", label: "Run build", group: "Build", shortcut: "mod+r" }]}
  placeholder="Search commands..."
  renderItem={(entry) => <CommandRow entry={entry} />}
  renderGroup={(group) => <CommandHeading group={group} />}
  empty={<CommandEmpty label="No command matches." />}
  onSelect={(event) => run(event.id)}
/>
```

## Parts

- `Command`: the palette. `nsh/base` owns the filtering, the highlight and
  the keys; the ASCII look is applied here.
- `CommandRow`: a row as `renderItem` draws it: a `lead`, the label, a
  `detail` under it, a `note`, the shortcut's keys and a check.
- `CommandHeading`: a section header as `renderGroup` draws it.
- `CommandEmpty`: what the palette shows while nothing matches.
- `CommandShortcut`: a key cap naming a shortcut, and `CommandSeparator`: a
  rule between sections.

## Accessibility

The list and the search field are named; a row is highlighted by the keys
with its content following `group-focus:`, and a checked item says so to
screen readers rather than by a mark alone.

## Open questions

- Whether a shortcut should render as `Kbd` or as plain text.
