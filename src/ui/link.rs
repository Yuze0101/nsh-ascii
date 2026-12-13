//! An underlined ASCII link styled on `nsh/base`'s link behavior.

use nsh_core::prelude::*;

pub use nsh_base::LinkOpenWith;

mod component {
    use nsh_core::prelude::*;

    use super::LinkOpenWith;
    use crate::cn::cn;

    const BASE: &str = "inline-flex w-fit shrink-0 self-start cursor-pointer items-center rounded-none border-2 \
        border-transparent px-1 font-mono text-sm text-foreground underline decoration-current \
        decoration-2 underline-offset-4 transition hover:bg-foreground hover:text-background \
        hover:no-underline focus-visible:outline-none focus-visible:ring-2 \
        focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background \
        disabled:pointer-events-none disabled:text-muted-foreground disabled:no-underline \
        disabled:opacity-100";
    const CURRENT: &str = "border-foreground bg-foreground text-background no-underline";

    fn link_classes(current: bool) -> SharedString {
        cn([BASE, if current { CURRENT } else { "" }])
    }

    /// Props for [`Link`].
    #[derive(Debug, Clone, PartialEq, Props)]
    pub struct LinkProps {
        /// Where the link goes.
        pub href: Prop<Option<SharedString>>,
        /// Optional page title shown in the native link hint.
        pub title: Prop<Option<SharedString>>,
        /// The visible label.
        pub label: Prop<Option<SharedString>>,
        /// Whether the destination opens through the app or the system.
        #[prop(default)]
        pub open_with: Prop<LinkOpenWith>,
        /// Blocks presses and removes the link from keyboard focus.
        #[prop(default)]
        pub disabled: Prop<bool>,
        /// Marks the link as pointing to the current page.
        #[prop(default)]
        pub current: Prop<bool>,
        /// Spoken label when the visible content is not enough.
        pub accessibility_label: Prop<Option<SharedString>>,
        /// What activating the link does.
        pub accessibility_hint: Prop<Option<SharedString>>,
        /// Additional content after the label.
        pub children: Prop<Children>,
    }

    /// Events emitted by [`Link`].
    #[derive(Debug, Clone, PartialEq, Event)]
    pub enum LinkEvent {
        /// The link opens its destination.
        #[args(href)]
        Open(SharedString),
        /// The link was pressed.
        Press,
    }

    /// An underlined, square-cornered link with terminal-style focus chrome.
    #[component]
    pub fn Link(props: LinkProps, cx: Scope<LinkEvent>) -> impl IntoElement {
        let label = props.label;
        let current = props.current;
        nsh_base::link()
            .href(props.href)
            .title(props.title)
            .open_with(props.open_with)
            .disabled(props.disabled)
            .current(props.current)
            .accessibility_label(props.accessibility_label)
            .accessibility_hint(props.accessibility_hint)
            .app_class(move || Some(link_classes(current.get())))
            .on_open(move |href: &SharedString| cx.emit(LinkEvent::Open(href.clone())))
            .on_press(move || cx.emit(LinkEvent::Press))
            .child(dynamic(move || {
                label.get().map(|value| text(value).into_element())
            }))
            .child(props.children)
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn every_class_is_known_to_nsh() {
            let classes = format!("{BASE} {CURRENT} {}", link_classes(true));
            let unknown = crate::cn::unknown_classes(&classes);
            assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
        }
    }
}

pub use component::{Link, LinkElement, LinkEvent, LinkProps};

/// A link with a visible label and destination.
pub fn link(label: impl Into<SharedString>, href: impl Into<SharedString>) -> LinkElement {
    component::link()
        .label(Some(label.into()))
        .href(Some(href.into()))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Link>();
}
