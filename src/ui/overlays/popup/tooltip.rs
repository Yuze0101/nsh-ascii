//! Small ASCII tooltips.

use nsh_core::prelude::*;

use crate::cn::cn;

const CONTENT: &str = "relative z-50 w-fit max-w-72 border-2 border-foreground \
    bg-popover px-2 py-1 font-mono text-[11px] font-bold \
    text-popover-foreground";
const STARTING: &str = "opacity-0 scale-95";
const ENDING: &str = "opacity-0 scale-95";

/// Props for [`Tooltip`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TooltipProps {
    /// Controlled visible state.
    pub open: Prop<Option<bool>>,
    /// Visible at first when uncontrolled.
    #[prop(default)]
    pub default_open: Prop<bool>,
    /// Pointer delay in milliseconds.
    #[prop(default = 0.0)]
    pub delay_duration: Prop<f64>,
    /// Side of the trigger.
    #[prop(default = Placement::Top)]
    pub placement: Prop<Placement>,
    /// Alignment along that side.
    #[prop(default)]
    pub align: Prop<Align>,
    /// Gap from the trigger.
    #[prop(default = 0.0)]
    pub offset: Prop<f32>,
    /// Disables the hint.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// The described element.
    pub trigger: Prop<Option<Slot>>,
    /// The hint content.
    pub children: Prop<Children>,
}

/// Events emitted by [`Tooltip`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum TooltipEvent {
    /// The requested visible state.
    #[args(open)]
    OpenChange(bool),
}

/// A tooltip attached to a trigger.
#[component]
pub fn Tooltip(props: TooltipProps, cx: Scope<TooltipEvent>) -> impl IntoElement {
    view()
        .tooltip(
            nsh_base::tooltip()
                .open(props.open)
                .default_open(props.default_open)
                .delay(props.delay_duration)
                .placement(props.placement)
                .align(props.align)
                .offset(move || Points(props.offset.get()))
                .disabled(props.disabled)
                .starting_class(Some(SharedString::from(STARTING)))
                .ending_class(Some(SharedString::from(ENDING)))
                .on_open_change(move |event: &nsh_base::TooltipEvent| {
                    if let nsh_base::TooltipEvent::OpenChange(open, _) = event {
                        cx.emit(TooltipEvent::OpenChange(*open));
                    }
                })
                .child(props.children),
        )
        .child(props.trigger.place(|trigger| trigger))
}

/// Props for [`TooltipContent`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TooltipContentProps {
    /// Plain text hint.
    pub text: Prop<Option<SharedString>>,
    /// Additional content.
    pub children: Prop<Children>,
}

/// The ASCII tooltip bubble.
#[component]
pub fn TooltipContent(props: TooltipContentProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.text;
    view()
        .app_class(Some(cn([CONTENT, "transition"])))
        .child(dynamic(move || label.get().map(|t| text(t).into_element())))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Tooltip>();
    registry.register::<TooltipContent>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = cn([CONTENT, STARTING, ENDING, "transition"]);
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
