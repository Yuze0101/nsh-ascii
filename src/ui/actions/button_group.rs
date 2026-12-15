//! Joined button groups with collapsed interior borders.

use nsh_core::prelude::*;

use crate::cn::cn;

const ROOT: &str = "flex w-fit items-stretch";
const TEXT: &str = "flex items-center gap-2 rounded-none border border-border bg-muted px-3 \
    font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground";
const SEPARATOR_VERTICAL: &str = "w-px shrink-0 self-stretch -ml-px bg-input";
const SEPARATOR_HORIZONTAL: &str = "h-px w-full shrink-0 -mt-px bg-input";

/// The direction of a [`ButtonGroup`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ButtonGroupOrientation {
    /// A row.
    #[default]
    Horizontal,
    /// A column.
    Vertical,
}

fn orientation_class(orientation: ButtonGroupOrientation) -> &'static str {
    match orientation {
        ButtonGroupOrientation::Horizontal => "flex-row",
        ButtonGroupOrientation::Vertical => "flex-col",
    }
}

pub(crate) fn joined_classes(orientation: ButtonGroupOrientation) -> &'static str {
    match orientation {
        ButtonGroupOrientation::Horizontal => "border-l-0 first:border-l focus-visible:z-10",
        ButtonGroupOrientation::Vertical => "border-t-0 first:border-t focus-visible:z-10",
    }
}

pub(crate) fn input_joined_classes(orientation: ButtonGroupOrientation) -> &'static str {
    match orientation {
        ButtonGroupOrientation::Horizontal => "flex-1 border-l-0 first:border-l focus-visible:z-10",
        ButtonGroupOrientation::Vertical => "flex-1 border-t-0 first:border-t focus-visible:z-10",
    }
}

#[derive(Clone, Copy)]
pub(crate) struct ButtonGroupContext {
    pub(crate) orientation: Prop<ButtonGroupOrientation>,
}

/// Props for [`ButtonGroup`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ButtonGroupProps {
    /// The direction of the items.
    #[prop(default)]
    pub orientation: Prop<ButtonGroupOrientation>,
    /// Spoken group label.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// The joined items.
    pub children: Prop<Children>,
}

/// A group of buttons, inputs and text sharing joined borders.
#[component]
pub fn ButtonGroup(props: ButtonGroupProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    provide_context(ButtonGroupContext {
        orientation: props.orientation,
    });
    view()
        .role(AccessibilityRole::Group)
        .optional_label(props.accessibility_label)
        .app_class(move || {
            Some(SharedString::from(format!(
                "{ROOT} {}",
                orientation_class(props.orientation.get())
            )))
        })
        .child(props.children)
}

impl ButtonGroupElement {
    /// Adds an item; direct children join automatically inside the group.
    pub fn item<E: IntoElement>(self, item: E) -> Self {
        self.child(item)
    }

    /// `.orientation(ButtonGroupOrientation::Vertical)`.
    pub fn vertical(self) -> Self {
        self.orientation(ButtonGroupOrientation::Vertical)
    }
}

/// Props for [`ButtonGroupText`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ButtonGroupTextProps {
    /// The text.
    pub label: Prop<Option<SharedString>>,
    /// Content after the label.
    pub children: Prop<Children>,
}

/// A text segment joined to a button group.
#[component]
pub fn ButtonGroupText(props: ButtonGroupTextProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let group = use_context::<ButtonGroupContext>();
    let label = props.label;
    view()
        .app_class(move || {
            Some(cn([
                TEXT,
                group.map_or("", |group| joined_classes(group.orientation.get())),
            ]))
        })
        .child(dynamic(move || {
            label.get().map(|label| text(label).into_element())
        }))
        .child(props.children)
}

/// Props for [`ButtonGroupSeparator`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ButtonGroupSeparatorProps {
    /// The group direction when the separator is not inside a group.
    #[prop(default)]
    pub orientation: Prop<ButtonGroupOrientation>,
}

/// A one-point divider between group items.
#[component]
pub fn ButtonGroupSeparator(
    props: ButtonGroupSeparatorProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    let group = use_context::<ButtonGroupContext>();
    view()
        .accessibility_elements_hidden(true)
        .app_class(move || {
            let orientation =
                group.map_or_else(|| props.orientation.get(), |group| group.orientation.get());
            Some(SharedString::from(match orientation {
                ButtonGroupOrientation::Horizontal => SEPARATOR_VERTICAL,
                ButtonGroupOrientation::Vertical => SEPARATOR_HORIZONTAL,
            }))
        })
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<ButtonGroup>();
    registry.register::<ButtonGroupText>();
    registry.register::<ButtonGroupSeparator>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        for orientation in [
            ButtonGroupOrientation::Horizontal,
            ButtonGroupOrientation::Vertical,
        ] {
            let all = format!(
                "{ROOT} {TEXT} {SEPARATOR_VERTICAL} {SEPARATOR_HORIZONTAL} {} {} {}",
                orientation_class(orientation),
                joined_classes(orientation),
                input_joined_classes(orientation),
            );
            let unknown = crate::cn::unknown_classes(&all);
            assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
        }
    }
}
