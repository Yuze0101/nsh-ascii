//! A square terminal diff view on `nsh/base`.

#[cfg(test)]
use nsh_core::element::Registry;
use nsh_core::element::{Component, Element, IntoElement, Scope, SharedString};

use crate::ui::base_component::base_component;

pub use nsh_base::{
    DiffAnnotation, DiffChange, DiffExpand, DiffFile, DiffFileStatus, DiffHunk, DiffHunkBounds,
    DiffIndicators, DiffInline, DiffLayout, DiffLine, DiffLineRange, DiffSeparator, DiffSide,
    DiffStats, DiffView, DiffViewApi, DiffViewClasses, DiffViewElement, DiffViewEvent,
    DiffViewPart, DiffViewProps, DiffViewStyles,
};

const ROOT: &str = "relative w-full min-h-48 overflow-hidden rounded-none border-2 \
    border-foreground bg-background font-mono text-foreground";

/// A diff view with a square terminal-paper surface.
pub fn diff_view() -> DiffViewElement {
    nsh_base::diff_view().app_class(Some(SharedString::from(ROOT)))
}

pub(crate) mod native {
    use super::*;

    base_component!(
        DiffView,
        nsh_base::DiffView,
        DiffViewProps,
        DiffViewEvent,
        ROOT,
        "A square terminal diff with the comparison, navigation, review and \
         accessibility behavior of nsh/base.",
    );
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<native::DiffView>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(ROOT);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
