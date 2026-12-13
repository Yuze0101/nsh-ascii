//! Decorative hard-pixel loading blocks.

use nsh_core::prelude::*;

const SKELETON: &str =
    "min-h-3 w-full animate-pulse border border-border bg-muted motion-reduce:animate-none";

/// Props for [`Skeleton`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SkeletonProps {
    /// Optional content is hidden with the placeholder.
    pub children: Prop<Children>,
}

/// A pulsing placeholder block; size it with the app's classes.
#[component]
pub fn Skeleton(props: SkeletonProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(SKELETON)))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Skeleton>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(super::SKELETON);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
