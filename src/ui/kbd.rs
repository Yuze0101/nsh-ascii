//! A key cap with a chunky pixel edge.

use nsh_core::prelude::*;

const BASE: &str = "inline-flex h-6 min-w-6 items-center justify-center rounded-none border-2 \
    border-b-4 border-foreground bg-background px-1.5 font-mono text-[10px] font-bold \
    uppercase tracking-wider text-foreground";

/// Props for [`Kbd`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct KbdProps {
    /// The key label.
    pub label: Prop<Option<SharedString>>,
}

/// A keyboard key such as `CTRL` or `K`.
#[component]
pub fn Kbd(props: KbdProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    view()
        .app_class(Some(SharedString::from(BASE)))
        .accessibility_elements_hidden(true)
        .child(dynamic(move || {
            label.get().map(|label| text(label).into_element())
        }))
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Kbd>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(super::BASE);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
