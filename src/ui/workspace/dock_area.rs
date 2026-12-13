//! A square dockable workspace on `nsh/base`.

#[cfg(test)]
use nsh_core::element::Registry;
use nsh_core::element::{Component, Element, IntoElement, Scope, SharedString};

use crate::ui::base_component::base_component;

pub use nsh_base::dock::{
    Dock, DockArea, DockAreaApi, DockAreaElement, DockAreaEvent, DockAreaLayout, DockAreaProps,
    DockAreaState, DockDropIndicator, DockInfo, DockLayout, DockNode, DockPanel, DockPanelOptions,
    DockPlacement, DockRegion, DockSizing, DockState, DockTab, DockTarget, DropPlaceholderBounds,
    EditResult, InsertTarget, NodeId, PaneNode, PaneRef, PaneTree, PanelBuilder, PanelId,
    PanelInfo, PanelKeys, PanelSource, PanelState, RootKind,
};

const ROOT: &str = "relative flex h-full min-h-48 w-full overflow-hidden rounded-none \
    border-2 border-foreground bg-background font-mono text-foreground";

/// A dockable workspace with a square terminal-paper frame.
pub fn dock_area() -> DockAreaElement {
    nsh_base::dock_area().app_class(Some(SharedString::from(ROOT)))
}

pub(crate) mod native {
    use super::*;

    base_component!(
        DockArea,
        nsh_base::DockArea,
        DockAreaProps,
        DockAreaEvent,
        ROOT,
        "A square terminal dockable workspace with the layout, drag, resize, \
         compact and accessibility behavior of nsh/base.",
    );
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<native::DockArea>();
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
