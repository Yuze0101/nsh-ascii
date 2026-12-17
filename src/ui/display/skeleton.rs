//! A stepped placeholder block for loading content.

use nsh_core::prelude::*;

use crate::ui::foundation::motion::{BLINK_INTERVAL, motion_active};

const SKELETON: &str = "bg-muted";
const SKELETON_DIM: &str = "bg-secondary";

/// Props for [`Skeleton`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SkeletonProps {
    /// Optional content is hidden with the placeholder.
    pub children: Prop<Children>,
}

/// A simple loading block; size and shape it with the app's classes.
///
/// It hard-cuts between the muted and recessed matte tones on the blink
/// clock instead of fading, and rests on `bg-muted` under reduced motion.
#[component]
pub fn Skeleton(props: SkeletonProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let lit = signal(true);
    effect(move || {
        if !motion_active(true) {
            lit.set(true);
            return;
        }
        let task = set_interval(BLINK_INTERVAL, move || {
            lit.update(|value| *value = !*value);
        });
        cleanup(move || task.cancel());
    });
    view()
        .accessibility_elements_hidden(true)
        .app_class(move || {
            Some(SharedString::from(if motion_active(true) && !lit.get() {
                SKELETON_DIM
            } else {
                SKELETON
            }))
        })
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
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = crate::cn::cn([SKELETON, SKELETON_DIM]);
        let unknown = crate::cn::unknown_classes(all.as_ref());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
