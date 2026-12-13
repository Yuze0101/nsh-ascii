//! A native application menu bar with terminal-style defaults.

use nsh_core::prelude::*;

use crate::cn::cn;

const TITLE: &str = "px-3 py-1.5 font-mono text-xs font-bold \
    text-foreground hover:bg-foreground hover:text-background aria-expanded:bg-foreground \
    aria-expanded:text-background";
const POPUP: &str = "border-2 border-foreground bg-popover font-mono text-popover-foreground";
const ITEM: &str = "flex w-full cursor-default flex-row items-center gap-2 px-2 py-1.5 pl-6 \
    font-mono text-xs font-bold hover:bg-foreground hover:text-background \
    focus:bg-foreground focus:text-background disabled:pointer-events-none disabled:opacity-40";
const SHORTCUT: &str =
    "ml-auto font-mono text-[11px] font-bold tracking-wider text-muted-foreground";
const CHECK: &str = "w-5 shrink-0 whitespace-nowrap";
const SEPARATOR: &str = "my-1 h-px bg-border";

/// Props for [`ApplicationMenuBar`], matching `nsh_base::MenuBar`.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ApplicationMenuBarProps {
    /// Classes for each menu title.
    pub title_class: Prop<Option<SharedString>>,
    /// Classes for popup surfaces.
    pub popup_class: Prop<Option<SharedString>>,
    /// Classes for action and submenu rows.
    pub item_class: Prop<Option<SharedString>>,
    /// Classes for shortcut text.
    pub shortcut_class: Prop<Option<SharedString>>,
    /// Classes for check marks.
    pub check_class: Prop<Option<SharedString>>,
    /// Classes for separators.
    pub separator_class: Prop<Option<SharedString>>,
}

/// The platform application menu, drawn as an ASCII-styled menu bar where the
/// system does not provide one. This wraps `nsh_base::MenuBar`, so menu data,
/// roles, shortcuts and native item actions stay with the platform.
#[component]
pub fn ApplicationMenuBar(props: ApplicationMenuBarProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let title = props.title_class;
    let popup = props.popup_class;
    let item = props.item_class;
    let shortcut = props.shortcut_class;
    let check = props.check_class;
    let separator = props.separator_class;
    nsh_base::menu_bar()
        .title_class(move || Some(with_default(TITLE, title.get())))
        .popup_class(move || Some(with_default(POPUP, popup.get())))
        .item_class(move || Some(with_default(ITEM, item.get())))
        .shortcut_class(move || Some(with_default(SHORTCUT, shortcut.get())))
        .check_class(move || Some(with_default(CHECK, check.get())))
        .separator_class(move || Some(with_default(SEPARATOR, separator.get())))
}

fn with_default(default: &str, extra: Option<SharedString>) -> SharedString {
    cn([default, extra.as_deref().unwrap_or("")])
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<ApplicationMenuBar>();
}

#[cfg(test)]
mod tests {
    use super::*;
    use nsh_core::element::Registry;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = cn([TITLE, POPUP, ITEM, SHORTCUT, CHECK, SEPARATOR]);
        let unknown = crate::cn::unknown_classes(all.as_ref());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }

    #[test]
    fn application_menu_bar_is_registered() {
        let mut registry = Registry::ui_set("nsh-ascii");
        super::super::register(&mut registry);
        let spec = registry
            .specs()
            .into_iter()
            .find(|spec| spec.export == "ApplicationMenuBar")
            .expect("ApplicationMenuBar is registered");
        for prop in [
            "titleClass",
            "popupClass",
            "itemClass",
            "shortcutClass",
            "checkClass",
            "separatorClass",
        ] {
            assert!(
                spec.props.iter().any(|candidate| candidate.name == prop),
                "{prop} missing"
            );
        }
    }
}
