//! Hard-edged resizable panels on `nsh/base`'s native drag behavior.

use nsh_core::geometry::Axis;
use nsh_core::prelude::*;

/// Orientation of a resizable group.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ResizableOrientation {
    /// Panels side by side.
    #[default]
    Horizontal,
    /// Panels stacked.
    Vertical,
}

impl ResizableOrientation {
    fn axis(self) -> Axis {
        match self {
            ResizableOrientation::Horizontal => Axis::Horizontal,
            ResizableOrientation::Vertical => Axis::Vertical,
        }
    }
}

const GROUP: &str = "flex h-full min-h-40 w-full border-2 border-foreground bg-background";
const PANEL: &str = "min-w-0 bg-card p-3";
const HANDLE: &str = "bg-foreground";
const THUMB: &str = "bg-primary";

/// Props for `ResizablePanelGroup`.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ResizablePanelGroupProps {
    /// Panel direction.
    #[prop(default)]
    pub orientation: Prop<ResizableOrientation>,
    /// Locks the handles.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Spoken label for each resize handle.
    pub handle_accessibility_label: Prop<Option<SharedString>>,
    /// Panels.
    pub children: Prop<Children>,
}

/// Events emitted by `ResizablePanelGroup`.
#[derive(Debug, Clone, PartialEq, Event)]
pub enum ResizablePanelGroupEvent {
    /// Dragging ended with the visible panels' sizes.
    #[args(sizes)]
    Resize(Vec<f32>),
}

/// A group of panels resized by native drags.
#[component]
pub fn ResizablePanelGroup(
    props: ResizablePanelGroupProps,
    cx: Scope<ResizablePanelGroupEvent>,
) -> impl IntoElement {
    nsh_base::resizable_panel_group()
        .axis(props.orientation.get_untracked().axis())
        .disabled(props.disabled)
        .handle_class(Some(SharedString::from(HANDLE)))
        .handle_thumb_class(Some(SharedString::from(THUMB)))
        .handle_accessibility_label(props.handle_accessibility_label)
        .on_resize(move |sizes: &Vec<Points>| {
            cx.emit(ResizablePanelGroupEvent::Resize(
                sizes.iter().map(|value| value.0).collect(),
            ))
        })
        .app_class(Some(SharedString::from(GROUP)))
        .child(props.children)
}

/// Props for `ResizablePanel`.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ResizablePanelProps {
    /// Preferred size in points.
    pub size: Prop<Option<f32>>,
    /// Minimum size in points.
    #[prop(default = 100.0)]
    pub min_size: Prop<f32>,
    /// Maximum size in points.
    pub max_size: Prop<Option<f32>>,
    /// Keeps its size when the group resizes.
    #[prop(default)]
    pub fixed: Prop<bool>,
    /// Whether the panel is shown.
    #[prop(default = true)]
    pub visible: Prop<bool>,
    /// Panel content.
    pub children: Prop<Children>,
}

/// One resizable panel.
#[component]
pub fn ResizablePanel(props: ResizablePanelProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    nsh_base::resizable_panel()
        .size(move || props.size.get().map(px))
        .min_size(move || px(props.min_size.get()))
        .max_size(move || props.max_size.get().map(px))
        .fixed(props.fixed)
        .visible(props.visible)
        .app_class(Some(SharedString::from(PANEL)))
        .child(props.children)
}

/// Props for the standalone `ResizableHandle`.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ResizableHandleProps {
    /// Drag axis.
    #[prop(default)]
    pub orientation: Prop<ResizableOrientation>,
    /// Locks dragging.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Spoken handle label.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Visible indicator content.
    pub children: Prop<Children>,
}

/// A standalone resize band for custom layouts.
#[component]
pub fn ResizableHandle(props: ResizableHandleProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    nsh_base::resize_handle()
        .axis(props.orientation.get_untracked().axis())
        .disabled(props.disabled)
        .accessibility_label(props.accessibility_label)
        .thumb_class(Some(SharedString::from(THUMB)))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry
        .register::<ResizablePanelGroup>()
        .register::<ResizablePanel>()
        .register::<ResizableHandle>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{} {} {} {}",
            super::GROUP,
            super::PANEL,
            super::HANDLE,
            super::THUMB
        );
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
