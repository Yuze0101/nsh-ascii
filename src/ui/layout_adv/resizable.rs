//! Hard-edged resizable panels on `nsh/base`'s native drag behavior.

use nsh_base::ResizeHandleContext;
use nsh_core::geometry::Axis;
use nsh_core::prelude::*;

use crate::cn::cn;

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

const GROUP: &str = "flex h-full min-h-40 w-full overflow-hidden border border-border bg-card";
const PANEL: &str = "min-w-0 overflow-hidden";
const HANDLE: &str = "flex items-center justify-center bg-border transition-colors \
    group-hover:bg-primary group-hover:text-primary-foreground group-active:bg-primary group-active:text-primary-foreground";
const THUMB: &str = "h-7 w-2 border border-border bg-card transition-colors \
    group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground \
    group-active:border-primary group-active:bg-primary group-active:text-primary-foreground";
const GRIP_FRAME_VERTICAL: &str = "flex h-7 w-3.5 items-center justify-center border \
    border-border bg-card transition-colors group-hover:border-primary \
    group-active:border-primary";
const GRIP_FRAME_HORIZONTAL: &str = "flex h-3.5 w-7 items-center justify-center border \
    border-border bg-card transition-colors group-hover:border-primary \
    group-active:border-primary";
const GRIP_GRID: &str = "flex flex-col gap-0.5";
const GRIP_ROW: &str = "flex flex-row gap-0.5";
const GRIP_DOT: &str = "size-0.5 shrink-0 bg-muted-foreground transition-colors \
    group-hover:bg-primary group-hover:text-primary-foreground group-active:bg-primary group-active:text-primary-foreground";

pub(crate) fn matrix_grip(axis: Axis) -> AnyElement {
    let horizontal = axis == Axis::Vertical;
    let frame = if horizontal {
        GRIP_FRAME_HORIZONTAL
    } else {
        GRIP_FRAME_VERTICAL
    };
    let rows = if horizontal { 2 } else { 4 };
    let columns = if horizontal { 4 } else { 2 };
    let mut grid = view().app_class(Some(SharedString::from(GRIP_GRID)));
    for _ in 0..rows {
        let mut row = view().app_class(Some(SharedString::from(GRIP_ROW)));
        for _ in 0..columns {
            row = row.child(
                view()
                    .app_class(Some(SharedString::from(GRIP_DOT)))
                    .into_element(),
            );
        }
        grid = grid.child(row);
    }
    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(frame)))
        .child(grid)
        .into_element()
}

/// Props for `ResizablePanelGroup`.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ResizablePanelGroupProps {
    /// Panel direction.
    #[prop(default)]
    pub orientation: Prop<ResizableOrientation>,
    /// Draws a visible grip on each divider.
    #[prop(default)]
    pub with_handle: Prop<bool>,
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
    let with_handle = props.with_handle;
    nsh_base::resizable_panel_group()
        .axis(props.orientation.get_untracked().axis())
        .disabled(props.disabled)
        .handle_class(Some(SharedString::from(HANDLE)))
        .render_handle(move |context: &ResizeHandleContext| {
            let axis = context.axis;
            dynamic(move || with_handle.get().then(|| matrix_grip(axis)))
        })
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
        let all = crate::cn::cn([
            super::GROUP,
            super::PANEL,
            super::HANDLE,
            super::THUMB,
            super::GRIP_FRAME_VERTICAL,
            super::GRIP_FRAME_HORIZONTAL,
            super::GRIP_GRID,
            super::GRIP_ROW,
            super::GRIP_DOT,
        ]);
        let unknown = crate::cn::unknown_classes(all.as_ref());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
