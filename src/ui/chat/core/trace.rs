//! A trace: the steps an agent took, one line each, and lines that open onto what they did.

use nsh_core::prelude::*;

use crate::ui::foundation::motion::{BLINK_INTERVAL, Blink, TickRun, motion_active};
use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};
use crate::ui::overlays::modal::OpenContext;

const ROOT: &str = "flex w-full min-w-0 flex-col items-stretch";
const LINE: &str = "flex min-h-10 max-w-full min-w-0 flex-row items-center gap-2 \
    self-start text-xs text-muted-foreground";
const LINE_PENDING: &str = "opacity-60";
const LINE_RUNNING: &str = "text-foreground";
const LINE_ERROR: &str = "text-destructive";
const ICON: &str = "flex size-4 shrink-0 items-center justify-center";
const TITLE: &str = "min-w-0 shrink font-mono text-xs";
const DESCRIPTION: &str = "shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground";
const TRIGGER: &str = "flex max-w-full min-w-0 flex-row items-center gap-2 self-start \
    rounded-none cursor-pointer hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
const CONTENT: &str = "flex flex-col items-stretch gap-1 pt-1 pl-6 text-xs text-muted-foreground";

/// The state of a trace line.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum TraceStatus {
    /// A step that is done.
    #[default]
    Done,
    /// Spins its icon and pulses its title.
    Running,
    /// Dimmed, queued.
    Pending,
    /// Takes the destructive role.
    Error,
}

impl TraceStatus {
    fn line(self) -> &'static str {
        match self {
            TraceStatus::Done | TraceStatus::Running => "",
            TraceStatus::Pending => LINE_PENDING,
            TraceStatus::Error => LINE_ERROR,
        }
    }
}

/// Props for [`Trace`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TraceProps {
    /// The lines.
    pub children: Prop<Children>,
}

/// Events emitted by [`TraceLine`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum TraceLineEvent {
    /// The line was pressed.
    Press,
}

/// Props for [`TraceLine`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TraceLineProps {
    /// The line's state.
    #[prop(default)]
    pub status: Prop<TraceStatus>,
    /// A line that is not a [`TraceCollapsibleTrigger`] becomes a pressable: the app answers its
    /// press in `on_press`.
    #[prop(default)]
    pub pressable: Prop<bool>,
    /// A spoken name when the content is not enough.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// The line's content.
    pub children: Prop<Children>,
}

/// Props for content-only parts.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TracePartProps {
    /// The part's content.
    pub children: Prop<Children>,
}

/// Props for [`TraceTitle`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TraceTitleProps {
    /// The title.
    pub title: Prop<Option<SharedString>>,
    /// Additional content.
    pub children: Prop<Children>,
}

/// Props for [`TraceCollapsible`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TraceCollapsibleProps {
    /// Controlled open state.
    pub open: Prop<Option<bool>>,
    /// Open initially.
    #[prop(default)]
    pub default_open: Prop<bool>,
    /// The trigger and the content.
    pub children: Prop<Children>,
}

/// Events emitted by [`TraceCollapsible`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum TraceCollapsibleEvent {
    /// The requested open state.
    #[args(open)]
    OpenChange(bool),
}

/// Props for [`TraceCollapsibleTrigger`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TraceCollapsibleTriggerProps {
    /// The line that opens the content.
    pub children: Prop<Children>,
    /// Blocks presses.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// A spoken name.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// Props for [`TraceCollapsibleContent`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TraceCollapsibleContentProps {
    /// Content shown while open; a string is drawn as muted text.
    pub children: Prop<Children>,
}

/// A column of trace lines.
#[component]
pub fn Trace(props: TraceProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(ROOT)))
        .child(props.children)
}

/// One step of a trace.
#[component]
pub fn TraceLine(props: TraceLineProps, cx: Scope<TraceLineEvent>) -> impl IntoElement {
    let pressable = props.pressable;
    let status = props.status;
    provide_context(TraceLineContext { status });
    let role = pressable
        .get_untracked()
        .then_some(AccessibilityRole::Button);
    let lit = signal(true);
    effect(move || {
        if status.get() != TraceStatus::Running || !motion_active(true) {
            untracked(|| lit.set(true));
            return;
        }
        untracked(|| lit.set(true));
        let task = set_interval(BLINK_INTERVAL, move || {
            untracked(|| lit.update(|value| *value = !*value));
        });
        cleanup(move || task.cancel());
    });
    view()
        .role(move || role.unwrap_or(AccessibilityRole::Group))
        .optional_label(props.accessibility_label)
        .app_class(move || {
            let status = status.get();
            let running = status == TraceStatus::Running && motion_active(true) && lit.get();
            let classes = if running { LINE_RUNNING } else { status.line() };
            Some(crate::cn::cn([LINE, classes]))
        })
        .on_press(move |_: &()| cx.emit(TraceLineEvent::Press))
        .child(props.children)
}

/// The icon slot of a line.
#[component]
pub fn TraceIcon(props: TracePartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    // Its child is a `Text`'s content, never a view's.
    view()
        .app_class(Some(SharedString::from(ICON)))
        .child(text("").child(props.children))
}

