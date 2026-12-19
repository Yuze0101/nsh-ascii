# MessageScroller

Status: stable.

## Usage

```rust
let transcript = ui::message_scroller()
    .accessibility_label("Build chat")
    .threshold(32.0)
    .follow(following.get())
    .on_follow_change(|follow| following.set(*follow))
    .scroll_to_bottom_label("Jump to latest");
```

```tsx
<MessageScroller
  accessibilityLabel="Build chat"
  follow={following()}
  threshold={32}
  initialScrollAtEnd
  scrollToBottomLabel="Jump to latest"
  renderJump={(label) => <Text class="font-mono text-xs">{label}</Text>}
  onFollowChange={(event) => following.set(event.follow)}
>
  <MessageScrollerContent>{messages()}</MessageScrollerContent>
</MessageScroller>
```

The flat composition remains available: `MessageScrollerProvider`,
`MessageScrollerViewport`, `MessageScrollerContent`, `MessageScrollerItem` and
`MessageScrollerButton`. A local app can consume the package with
`nsh add --path <checkout>` (or the published `nsh add nsh-glyph`).

## Parts and ref

- `MessageScroller`: convenience root that owns follow state, renders a native
  scroll viewport and the built-in jump control.
- `MessageScrollerProvider`: shared controller for custom compositions.
- `MessageScrollerViewport`: native `Scroll`; reports scroll offsets and
  content/viewport heights. It works standalone (with local state) or inside a
  provider.
- `MessageScrollerContent`, `MessageScrollerItem`: layout wrappers.
- `MessageScrollerButton`: an app-styled control that scrolls to the end and
  resumes following.
- `MessageScrollerRef` / `MessageScrollerApi`: `scrollToEnd(animated?)` and
  `following()`. Both the root and provider expose the ref.

## Props and defaults

- `accessibilityLabel`: spoken name of the scroll viewport.
- `showScrollToBottom=true`: show the built-in jump control when paused.
- `follow`: controlled following state; omitted, the component owns it.
- `threshold=32` points: distance from the end that counts as "at the end".
- `initialScrollAtEnd=true`: anchor the first layout at the newest content.
- `scrollToBottomLabel="Jump to latest"`: visible and spoken default label.
- `renderJump`: optional renderer for the content inside the named jump button.
- `children`: transcript rows.

`onFollowChange({ follow })` fires when following pauses or resumes.

## States and behaviour

- **Following (default)**: content growth and viewport resizing scroll to the
  end on the next layout. No timer is involved.
- **Paused**: the user scrolled farther than `threshold` from the end; content
  growth no longer moves the viewport and the jump control appears when the
  content overflows.
- **Resumed**: returning within `threshold` of the bottom, pressing the jump
  control, or calling `scrollToEnd` resumes following and emits the state
  change. A controlled `follow` stays authoritative even if the event differs.
- **Initial position**: when `initialScrollAtEnd=false`, the top is kept and
  the jump action is offered only when the content overflows.
- **Reduced motion**: `scrollToEnd(false)` is immediate. Jump animation, when
  requested, is native scrolling, not information-bearing motion.

## Accessibility

The viewport has a label and native keyboard/touch scrolling. Content is read
in document order. The jump control is a real named button, with the accent
arrow hidden; its custom renderer is still activated by the wrapper. Paused
state is also shown by the control, never by color alone.

## TUI dialect

The same component and props render a terminal `Scroll` view using Cells.
Wheel/Page/arrow scrolling and Enter/Space activation of the jump button come
from `nsh/base`; no pixel-only indicator is used. `threshold` is measured in
layout points, so the TUI maps it to its Cell height through the platform's
layout engine. The jump control uses ASCII text and remains visible at the
bottom of the transcript.

## Open questions

- Should a small upward scroll within `threshold` always pause, or keep
  following as it does today?
- Should the default jump control reserve space to avoid layout movement?
- Should an auto-follow jump during streaming be immediate or optionally
  smooth on desktop?
