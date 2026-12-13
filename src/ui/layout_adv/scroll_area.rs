//! A hard-edged native scroll region.

use nsh_core::prelude::*;

const ROOT: &str = "relative overflow-hidden border-2 border-foreground bg-background";
const VIEWPORT: &str = "h-full w-full";

/// Scroll direction.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ScrollAreaOrientation {
    /// Vertical scrolling.
    #[default]
    Vertical,
    /// Horizontal scrolling.
    Horizontal,
}

/// Props for `ScrollArea`.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ScrollAreaProps {
    /// Scroll direction.
    #[prop(default)]
    pub orientation: Prop<ScrollAreaOrientation>,
    /// Shows the native scroll indicator.
    #[prop(default = true)]
    pub scrollbar: Prop<bool>,
    /// Scrollable content.
    pub children: Prop<Children>,
}

/// A framed native scroll viewport.
#[component]
pub fn ScrollArea(props: ScrollAreaProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let horizontal = props.orientation.get_untracked() == ScrollAreaOrientation::Horizontal;
    view().app_class(Some(SharedString::from(ROOT))).child(
        scroll()
            .when(horizontal, |view| view.horizontal())
            .scrollbar(move || props.scrollbar.get())
            .app_class(Some(SharedString::from(VIEWPORT)))
            .child(props.children),
    )
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<ScrollArea>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{} {}", super::ROOT, super::VIEWPORT);
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
