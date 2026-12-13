//! Grouped action controls.

pub mod button_group;
pub mod toggle_group;

use nsh_core::prelude::*;

pub use button_group::{
    ButtonGroup, ButtonGroupElement, ButtonGroupItem, ButtonGroupOrientation, ButtonGroupProps,
    ButtonGroupSeparator, ButtonGroupSeparatorElement, ButtonGroupSeparatorProps, ButtonGroupText,
    ButtonGroupTextElement, ButtonGroupTextProps,
};
pub use toggle_group::{
    ToggleGroup, ToggleGroupElement, ToggleGroupEvent, ToggleGroupItem, ToggleGroupItemElement,
    ToggleGroupItemProps, ToggleGroupOrientation, ToggleGroupProps, ToggleGroupSize,
    ToggleGroupSpacing, ToggleGroupType,
};

/// A horizontal button group.
pub fn button_group() -> ButtonGroupElement {
    button_group::button_group()
}

/// A text segment for a button group.
pub fn button_group_text(label: impl Into<SharedString>) -> ButtonGroupTextElement {
    button_group::button_group_text().label(Some(label.into()))
}

/// A separator for a button group.
pub fn button_group_separator() -> ButtonGroupSeparatorElement {
    button_group::button_group_separator()
}

/// A toggle group with an initial pressed set.
pub fn toggle_group(default_value: Vec<SharedString>) -> ToggleGroupElement {
    toggle_group::toggle_group().default_value(default_value)
}

/// One item of a toggle group.
pub fn toggle_group_item(
    value: impl Into<SharedString>,
    label: impl Into<SharedString>,
) -> ToggleGroupItemElement {
    toggle_group::toggle_group_item()
        .value(value.into())
        .label(Some(label.into()))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    button_group::register(registry);
    toggle_group::register(registry);
}
