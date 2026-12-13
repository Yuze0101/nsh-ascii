//! A square system-menu trigger on `nsh/base`'s native menu button.

use nsh_base::menu_button as base_menu_button;
use nsh_core::prelude::*;

const TRIGGER: &str = "inline-flex h-9 w-fit cursor-pointer items-center justify-center gap-2 \
    border-2 border-foreground bg-background px-3 font-mono text-xs font-bold \
    text-foreground hover:bg-foreground hover:text-background \
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring \
    disabled:pointer-events-none disabled:border-border disabled:bg-muted \
    disabled:text-muted-foreground disabled:opacity-100";
const MARK: &str = "text-[11px] text-muted-foreground";

pub use nsh_base::MenuButtonItem;

/// Props for [`MenuButton`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MenuButtonProps {
    /// The system menu's rows, including nested submenu data.
    #[prop(default)]
    pub items: Prop<Vec<MenuButtonItem>>,
    /// Visible trigger label, `Menu` by default.
    pub label: Prop<Option<SharedString>>,
    /// Native menu title where the platform shows one.
    pub title: Prop<Option<SharedString>>,
    /// Makes the trigger inert.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Spoken name for the native button.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Description of what the menu does.
    pub accessibility_hint: Prop<Option<SharedString>>,
    /// Extra trigger content after the ASCII label.
    pub children: Prop<Children>,
}

/// Events emitted by [`MenuButton`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum MenuButtonEvent {
    /// The user chose the item with this identifier.
    #[args(id)]
    Select(SharedString),
}

/// A data-driven button that opens the platform's native menu.
#[component]
pub fn MenuButton(props: MenuButtonProps, cx: Scope<MenuButtonEvent>) -> impl IntoElement {
    let label = props.label;
    let accessibility_label = props.accessibility_label;
    let trigger = view()
        .app_class(Some(SharedString::from(TRIGGER)))
        .child(text(move || {
            format!(
                "[ {} ]",
                label.get().unwrap_or_else(|| SharedString::from("Menu"))
            )
        }))
        .child(
            text("[v]")
                .app_class(Some(SharedString::from(MARK)))
                .accessibility_elements_hidden(true),
        )
        .child(props.children);
    base_menu_button()
        .app_class(Some(SharedString::from("w-fit self-start")))
        .items(props.items)
        .title(props.title)
        .disabled(props.disabled)
        .accessibility_label(move || accessibility_label.get().or_else(|| label.get()))
        .accessibility_hint(props.accessibility_hint)
        .on_select(move |id: &SharedString| {
            cx.emit(MenuButtonEvent::Select(id.clone()));
        })
        .child(trigger)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<MenuButton>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{TRIGGER} {MARK}");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
