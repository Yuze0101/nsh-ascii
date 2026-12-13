//! A nested ASCII menu on `nsh/base`'s native submenu behavior.

use nsh_base::{OpenChangeReason, SubmenuEvent as BaseSubmenuEvent, submenu as base_submenu};
use nsh_core::prelude::*;

use super::common::{self, MenuItemVariant};

const ARROW: &str = "ml-auto font-mono text-xs text-muted-foreground";

/// Props for [`Submenu`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SubmenuProps {
    /// Controlled open state.
    pub open: Prop<Option<bool>>,
    /// The visible row that opens the submenu.
    pub trigger: Prop<Option<Slot>>,
    /// Label used by the built-in ASCII trigger.
    pub label: Prop<Option<SharedString>>,
    /// Space between the parent menu and this popup.
    #[prop(default)]
    pub offset: Prop<Points>,
    /// Prevents opening.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// The row that returns from a sheet presentation.
    pub back: Prop<Option<Slot>>,
    /// Rows and nested submenus.
    #[prop(lazy)]
    pub children: Prop<Children>,
}

/// Events emitted by [`Submenu`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum SubmenuEvent {
    /// The user opened or closed the submenu.
    #[args(open, reason)]
    OpenChange(bool, OpenChangeReason),
}

/// A nested menu for a base-backed menu context.
#[component]
pub fn Submenu(props: SubmenuProps, cx: Scope<SubmenuEvent>) -> impl IntoElement {
    let trigger = if props.trigger.get_untracked().is_some() {
        props.trigger.place(|slot| slot).into_element()
    } else {
        let label = props.label;
        view()
            .app_class(Some(common::item_classes(false, MenuItemVariant::Default)))
            .child(dynamic(move || {
                label
                    .get()
                    .or_else(|| Some(SharedString::from("MORE")))
                    .map(|label| text(label).into_element())
            }))
            .child(
                text(">")
                    .app_class(Some(SharedString::from(ARROW)))
                    .accessibility_elements_hidden(true),
            )
            .into_element()
    };
    let mut submenu = base_submenu()
        .open(props.open)
        .disabled(props.disabled)
        .offset(props.offset)
        .trigger(trigger)
        .on_open_change(move |event: &BaseSubmenuEvent| {
            let BaseSubmenuEvent::OpenChange(open, reason) = event;
            cx.emit(SubmenuEvent::OpenChange(*open, *reason));
        });
    if props.back.get_untracked().is_some() {
        submenu = submenu.back(props.back.place(|slot| slot));
    }
    submenu.child(common::items_view(props.children))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Submenu>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{} {ARROW}", common::all_classes());
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
