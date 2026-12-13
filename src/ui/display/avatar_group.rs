//! An overlapping ASCII avatar group on `nsh/base`'s avatar behavior.

use nsh_core::prelude::*;

mod component {
    use nsh_core::prelude::*;

    use crate::cn::cn;

    const ROOT: &str = "flex w-fit flex-row items-center rounded-none font-mono";
    const OVERFLOW: &str = "inline-flex size-10 shrink-0 items-center justify-center rounded-none \
        border-2 border-foreground bg-background px-1 font-mono text-xs font-bold uppercase \
        tracking-wider text-foreground";

    /// How closely the avatars in an [`AvatarGroup`] overlap.
    #[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
    #[non_exhaustive]
    pub enum AvatarGroupOverlap {
        /// A narrow overlap.
        Small,
        /// A standard overlap.
        #[default]
        Medium,
        /// A pronounced overlap.
        Large,
    }

    impl AvatarGroupOverlap {
        fn classes(self) -> &'static str {
            match self {
                AvatarGroupOverlap::Small => "-space-x-1",
                AvatarGroupOverlap::Medium => "-space-x-2",
                AvatarGroupOverlap::Large => "-space-x-3",
            }
        }
    }

    fn group_classes(overlap: AvatarGroupOverlap) -> SharedString {
        cn([ROOT, overlap.classes()])
    }

    /// Props for [`AvatarGroup`].
    #[derive(Debug, Clone, PartialEq, Props)]
    pub struct AvatarGroupProps {
        /// The maximum number of avatars shown.
        #[prop(default = 3)]
        pub limit: Prop<u32>,
        /// How many people the group represents.
        pub total: Prop<Option<u32>>,
        /// The overlap between avatars.
        #[prop(default)]
        pub overlap: Prop<AvatarGroupOverlap>,
        /// Spoken label for the group.
        pub accessibility_label: Prop<Option<SharedString>>,
        /// Accessible label for the overflow indicator.
        pub overflow_accessibility_label: Prop<Option<SharedString>>,
        /// Content shown when more people exist than the group displays.
        pub overflow: Prop<Option<Slot>>,
        /// The avatars, in order.
        pub children: Prop<Children>,
    }

    /// A row of overlapping avatars with a square ASCII overflow badge.
    #[component]
    pub fn AvatarGroup(props: AvatarGroupProps, _cx: Scope<NoEvent>) -> impl IntoElement {
        nsh_base::avatar_group()
            .limit(props.limit)
            .total(props.total)
            .accessibility_label(props.accessibility_label)
            .overflow_class(Some(SharedString::from(OVERFLOW)))
            .overflow_accessibility_label(props.overflow_accessibility_label)
            .overflow(props.overflow.place(|overflow| overflow))
            .app_class(move || Some(group_classes(props.overlap.get())))
            .child(props.children)
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn every_class_is_known_to_nsh() {
            let unknown: Vec<String> = [
                AvatarGroupOverlap::Small,
                AvatarGroupOverlap::Medium,
                AvatarGroupOverlap::Large,
            ]
            .into_iter()
            .flat_map(|overlap| crate::cn::unknown_classes(group_classes(overlap).as_ref()))
            .chain(crate::cn::unknown_classes(OVERFLOW))
            .collect();
            assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
        }
    }
}

pub use component::{AvatarGroup, AvatarGroupElement, AvatarGroupOverlap, AvatarGroupProps};

/// Props for [`AvatarGroupCount`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AvatarGroupCountProps {
    /// The count or overflow label.
    pub label: Prop<Option<SharedString>>,
}

/// The trailing count badge of an avatar group.
#[component]
pub fn AvatarGroupCount(props: AvatarGroupCountProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(
            "inline-flex size-10 shrink-0 items-center justify-center border-2 \
             border-foreground bg-background px-1 font-mono text-xs font-bold text-foreground",
        )))
        .child(dynamic(move || {
            label.get().map(|value| text(value).into_element())
        }))
}

/// An avatar group showing at most `limit` avatars with medium overlap.
pub fn avatar_group(limit: u32) -> AvatarGroupElement {
    component::avatar_group().limit(limit)
}

/// An avatar group with a chosen overlap.
pub fn avatar_group_overlap(limit: u32, overlap: AvatarGroupOverlap) -> AvatarGroupElement {
    component::avatar_group().limit(limit).overlap(overlap)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<AvatarGroup>();
    registry.register::<AvatarGroupCount>();
}
