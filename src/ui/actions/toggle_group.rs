//! Single and multiple pressed-state groups on `nsh/base` behavior.

use nsh_core::geometry::Axis;
use nsh_core::prelude::*;

use crate::cn::cn;

const GROUP: &str = "flex w-fit items-center";
const GROUP_HORIZONTAL: &str = "flex-row gap-1";
const GROUP_VERTICAL: &str = "flex-col gap-1";
const GROUP_SPACED: &str = "gap-2";
const ITEM: &str = "inline-flex h-9 w-fit shrink-0 cursor-pointer items-center justify-center gap-2 \
    rounded-none border-2 px-3 font-mono text-xs font-bold uppercase tracking-wider \
    transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring \
    disabled:opacity-40 aria-pressed:border-foreground aria-pressed:bg-foreground \
    aria-pressed:text-background border-foreground bg-background text-foreground";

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
    size: Prop<ToggleGroupSize>,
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
    /// Item size.
    #[prop(default)]
    pub size: Prop<ToggleGroupSize>,
    /// Space between items.
    #[prop(default)]
    pub spacing: Prop<ToggleGroupSpacing>,
    /// The items.
    pub children: Prop<Children>,
}

/// The size of a [`ToggleGroup`] item.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ToggleGroupSize {
    /// Compact.
    Sm,
    /// Standard.
    #[default]
    Md,
    /// Prominent.
    Lg,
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
                if props.spacing.get() == ToggleGroupSpacing::Spaced {
                    GROUP_SPACED
                } else {
                    ""
                },
            ]))
        })
        .child(props.children)
}

/// Props for [`ToggleGroupItem`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ToggleGroupItemProps {
    /// The value this item contributes.
    pub value: Prop<SharedString>,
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
    let label = props.label;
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
            let size = match size.map(|value| value.get()) {
                Some(ToggleGroupSize::Sm) => "h-7 text-[11px]",
                Some(ToggleGroupSize::Lg) => "h-11 text-sm",
                _ => "",
            };
            Some(SharedString::from(format!("{ITEM} {size}")))
        })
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
        let all = format!("{GROUP} {GROUP_HORIZONTAL} {GROUP_VERTICAL} {ITEM}");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
