//! A searchable ASCII combobox on `nsh/base`.

use nsh_base::{ComboboxEvent as BaseComboboxEvent, SelectEntry, SelectItem};
use nsh_core::prelude::*;

use crate::cn::cn;

const ROOT: &str = "flex h-10 w-full flex-row items-center border-2 border-foreground \
    bg-background px-2 font-mono text-xs text-foreground focus-within:border-ring \
    focus-within:ring-2 focus-within:ring-ring";
const INPUT: &str = "h-8 w-full flex-1 border-0 bg-transparent px-1 font-mono text-xs \
    font-bold uppercase tracking-wider text-foreground outline-none \
    placeholder:text-muted-foreground";
const BUTTON: &str = "flex h-8 w-8 shrink-0 items-center justify-center border-0 \
    bg-transparent font-mono text-xs font-bold text-muted-foreground hover:text-foreground";
const CONTENT: &str = "border-2 border-foreground bg-background font-mono";
const LIST: &str = "p-1";
const ITEM: &str = "flex w-full cursor-default flex-row items-center gap-2 px-2 py-1.5 \
    font-mono text-xs font-bold uppercase tracking-wider hover:bg-foreground \
    hover:text-background focus:bg-foreground focus:text-background selected:bg-accent \
    disabled:opacity-40";
const GROUP: &str = "px-2 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest \
    text-muted-foreground";
const EMPTY: &str = "px-3 py-4 text-center font-mono text-xs uppercase tracking-wider \
    text-muted-foreground";
const MARK: &str = "shrink-0 flex-row items-center whitespace-nowrap text-accent-foreground";
const SELECTED: &str = "max-w-36 shrink-0 truncate font-mono text-[10px] font-bold \
    uppercase tracking-wider text-muted-foreground";
const DISABLED: &str = "border-border bg-muted text-muted-foreground";

/// Props for [`Combobox`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ComboboxProps {
    /// Options.
    #[prop(default)]
    pub items: Prop<Vec<SelectItem>>,
    /// Allows more than one value.
    #[prop(default)]
    pub multiple: Prop<bool>,
    /// Controlled selected values.
    pub value: Prop<Option<Vec<SharedString>>>,
    /// Initial values when uncontrolled.
    #[prop(default)]
    pub default_value: Prop<Vec<SharedString>>,
    /// Placeholder while empty.
    pub placeholder: Prop<Option<SharedString>>,
    /// Controlled query.
    pub query: Prop<Option<SharedString>>,
    /// Initial query.
    pub default_query: Prop<Option<SharedString>>,
    /// Text shown when no option matches.
    pub empty: Prop<Option<SharedString>>,
    /// Blocks interaction.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Extra popup classes.
    pub content_class: Prop<Option<SharedString>>,
    /// Spoken label.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// Events emitted by [`Combobox`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum ComboboxEvents {
    /// The selected values changed.
    #[args(value)]
    ValueChange(Vec<SharedString>),
    /// The query changed.
    #[args(query)]
    QueryChange(SharedString),
    /// The list opened or closed.
    #[args(open)]
    OpenChange(bool),
}

/// An input that filters an option list.
#[component]
pub fn Combobox(props: ComboboxProps, cx: Scope<ComboboxEvents>) -> impl IntoElement {
    let own = signal(props.default_value.get_untracked());
    let current = computed(move || props.value.get().unwrap_or_else(|| own.get()));
    let selected_titles = computed(move || {
        let values = current.get();
        props.items.with(|items| {
            values
                .iter()
                .filter_map(|value| items.iter().find(|item| item.value == *value))
                .map(|item| item.title.clone())
                .collect::<Vec<_>>()
        })
    });
    let empty = props.empty;
    let extra = props.content_class;
    nsh_base::combobox()
        .app_class(move || Some(cn([ROOT, if props.disabled.get() { DISABLED } else { "" }])))
        .items(props.items)
        .multiple(props.multiple)
        .value(move || Some(current.get()))
        .placeholder(move || {
            if props.multiple.get() && !current.get().is_empty() {
                None
            } else {
                props.placeholder.get()
            }
        })
        .query(props.query)
        .default_query(props.default_query)
        .disabled(props.disabled)
        .accessibility_label(props.accessibility_label)
        .input_class(INPUT)
        .popup_class(move || Some(cn([CONTENT, extra.get().as_deref().unwrap_or("")])))
        .list_class(LIST)
        .item_class(ITEM)
        .group_class(GROUP)
        .prefix(dynamic(move || {
            if !props.multiple.get() {
                return None;
            }
            let titles = selected_titles.get();
            if titles.is_empty() {
                return None;
            }
            let summary = if titles.len() == 1 {
                titles[0].to_string()
            } else {
                format!("{} +{}", titles[0], titles.len() - 1)
            };
            Some(
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(text(summary).app_class(Some(SharedString::from(SELECTED))))
                    .into_element(),
            )
        }))
        .render_item(move |entry: &SelectEntry| {
            let value = entry.value.clone();
            view()
                .flex_row()
                .items_center()
                .gap_2()
                .child(
                    text(move || {
                        if current.get().contains(&value) {
                            "[x]"
                        } else {
                            "[ ]"
                        }
                    })
                    .app_class(Some(SharedString::from(MARK)))
                    .accessibility_elements_hidden(true),
                )
                .child(text(entry.title.clone()))
        })
        .empty(dynamic(move || {
            empty.get().map(|text_value| {
                text(text_value)
                    .app_class(Some(SharedString::from(EMPTY)))
                    .into_element()
            })
        }))
        .trigger_button(
            view()
                .app_class(Some(SharedString::from(BUTTON)))
                .child(text("[v]")),
        )
        .on_change(move |next: &Vec<SharedString>| {
            if props.value.get_untracked().is_none() {
                own.set(next.clone());
            }
            cx.emit(ComboboxEvents::ValueChange(next.clone()));
        })
        .on_query_change(move |query: &SharedString| {
            cx.emit(ComboboxEvents::QueryChange(query.clone()));
        })
        .on_open_change(move |event: &BaseComboboxEvent| {
            if let BaseComboboxEvent::OpenChange(open, _) = event {
                cx.emit(ComboboxEvents::OpenChange(*open));
            }
        })
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Combobox>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = [
            ROOT, INPUT, BUTTON, CONTENT, LIST, ITEM, GROUP, EMPTY, MARK, SELECTED, DISABLED,
        ]
        .join(" ");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
