//! A searchable ASCII command palette on `nsh/base`.

use nsh_base::{CommandEntry, CommandItem};
use nsh_core::prelude::*;

const ROOT: &str = "flex w-full flex-col overflow-hidden border-2 border-foreground \
    bg-background font-mono text-foreground";
const SEARCH_BAR: &str = "flex h-11 flex-row items-center gap-2 border-b-2 border-foreground px-3";
const SEARCH: &str = "h-9 flex-1 border-0 bg-transparent font-mono text-sm text-foreground \
    outline-none placeholder:text-muted-foreground";
const LIST: &str = "max-h-[320px] p-1";
const ITEM: &str = "flex w-full cursor-default flex-row items-center gap-2 px-2 py-2 \
    font-mono text-xs font-bold uppercase tracking-wider hover:bg-foreground \
    hover:text-background focus:bg-foreground focus:text-background checked:bg-accent \
    disabled:opacity-40";
const GROUP: &str = "px-2 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest \
    text-muted-foreground";
const SEPARATOR: &str = "my-1 h-px bg-border";
const SHORTCUT: &str = "ml-auto font-mono text-[10px] font-bold opacity-70";
const EMPTY: &str = "px-3 py-8 text-center font-mono text-xs uppercase tracking-wider \
    text-muted-foreground";

/// Props for [`Command`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandProps {
    /// Commands.
    #[prop(default)]
    pub items: Prop<Vec<CommandItem>>,
    /// Controlled query.
    pub query: Prop<Option<SharedString>>,
    /// Initial query.
    pub default_query: Prop<Option<SharedString>>,
    /// Search placeholder.
    pub placeholder: Prop<Option<SharedString>>,
    /// Text while no item matches.
    pub empty: Prop<Option<SharedString>>,
    /// Focuses the search field.
    #[prop(default)]
    pub auto_focus: Prop<bool>,
    /// Spoken label.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// Events emitted by [`Command`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum CommandEvents {
    /// A command was chosen.
    #[args(id)]
    Select(SharedString),
    /// The query changed.
    #[args(query)]
    QueryChange(SharedString),
    /// Escape was pressed with an empty query.
    Cancel,
}

/// A command palette with native filtering and keyboard navigation.
#[component]
pub fn Command(props: CommandProps, cx: Scope<CommandEvents>) -> impl IntoElement {
    let items = props.items;
    let empty = props.empty;
    nsh_base::command()
        .app_class(Some(SharedString::from(ROOT)))
        .items(items)
        .query(props.query)
        .default_query(props.default_query)
        .placeholder(props.placeholder)
        .auto_focus(props.auto_focus)
        .accessibility_label(props.accessibility_label)
        .search_bar_class(SEARCH_BAR)
        .search_prefix(text(">").app_class(Some(SharedString::from(
            "font-mono text-sm font-bold text-foreground",
        ))))
        .search_class(SEARCH)
        .list_class(LIST)
        .item_class(ITEM)
        .group_class(GROUP)
        .separator_class(SEPARATOR)
        .render_item(move |entry: &CommandEntry| {
            let shortcut = items.with_untracked(|items| {
                items
                    .iter()
                    .find(|item| item.id == entry.id)
                    .and_then(|item| item.shortcut.clone())
            });
            view()
                .flex_row()
                .items_center()
                .gap_2()
                .child(text(">").app_class(Some(SharedString::from(
                    "font-mono text-xs font-bold text-foreground",
                ))))
                .child(text(entry.label.clone()))
                .child(dynamic(move || {
                    shortcut
                        .clone()
                        .map(|keys| text(keys).app_class(Some(SharedString::from(SHORTCUT))))
                }))
        })
        .empty(dynamic(move || {
            empty.get().map(|value| {
                text(value)
                    .app_class(Some(SharedString::from(EMPTY)))
                    .into_element()
            })
        }))
        .on_select(move |id: &SharedString| cx.emit(CommandEvents::Select(id.clone())))
        .on_query_change(move |query: &SharedString| {
            cx.emit(CommandEvents::QueryChange(query.clone()))
        })
        .on_cancel(move || cx.emit(CommandEvents::Cancel))
}

/// A presentational command shortcut.
#[component]
pub fn CommandShortcut(props: CommandShortcutProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    text(props.keys).app_class(Some(SharedString::from(SHORTCUT)))
}

/// Props for [`CommandShortcut`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandShortcutProps {
    /// Keystroke text.
    pub keys: Prop<SharedString>,
}

/// A presentational command section heading.
#[component]
pub fn CommandGroup(props: CommandGroupProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .flex_col()
        .child(
            props
                .heading
                .get()
                .map(|heading| text(heading).app_class(Some(SharedString::from(GROUP)))),
        )
        .child(props.children)
}

/// Props for [`CommandGroup`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandGroupProps {
    /// Optional heading.
    pub heading: Prop<Option<SharedString>>,
    /// Rows.
    pub children: Prop<Children>,
}

/// A presentational command separator.
#[component]
pub fn CommandSeparator(_props: CommandSeparatorProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view().app_class(Some(SharedString::from(SEPARATOR)))
}

/// Props for [`CommandSeparator`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandSeparatorProps {}

/// A presentational command group label.
#[component]
pub fn CommandLabel(props: CommandLabelProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    text(props.label).app_class(Some(SharedString::from(GROUP)))
}

/// Props for [`CommandLabel`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandLabelProps {
    /// Heading text.
    pub label: Prop<SharedString>,
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Command>();
    registry.register::<CommandShortcut>();
    registry.register::<CommandGroup>();
    registry.register::<CommandSeparator>();
    registry.register::<CommandLabel>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = [
            ROOT, SEARCH_BAR, SEARCH, LIST, ITEM, GROUP, SEPARATOR, SHORTCUT, EMPTY,
        ]
        .join(" ");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