/// The running status of the line a part belongs to.
#[derive(Clone, Copy)]
struct TraceLineContext {
    status: Prop<TraceStatus>,
}

/// Characters a running title streams per lattice tick.
const STREAM_CHARS: u32 = 3;

/// What a line says it is doing or did.
#[component]
pub fn TraceTitle(props: TraceTitleProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let title = props.title;
    let status = use_context::<TraceLineContext>().map(|context| context.status);
    let initial_running =
        status.is_some_and(|status| status.get_untracked() == TraceStatus::Running);
    let typed = signal(if initial_running { 0 } else { u32::MAX });
    let run = TickRun::new();
    let blink = Blink::new();
    let last = stored(status.map_or(TraceStatus::Done, |status| status.get_untracked()));
    let first = stored(true);
    if let Some(status) = status {
        effect(move || {
            let now = status.get();
            let was = last.replace(now);
            let running = now == TraceStatus::Running;
            blink.arm(running, true);
            if running && (first.replace(false) || was != TraceStatus::Running) {
                let full = title
                    .get_untracked()
                    .map_or(0, |value| value.chars().count() as u32);
                let ticks = full.div_ceil(STREAM_CHARS);
                let active = motion_active(true);
                run.play(active, ticks, move |elapsed| {
                    typed.set((elapsed * STREAM_CHARS).min(full));
                });
            } else if !running {
                first.replace(false);
                run.stop();
                untracked(|| typed.set(u32::MAX));
            }
        });
    }
    view()
        .app_class(Some(SharedString::from(TITLE)))
        .child(dynamic(move || {
            let value = title.get()?;
            let Some(status) = status else {
                return Some(text(value).into_element());
            };
            if status.get() != TraceStatus::Running {
                return Some(text(value).into_element());
            }
            let full = value.chars().count() as u32;
            let shown = typed.get().min(full) as usize;
            let prefix: String = value.chars().take(shown).collect();
            let mut line = text(prefix);
            if motion_active(true) && blink.lit() {
                line = line.child(text("█").app_class(Some(SharedString::from("text-primary"))));
            }
            Some(line.into_element())
        }))
        .child(props.children)
}

/// A quieter note after the title: a duration, a count.
#[component]
pub fn TraceDescription(props: TracePartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    // Its child is a `Text`'s content, never a view's.
    view()
        .app_class(Some(SharedString::from(DESCRIPTION)))
        .child(text("").child(props.children))
}

/// A line and the content it opens onto.
#[component]
pub fn TraceCollapsible(
    props: TraceCollapsibleProps,
    cx: Scope<TraceCollapsibleEvent>,
) -> impl IntoElement {
    let state = OpenContext::new(props.open, props.default_open, move |open| {
        cx.emit(TraceCollapsibleEvent::OpenChange(open))
    })
    .provide();
    view().flex_col().child(props.children).into_element()
}

/// Props for [`TraceTriggerRow`] used inside [`TraceCollapsible`].
pub type TraceTriggerRowProps = TraceCollapsibleTriggerProps;

/// The pressable row that opens a collapsible line.
#[component]
pub fn TraceCollapsibleTrigger(
    props: TraceCollapsibleTriggerProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    let state = OpenContext::of("TraceCollapsibleTrigger");
    let read = {
        let state = state.clone();
        move || state.get()
    };
    let toggle = {
        let state = state.clone();
        move || state.set(!state.get())
    };
    let chevron_state = state.clone();
    view()
        .role(AccessibilityRole::Button)
        .disabled(props.disabled)
        .optional_label(props.accessibility_label)
        .accessibility_state(move || AccessibilityState {
            expanded: Some(read()),
            ..AccessibilityState::default()
        })
        .app_class(Some(SharedString::from(TRIGGER)))
        .on_press(move |_: &()| toggle())
        .child(props.children)
        .child(dynamic(move || {
            if chevron_state.get() {
                pixel_icon_inline("chevron-down", PixelIconSize::Xs, PixelIconTone::Primary)
            } else {
                pixel_icon_inline("chevron-right", PixelIconSize::Xs, PixelIconTone::Muted)
            }
        }))
}

/// The panel under the line; a string child is muted text.
#[component]
pub fn TraceCollapsibleContent(
    props: TraceCollapsibleContentProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    let state = OpenContext::of("TraceCollapsibleContent");
    when(
        move || state.get(),
        move || {
            view()
                .app_class(Some(SharedString::from(CONTENT)))
                .child(props.children)
        },
    )
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Trace>();
    registry.register::<TraceLine>();
    registry.register::<TraceIcon>();
    registry.register::<TraceTitle>();
    registry.register::<TraceDescription>();
    registry.register::<TraceCollapsible>();
    registry.register::<TraceCollapsibleTrigger>();
    registry.register::<TraceCollapsibleContent>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = crate::cn::cn([
            super::ROOT,
            super::LINE,
            super::LINE_PENDING,
            super::LINE_RUNNING,
            super::LINE_ERROR,
            super::ICON,
            super::TITLE,
            super::DESCRIPTION,
            super::TRIGGER,
            super::CONTENT,
            "text-primary",
        ]);
        let unknown = crate::cn::unknown_classes(all.as_ref());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
