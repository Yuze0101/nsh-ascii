//! Joined button groups.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::button::ButtonElement;
use crate::ui::input::InputElement;

const ROOT: &str = "flex w-fit items-stretch";
const TEXT: &str = "flex items-center gap-2 border border-border bg-muted px-3 \
    font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground";
const SEPARATOR: &str = "flex items-center justify-center font-mono text-xs text-muted-foreground";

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

fn group_classes(orientation: ButtonGroupOrientation) -> SharedString {
    cn([
        ROOT,
        match orientation {
            ButtonGroupOrientation::Horizontal => "flex-row",
            ButtonGroupOrientation::Vertical => "flex-col",
        },
    ])
}

fn joined_classes(orientation: ButtonGroupOrientation) -> &'static str {
    match orientation {
        ButtonGroupOrientation::Horizontal => "border-l-0 first:border-l-2 focus-visible:z-10",
        ButtonGroupOrientation::Vertical => "border-t-0 first:border-t-2 focus-visible:z-10",
    }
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
    /// The control size shared by the group.
    #[prop(default)]
    pub size: Prop<crate::ButtonSize>,
    /// Keeps the group in one line when nested in another group.
    #[prop(default)]
    pub nested: Prop<bool>,
}

/// A group of buttons, inputs and text sharing a border.
#[component]
pub fn ButtonGroup(props: ButtonGroupProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .role(AccessibilityRole::Group)
        .optional_label(props.accessibility_label)
        .app_class(move || {
            Some(cn([
                group_classes(props.orientation.get()).as_ref(),
                match props.size.get() {
                    crate::ButtonSize::Xs | crate::ButtonSize::IconXs => "text-xs",
                    crate::ButtonSize::Sm | crate::ButtonSize::IconSm => "text-xs",
                    crate::ButtonSize::Default | crate::ButtonSize::Icon => "",
                    crate::ButtonSize::Lg | crate::ButtonSize::IconLg => "text-base",
                },
            ]))
        })
        .child(props.children)
}

/// An element that can join a [`ButtonGroup`].
pub trait ButtonGroupItem: Element {
    /// Applies the group's joined-edge classes.
    fn joined(self, orientation: ButtonGroupOrientation) -> Self;
}

impl ButtonGroupItem for ButtonElement {
    fn joined(self, orientation: ButtonGroupOrientation) -> Self {
        self.app_class(Some(SharedString::from(joined_classes(orientation))))
    }
}

impl ButtonGroupItem for InputElement {
    fn joined(self, orientation: ButtonGroupOrientation) -> Self {
        self.app_class(Some(cn(["flex-1", joined_classes(orientation)])))
    }
}

impl ButtonGroupItem for ButtonGroupTextElement {
    fn joined(self, orientation: ButtonGroupOrientation) -> Self {
        self.app_class(Some(SharedString::from(joined_classes(orientation))))
    }
}

impl ButtonGroupElement {
    /// Adds `item` with the joined-edge classes of the group's direction.
    pub fn item<E: ButtonGroupItem + IntoElement>(mut self, item: E) -> Self {
        let orientation = self.0.__props_mut().orientation.get_untracked();
        self.child(item.joined(orientation))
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
    let label = props.label;
    view()
        .app_class(Some(SharedString::from(TEXT)))
        .child(dynamic(move || {
            label.get().map(|label| text(label).into_element())
        }))
        .child(props.children)
}

/// Props for [`ButtonGroupSeparator`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ButtonGroupSeparatorProps {
    /// The group's direction.
    #[prop(default)]
    pub orientation: Prop<ButtonGroupOrientation>,
}

/// An ASCII divider between group items.
#[component]
pub fn ButtonGroupSeparator(
    props: ButtonGroupSeparatorProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(SEPARATOR)))
        .child(text(match props.orientation.get() {
            ButtonGroupOrientation::Horizontal => "│",
            ButtonGroupOrientation::Vertical => "───",
        }))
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
                "{} {} flex-1 {TEXT} {SEPARATOR}",
                group_classes(orientation),
                joined_classes(orientation)
            );
            let unknown = crate::cn::unknown_classes(&all);
            assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
        }
    }
}
