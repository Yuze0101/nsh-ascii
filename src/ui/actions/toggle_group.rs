//! Single and multiple pressed-state groups on `nsh/base` behavior.

use nsh_core::geometry::Axis;
use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::forms_ext::toggle::{ToggleSize, ToggleVariant, toggle_classes};
use crate::ui::foundation::motion::{Glow, motion_active};
use crate::ui::foundation::pixel_icon::{PixelIconTone, pixel_icon};

const GROUP: &str = "flex w-fit items-center";
const GROUP_HORIZONTAL: &str = "flex-row";
const GROUP_VERTICAL: &str = "flex-col";

/// Whether one or any number of items can be pressed.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ToggleGroupType {
    /// At most one item.
    #[default]
    Single,
    /// Any number of items.
    Multiple,
}

/// The direction of a [`ToggleGroup`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ToggleGroupOrientation {
    /// A row.
    #[default]
    Horizontal,
    /// A column.
    Vertical,
}

impl ToggleGroupOrientation {
    fn axis(self) -> Axis {
        match self {
            ToggleGroupOrientation::Horizontal => Axis::Horizontal,
            ToggleGroupOrientation::Vertical => Axis::Vertical,
        }
    }

    fn classes(self) -> &'static str {
        match self {
            ToggleGroupOrientation::Horizontal => GROUP_HORIZONTAL,
            ToggleGroupOrientation::Vertical => GROUP_VERTICAL,
        }
    }
}

#[derive(Clone)]
struct ToggleGroupContext {
    kind: Prop<ToggleGroupType>,
    variant: Prop<ToggleVariant>,
    size: Prop<ToggleSize>,
    value: Memo<Vec<SharedString>>,
    set: std::rc::Rc<dyn Fn(Vec<SharedString>)>,
}

/// Props for [`ToggleGroup`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ToggleGroupProps {
    /// Single or multiple selection.
    #[prop(default)]
    pub r#type: Prop<ToggleGroupType>,
    /// Controlled pressed values.
    pub value: Prop<Option<Vec<SharedString>>>,
    /// Values pressed at first.
    #[prop(default)]
    pub default_value: Prop<Vec<SharedString>>,
    /// Layout and keyboard direction.
    #[prop(default)]
    pub orientation: Prop<ToggleGroupOrientation>,
    /// Blocks all items.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// The visual treatment shared by the items.
    #[prop(default)]
    pub variant: Prop<ToggleVariant>,
    /// The control size shared by the items.
    #[prop(default)]
    pub size: Prop<ToggleSize>,
    /// Space between items.
    #[prop(default)]
    pub spacing: Prop<ToggleGroupSpacing>,
    /// The items.
    pub children: Prop<Children>,
}

/// The spacing between [`ToggleGroup`] items.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ToggleGroupSpacing {
    /// Tight.
    #[default]
    Tight,
    /// Spaced.
    Spaced,
}

impl ToggleGroupSpacing {
    fn classes(self) -> &'static str {
        match self {
            ToggleGroupSpacing::Tight => "gap-1",
            ToggleGroupSpacing::Spaced => "gap-2",
        }
    }
}

/// Events emitted by [`ToggleGroup`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum ToggleGroupEvent {
    /// The pressed values changed.
    #[args(value)]
    ValueChange(Vec<SharedString>),
}

/// A group of pressed-state toggles.
#[component]
pub fn ToggleGroup(props: ToggleGroupProps, cx: Scope<ToggleGroupEvent>) -> impl IntoElement {
    let own = signal(props.default_value.get_untracked());
    let value = computed(move || props.value.get().unwrap_or_else(|| own.get()));
    provide_context(ToggleGroupContext {
        kind: props.r#type,
        variant: props.variant,
        size: props.size,
        value,
        set: std::rc::Rc::new(move |next: Vec<SharedString>| {
            own.set(next.clone());
            cx.emit(ToggleGroupEvent::ValueChange(next));
        }),
    });
    nsh_base::toggle_group()
        .axis(Some(props.orientation.get_untracked().axis()))
        .disabled(props.disabled)
        .app_class(move || {
            Some(cn([
                GROUP,
                props.orientation.get().classes(),
                props.spacing.get().classes(),
            ]))
        })
        .child(props.children)
}

