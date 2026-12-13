//! Anchored popover surfaces.

use nsh_core::element::ElementTarget;
use nsh_core::prelude::*;

use crate::cn::cn;

const POPUP: &str = "z-50 w-72 border-2 border-foreground bg-popover \
    font-mono text-popover-foreground transition";
const CONTENT: &str = "flex flex-col gap-3 p-4";
const HEADER: &str = "flex flex-col gap-1";
const TITLE: &str = "font-mono text-xs font-bold uppercase tracking-widest";
const DESCRIPTION: &str = "text-xs leading-relaxed text-muted-foreground";
const FOOTER: &str = "flex flex-row items-center justify-end gap-2 border-t-2 border-border pt-3";
const STARTING: &str = "opacity-0 scale-95";
const ENDING: &str = "opacity-0 scale-95";

/// Props for [`Popover`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct PopoverProps {
    /// Controlled open state.
    pub open: Prop<Option<bool>>,
    /// Open at first when uncontrolled.
    #[prop(default)]
    pub default_open: Prop<bool>,
    /// The side of the trigger.
    #[prop(default)]
    pub placement: Prop<Placement>,
    /// Alignment along that side.
    #[prop(default)]
    pub align: Prop<Align>,
    /// Gap from the trigger.
    #[prop(default = 4.0)]
    pub offset: Prop<f32>,
    /// Distance kept from the safe area's edges.
    #[prop(default)]
    pub margin: Prop<f32>,
    /// An element rendered elsewhere to anchor the popup against.
    pub anchor: Prop<Option<ElementTarget>>,
    /// Extra classes for the popup surface.
    pub content_class: Prop<Option<SharedString>>,
    /// Escape closes it.
    #[prop(default = true)]
    pub close_on_escape: Prop<bool>,
    /// A press outside closes it.
    #[prop(default = true)]
    pub close_on_press_outside: Prop<bool>,
    /// The element that toggles the popover.
    pub trigger: Prop<Option<Slot>>,
    /// Popup content.
    #[prop(lazy)]
    pub children: Prop<Children>,
}

/// Events emitted by [`Popover`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum PopoverEvent {
    /// The requested open state.
    #[args(open)]
    OpenChange(bool),
    /// The popup is shown and its content rendered.
    Open,
    /// The popup left after its exit transition.
    Close,
    /// The user tried to dismiss it.
    Cancel,
    /// The popup was placed.
    #[args(placement, bounds, available)]
    Position(Placement, Bounds<Points>, Size<Points>),
}

/// An ASCII-surfaced popover.
#[component]
pub fn Popover(props: PopoverProps, cx: Scope<PopoverEvent>) -> impl IntoElement {
    let extra = props.content_class;
    let anchor = element_ref();
    let own = signal(props.default_open.get_untracked());
    let open = move || props.open.get().unwrap_or_else(|| own.get());
    let set = move |next: bool, emit: bool| {
        if untracked(open) == next {
            return;
        }
        if props.open.get_untracked().is_none() {
            own.set(next);
        }
        if emit {
            cx.emit(PopoverEvent::OpenChange(next));
        }
    };
    view()
        .child(props.trigger.place({
            move |slot| {
                let set = set;
                let open = open;
                slot.element_ref(&anchor)
                    .accessibility_state(move || AccessibilityState {
                        expanded: Some(open()),
                        has_popup: true,
                        ..AccessibilityState::default()
                    })
                    .on_press(move || set(!untracked(open), true))
            }
        }))
        .child(
            nsh_base::popover()
                .open(move || Some(open()))
                .default_open(props.default_open)
                .placement(props.placement)
                .align(props.align)
                .offset(move || Points(props.offset.get()))
                .margin(move || Points(props.margin.get()))
                .anchor(move || {
                    props
                        .anchor
                        .get()
                        .or_else(|| Option::<ElementTarget>::from(anchor))
                })
                .close_on_escape(props.close_on_escape)
                .close_on_press_outside(props.close_on_press_outside)
                .popup_class(move || Some(cn([POPUP, extra.get().as_deref().unwrap_or("")])))
                .popup_starting_class(Some(SharedString::from(STARTING)))
                .popup_ending_class(Some(SharedString::from(ENDING)))
                .on_open_change(move |event: &nsh_base::PopoverEvent| {
                    if let nsh_base::PopoverEvent::OpenChange(open, _) = event {
                        set(*open, true);
                    }
                })
                .on_open(move || cx.emit(PopoverEvent::Open))
                .on_close(move || cx.emit(PopoverEvent::Close))
                .on_cancel(move || cx.emit(PopoverEvent::Cancel))
                .on_position(move |event: &nsh_base::PopoverEvent| {
                    if let nsh_base::PopoverEvent::Position(placement, bounds, available) = event {
                        cx.emit(PopoverEvent::Position(*placement, *bounds, *available));
                    }
                })
                .child(props.children),
        )
}

/// Props for content-only popover parts.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct PopoverPartProps {
    /// Nested content.
    pub children: Prop<Children>,
}

/// Props for labeled popover parts.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct PopoverTitleProps {
    /// The text to show.
    pub text: Prop<Option<SharedString>>,
    /// Additional content.
    pub children: Prop<Children>,
}

/// Props for [`PopoverContent`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct PopoverContentProps {
    /// Classes added to the content body.
    pub content_class: Prop<Option<SharedString>>,
    /// The content.
    pub children: Prop<Children>,
}

/// The padded content of a popover.
#[component]
pub fn PopoverContent(props: PopoverContentProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let extra = props.content_class;
    view()
        .app_class(move || Some(cn([CONTENT, extra.get().as_deref().unwrap_or("")])))
        .child(props.children)
}

/// A popover heading block.
#[component]
pub fn PopoverHeader(props: PopoverPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(HEADER)))
        .child(props.children)
}

/// A popover title.
#[component]
pub fn PopoverTitle(props: PopoverTitleProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let title = props.text;
    view()
        .app_class(Some(SharedString::from(TITLE)))
        .child(dynamic(move || title.get().map(|t| text(t).into_element())))
        .child(props.children)
}

/// A muted popover description.
#[component]
pub fn PopoverDescription(props: PopoverTitleProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let description = props.text;
    view()
        .app_class(Some(SharedString::from(DESCRIPTION)))
        .child(dynamic(move || {
            description.get().map(|t| text(t).into_element())
        }))
        .child(props.children)
}

/// A popover footer row.
#[component]
pub fn PopoverFooter(props: PopoverPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(FOOTER)))
        .child(props.children)
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Popover>();
    registry.register::<PopoverContent>();
    registry.register::<PopoverHeader>();
    registry.register::<PopoverTitle>();
    registry.register::<PopoverDescription>();
    registry.register::<PopoverFooter>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = cn([
            POPUP,
            CONTENT,
            HEADER,
            TITLE,
            DESCRIPTION,
            FOOTER,
            STARTING,
            ENDING,
        ]);
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
