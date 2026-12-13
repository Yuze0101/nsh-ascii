//! A one-point divider.

use nsh_core::prelude::*;

/// Which way a [`Separator`] runs.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum SeparatorOrientation {
    /// Across.
    #[default]
    Horizontal,
    /// Down.
    Vertical,
}

/// Props for [`Separator`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SeparatorProps {
    /// The direction.
    #[prop(default)]
    pub orientation: Prop<SeparatorOrientation>,
}

/// A quiet divider in the border color.
#[component]
pub fn Separator(props: SeparatorProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let horizontal = move || props.orientation.get() == SeparatorOrientation::Horizontal;
    view()
        .accessibility_elements_hidden(true)
        .bg(move || nsh_base::theme().border)
        .app_class(move || {
            Some(SharedString::from(if horizontal() {
                "h-px w-full"
            } else {
                "h-full w-px"
            }))
        })
}

impl SeparatorElement {
    /// `.orientation(SeparatorOrientation::Vertical)`.
    pub fn vertical(self) -> Self {
        self.orientation(SeparatorOrientation::Vertical)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Separator>();
}