/// Props for [`ToggleGroupItem`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ToggleGroupItemProps {
    /// The value this item contributes.
    pub value: Prop<SharedString>,
    /// A Pixelarticons glyph drawn before the label.
    pub icon: Prop<Option<SharedString>>,
    /// The visible label.
    pub label: Prop<Option<SharedString>>,
    /// Blocks the item.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Spoken label when the visible text is not enough.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Content after the label.
    pub children: Prop<Children>,
}

/// One toggle of a [`ToggleGroup`].
#[component]
pub fn ToggleGroupItem(props: ToggleGroupItemProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let group = use_context::<ToggleGroupContext>();
    let pressed = {
        let group = group.clone();
        computed(move || {
            group
                .as_ref()
                .is_some_and(|group| group.value.get().contains(&props.value.get()))
        })
    };
    let glow = Glow::new();
    let last = stored(pressed.get_untracked());
    effect(move || {
        let now = pressed.get();
        if last.replace(now) != now {
            glow.pulse(motion_active(true));
        }
    });
    let label = props.label;
    let icon = props.icon;
    let variant = group.as_ref().map(|value| value.variant);
    let size = group.as_ref().map(|value| value.size);
    nsh_base::toggle()
        .pressed(move || pressed.get())
        .disabled(props.disabled)
        .accessibility_label(move || {
            props
                .accessibility_label
                .get()
                .or_else(|| label.get())
                .unwrap_or_default()
        })
        .on_change(move |on: &bool| {
            let Some(group) = &group else { return };
            let item = props.value.get_untracked();
            let mut values = group.value.get_untracked();
            values.retain(|value| *value != item);
            if *on {
                match group.kind.get_untracked() {
                    ToggleGroupType::Single => values = vec![item],
                    ToggleGroupType::Multiple => values.push(item),
                }
            }
            (group.set)(values);
        })
        .app_class(move || {
            let variant = variant.map_or(ToggleVariant::Default, |value| value.get());
            let size = size.map_or(ToggleSize::Md, |value| value.get());
            let base = toggle_classes(variant, size, label.get().is_some());
            Some(cn([base.as_ref(), glow.rung().outline()]))
        })
        .child(dynamic(move || {
            icon.get().map(|name| {
                let icon_size = size.map_or(ToggleSize::Md, |value| value.get()).icon_size();
                pixel_icon()
                    .name(name)
                    .size(icon_size)
                    .tone(PixelIconTone::Inherit)
                    .into_element()
            })
        }))
        .child(dynamic(move || {
            label.get().map(|label| text(label).into_element())
        }))
        .child(props.children)
}

impl ToggleGroupElement {
    /// `.orientation(ToggleGroupOrientation::Vertical)`.
    pub fn vertical(self) -> Self {
        self.orientation(ToggleGroupOrientation::Vertical)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<ToggleGroup>();
    registry.register::<ToggleGroupItem>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{GROUP} {GROUP_HORIZONTAL} {GROUP_VERTICAL} {} {}",
            ToggleGroupSpacing::Tight.classes(),
            ToggleGroupSpacing::Spaced.classes()
        );
        let mut unknown = crate::cn::unknown_classes(&all);
        for variant in [ToggleVariant::Default, ToggleVariant::Outline] {
            for size in [
                ToggleSize::Xs,
                ToggleSize::Sm,
                ToggleSize::Md,
                ToggleSize::Lg,
            ] {
                for has_label in [false, true] {
                    let item = toggle_classes(variant, size, has_label);
                    unknown.extend(crate::cn::unknown_classes(item.as_ref()));
                }
            }
        }
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
