//! A native scroll transcript with a terminal-style jump-to-bottom control.

use nsh_core::prelude::*;

use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};

const ROOT: &str = "relative flex flex-1 flex-col";
const JUMP: &str = "mt-2 self-end border border-border bg-card px-2 py-1 \
    font-mono text-[11px] font-bold uppercase tracking-widest text-foreground \
    hover:border-foreground hover:bg-secondary hover:text-foreground";

/// Props for [`MessageScroller`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MessageScrollerProps {
    /// Spoken label for the transcript.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Shows the jump-to-bottom action when the transcript is not at the end.
    #[prop(default = true)]
    pub show_scroll_to_bottom: Prop<bool>,
    /// Message rows.
    pub children: Prop<Children>,
}

/// A scrollable transcript that keeps native scroll and adds a bottom jump.
#[component]
pub fn MessageScroller(props: MessageScrollerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let at_end = signal(true);
    let scroller = element_ref();
    let jump_ref = scroller;
    view()
        .app_class(Some(SharedString::from(ROOT)))
        .child(
            scroll()
                .element_ref(&scroller)
                .flex_1()
                .on_scroll(move |event: &ScrollEvent| {
                    let bottom = event.offset.y.0 + event.size.height.0;
                    at_end.set(bottom >= event.content_size.height.0 - 24.0);
                })
                .child(
                    view()
                        .gap_3()
                        .p_3()
                        .app_class(move || Some(SharedString::from("w-full")))
                        .child(props.children),
                )
                .label(move || props.accessibility_label.get().unwrap_or_default()),
        )
        .child(dynamic(move || {
            (props.show_scroll_to_bottom.get() && !at_end.get()).then(|| {
                view()
                    .role(AccessibilityRole::Button)
                    .app_class(Some(SharedString::from(JUMP)))
                    .label("Jump to latest message")
                    .flex_row()
                    .items_center()
                    .gap_1()
                    .on_press(move || jump_ref.scroll_to_end(true))
                    .child(pixel_icon_inline(
                        "arrow-down",
                        PixelIconSize::Xs,
                        PixelIconTone::Inherit,
                    ))
                    .child(text("JUMP TO LATEST"))
                    .into_element()
            })
        }))
}

/// A grouping wrapper for a message scroller.
#[component]
pub fn MessageScrollerProvider(
    props: MessageScrollerProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(
            "flex h-full min-h-0 w-full flex-col",
        )))
        .child(props.children)
}

/// The native scrolling viewport of a transcript.
#[component]
pub fn MessageScrollerViewport(
    props: MessageScrollerProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    scroll()
        .flex_1()
        .label(move || props.accessibility_label.get().unwrap_or_default())
        .child(view().gap_3().p_3().child(props.children))
}

/// The content track inside a transcript viewport.
#[component]
pub fn MessageScrollerContent(
    props: MessageScrollerProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from("flex w-full flex-col gap-3")))
        .child(props.children)
}

/// One item in a custom transcript composition.
#[component]
pub fn MessageScrollerItem(props: MessageScrollerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view().child(props.children)
}

/// A control that scrolls the transcript toward one end.
#[component]
pub fn MessageScrollerButton(props: MessageScrollerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .role(AccessibilityRole::Button)
        .app_class(Some(SharedString::from(JUMP)))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<MessageScroller>();
    registry.register::<MessageScrollerProvider>();
    registry.register::<MessageScrollerViewport>();
    registry.register::<MessageScrollerContent>();
    registry.register::<MessageScrollerItem>();
    registry.register::<MessageScrollerButton>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{} {} w-full", super::ROOT, super::JUMP);
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
