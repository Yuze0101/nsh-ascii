//! A searchable ASCII command palette on `nsh/base`, with the parts its rows and
//! headings are drawn from.
//!
//! `Command` draws the palette, filtered and keyboard-driven by `nsh/base`. Its rows are
//! the `renderItem` prop's or the default `CommandRow`; its section headings are
//! `renderGroup`'s or `CommandHeading`; and `CommandEmpty` is what it shows while nothing
//! matches.

use nsh_base::{CommandEntry, CommandGroup, CommandItem};
use nsh_core::prelude::*;

use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};

use crate::ui::kbd::kbd;

const ROOT: &str = "flex w-full flex-col overflow-hidden border border-border \
    bg-popover font-mono text-popover-foreground";
const SEARCH_BAR: &str = "flex h-11 flex-row items-center gap-2 border-b border-border px-3";
const SEARCH: &str = "h-9 flex-1 border-0 bg-transparent font-mono text-sm text-foreground \
    outline-none placeholder:text-muted-foreground";
const LIST: &str = "max-h-[320px] p-1";
const ITEM: &str = "flex w-full cursor-default flex-row items-center gap-2 px-2 py-2 \
    font-mono text-xs font-bold hover:bg-secondary \
    hover:text-foreground focus:bg-secondary focus:text-foreground \
    checked:bg-accent checked:text-accent-foreground \
    disabled:opacity-40";
const GROUP: &str = "px-2 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest \
    text-muted-foreground";
const SEPARATOR: &str = "my-1 h-px bg-border";
const SHORTCUT: &str = "ml-auto font-mono text-[11px] font-bold opacity-70";
const EMPTY: &str = "block px-3 py-8 text-center font-mono text-xs text-muted-foreground";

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
    /// Draws a row instead of the default [`CommandRow`].
    pub render_item: Prop<Option<Renderer<CommandEntry>>>,
    /// Draws a section heading instead of the default [`CommandHeading`].
    pub render_group: Prop<Option<Renderer<CommandGroup>>>,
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
    let render_item = props.render_item;
    let render_group = props.render_group;
    nsh_base::command()
        .app_class(Some(SharedString::from(ROOT)))
        .items(items)
        .query(props.query)
        .default_query(props.default_query)
        .placeholder(props.placeholder)
        .auto_focus(props.auto_focus)
        .accessibility_label(props.accessibility_label)
        .search_bar_class(SEARCH_BAR)
        .search_prefix(pixel_icon_inline(
            "search",
            PixelIconSize::Sm,
            PixelIconTone::Muted,
        ))
        .search_class(SEARCH)
        .list_class(LIST)
        .item_class(ITEM)
        .group_class(GROUP)
        .separator_class(SEPARATOR)
        .render_item(move |entry: &CommandEntry| {
            if let Some(render) = render_item.get() {
                return render
                    .render(entry.id.clone(), entry.clone())
                    .into_element();
            }
            command_row_of(entry)
        })
        .render_group(move |group: &CommandGroup| {
            if let Some(render) = render_group.get() {
                return render
                    .render(group.heading.clone(), group.clone())
                    .into_element();
            }
            text(group.heading.clone())
                .app_class(Some(SharedString::from(GROUP)))
                .into_element()
        })
        .empty(dynamic(move || {
            empty.get().map(|value| {
                view()
                    .app_class(Some(SharedString::from(EMPTY)))
                    .child(text(value))
                    .into_element()
            })
        }))
        .on_select(move |id: &SharedString| cx.emit(CommandEvents::Select(id.clone())))
        .on_query_change(move |query: &SharedString| {
            cx.emit(CommandEvents::QueryChange(query.clone()))
        })
        .on_cancel(move || cx.emit(CommandEvents::Cancel))
}

/// The default row of a [`Command`]: a `>` marker, the label, and the shortcut's
/// keys.
fn command_row_of(entry: &CommandEntry) -> AnyElement {
    let label = entry.label.clone();
    let shortcut = entry.shortcut_label.clone();
    view()
        .flex_row()
        .items_center()
        .gap_2()
        .child(pixel_icon_inline(
            "chevron-right",
            PixelIconSize::Xs,
            PixelIconTone::Muted,
        ))
        .child(text(label))
        .child(shortcut.map(|keys| {
            text(keys)
                .app_class(Some(SharedString::from(SHORTCUT)))
                .into_element()
        }))
        .into_element()
}

/// Props for [`CommandRow`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandRowProps {
    /// The entry the palette hands `renderItem`.
    pub entry: Prop<CommandEntry>,
    /// Drawn before the label.
    pub lead: Prop<Option<Slot>>,
    /// A second line under the label.
    pub detail: Prop<Option<SharedString>>,
    /// A trailing note, left of the shortcut.
    pub note: Prop<Option<SharedString>>,
}

/// A row of the palette, as `renderItem` draws it by default: an optional
/// `lead`, the label, a `detail` under it, a `note`, the shortcut's keys and
/// a check for the item in effect.
#[component]
pub fn CommandRow(props: CommandRowProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let lead = props.lead;
    let entry = props.entry;
    let detail = props.detail;
    let note = props.note;
    let label = entry.with(|entry| entry.label.clone());
    let shortcut = entry.with(|entry| entry.shortcut_label.clone());
    let checked = entry.with(|entry| entry.checked);
    view()
        .flex_row()
        .items_center()
        .gap_2()
        .slot(lead.get_untracked(), |lead| lead)
        .child(
            view()
                .flex_col()
                .flex_1()
                .child(text(label))
                .child(dynamic(move || {
                    detail.get().map(|value| {
                        text(value)
                            .app_class(Some(SharedString::from("text-muted-foreground")))
                            .into_element()
                    })
                })),
        )
        .child(dynamic(move || {
            note.get().map(|value| {
                text(value)
                    .app_class(Some(SharedString::from("text-muted-foreground")))
                    .into_element()
            })
        }))
        .child(dynamic(move || {
            shortcut
                .clone()
                .map(|keys| kbd().label(keys).into_element())
        }))
        .child(dynamic(move || {
            checked.then(|| pixel_icon_inline("check", PixelIconSize::Xs, PixelIconTone::Primary))
        }))
}

/// Props for [`CommandHeading`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandHeadingProps {
    /// The group the palette hands `renderGroup`.
    pub group: Prop<CommandGroup>,
}

/// A section's heading, in small capitals.
#[component]
pub fn CommandHeading(props: CommandHeadingProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let heading = props.group.with(|group| group.heading.clone());
    text(move || heading.to_uppercase()).app_class(Some(SharedString::from(GROUP)))
}

/// Props for [`CommandEmpty`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandEmptyProps {
    /// The message while nothing matches.
    pub label: Prop<Option<SharedString>>,
}

/// What the palette shows while no item matches.
#[component]
pub fn CommandEmpty(props: CommandEmptyProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    text(move || label.get().unwrap_or_default()).app_class(Some(SharedString::from(EMPTY)))
}

/// Props for [`CommandShortcut`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CommandShortcutProps {
    /// Keystroke text.
    pub keys: Prop<SharedString>,
}

/// A presentational command shortcut: a key cap naming the keystroke.
#[component]
pub fn CommandShortcut(props: CommandShortcutProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    kbd().label(props.keys.get_untracked())
}

/// Props for [`CommandSeparator`].
#[derive(Debug, Clone, Copy, PartialEq, Props)]
pub struct CommandSeparatorProps {}

/// A presentational rule between two sections.
#[component]
pub fn CommandSeparator(_props: CommandSeparatorProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view().app_class(Some(SharedString::from(SEPARATOR)))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Command>();
    registry.register::<CommandRow>();
    registry.register::<CommandHeading>();
    registry.register::<CommandEmpty>();
    registry.register::<CommandShortcut>();
    registry.register::<CommandSeparator>();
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
