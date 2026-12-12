//! An ASCII select on `nsh/base`'s native option list.

use nsh_base::{SelectEntry, SelectEvent as BaseSelectEvent, SelectItem, SelectValue};
use nsh_core::prelude::*;

use crate::cn::cn;

const TRIGGER: &str = "flex h-10 w-full items-center justify-between gap-2 border-2 \
    border-foreground bg-background px-3 font-mono text-xs font-bold uppercase tracking-wider \
    text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 \
    focus-visible:ring-ring disabled:pointer-events-none disabled:border-border \
    disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100";
const INVALID: &str = "border-destructive focus-visible:ring-destructive";
const PLACEHOLDER: &str = "text-muted-foreground";
const CONTENT: &str = "border-2 border-foreground bg-background font-mono";
const LIST: &str = "p-1";
const ITEM: &str = "flex w-full cursor-default flex-row items-center gap-2 px-2 py-1.5 \
    font-mono text-xs font-bold uppercase tracking-wider hover:bg-foreground \
    hover:text-background focus:bg-foreground focus:text-background selected:bg-accent \
    disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground \
    disabled:opacity-100";
const GROUP: &str = "px-2 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest \
    text-muted-foreground";
const MARK: &str = "w-4 shrink-0 whitespace-nowrap";

/// Trigger size.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum SelectSize {
    /// Compact.
    Sm,
    /// Standard.
    #[default]
    Md,
    /// Prominent.
    Lg,
}

impl SelectSize {
    fn height(self) -> &'static str {
        match self {
            SelectSize::Sm => "h-8",
            SelectSize::Md => "h-10",
            SelectSize::Lg => "h-12",
        }
    }
}

fn trigger_classes(size: SelectSize, placeholder: bool, invalid: bool) -> SharedString {
    cn([
        TRIGGER,
        size.height(),
        if placeholder { PLACEHOLDER } else { "" },
        if invalid { INVALID } else { "" },
    ])
}

/// Props for [`Select`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SelectProps {
    /// Options.
    #[prop(default)]
    pub items: Prop<Vec<SelectItem>>,
    /// Controlled value.
    #[prop(default)]
    pub value: Prop<SelectValue>,
    /// Initial value when uncontrolled.
    pub default_value: Prop<Option<SharedString>>,
    /// Controlled open state.
    pub open: Prop<Option<bool>>,
    /// Open initially when uncontrolled.
    #[prop(default)]
    pub default_open: Prop<bool>,
    /// Shown while no value is selected.
    pub placeholder: Prop<Option<SharedString>>,
    /// Shows a search field above the options.
    #[prop(default)]
    pub searchable: Prop<bool>,
    /// The search field's placeholder.
    pub search_placeholder: Prop<Option<SharedString>>,
    /// Spoken label for the search field.
    pub search_accessibility_label: Prop<Option<SharedString>>,
    /// Controlled search query.
    pub query: Prop<Option<SharedString>>,
    /// Initial query when uncontrolled.
    pub default_query: Prop<Option<SharedString>>,
    /// Shows a clear control while an option is chosen.
    #[prop(default)]
    pub cleanable: Prop<bool>,
    /// Trigger size.
    #[prop(default)]
    pub size: Prop<SelectSize>,
    /// Blocks opening.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// The selected value fails validation.
    #[prop(default)]
    pub invalid: Prop<bool>,
    /// Extra popup classes.
    pub content_class: Prop<Option<SharedString>>,
    /// Side of the trigger the list opens on.
    #[prop(default = nsh_core::element::Placement::Bottom)]
    pub placement: Prop<nsh_core::element::Placement>,
    /// Alignment along that side.
    #[prop(default = nsh_core::element::Align::Start)]
    pub align: Prop<nsh_core::element::Align>,
    /// Gap between the trigger and the list.
    #[prop(default)]
    pub offset: Prop<Points>,
    /// Distance kept from the safe area's edges.
    #[prop(default)]
    pub margin: Prop<Points>,
    /// Open the list over the trigger rather than beside it.
    pub cover: Prop<Option<bool>>,
    /// Shown while no option matches.
    pub empty: Prop<Option<Slot>>,
    /// Draws an option row instead of the default ASCII row.
    pub render_item: Prop<Option<Renderer<SelectEntry>>>,
    /// Spoken label.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// Events emitted by [`Select`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum SelectEvents {
    /// The selected value changed.
    #[args(value)]
    ValueChange(Option<SharedString>),
    /// The list opened or closed.
    #[args(open)]
    OpenChange(bool),
    /// The search query changed.
    #[args(query)]
    QueryChange(SharedString),
}

/// A single-choice field with an ASCII trigger and rows.
#[component]
pub fn Select(props: SelectProps, cx: Scope<SelectEvents>) -> impl IntoElement {
    let own = signal(props.default_value.get_untracked());
    let current = computed(move || match props.value.get() {
        SelectValue::Uncontrolled => own.get(),
        SelectValue::Controlled(value) => value,
    });
    let items = props.items;
    let title = computed(move || {
        let value = current.get()?;
        items.with(|items| {
            items
                .iter()
                .find(|item| item.value == value)
                .map(|item| item.title.clone())
        })
    });
    let extra = props.content_class;
    view().app_class(Some(SharedString::from("w-fit"))).child(
        nsh_base::select()
            .items(items)
            .value(move || SelectValue::Controlled(current.get()))
            .open(props.open)
            .default_open(props.default_open)
            .placeholder(props.placeholder)
            .searchable(props.searchable)
            .search_placeholder(props.search_placeholder)
            .search_accessibility_label(props.search_accessibility_label)
            .query(props.query)
            .default_query(props.default_query)
            .cleanable(props.cleanable)
            .disabled(props.disabled)
            .placement(props.placement)
            .align(props.align)
            .offset(props.offset)
            .margin(props.margin)
            .cover(props.cover)
            .empty(props.empty.place(|slot| slot))
            .accessibility_label(props.accessibility_label)
            .popup_class(move || Some(cn([CONTENT, extra.get().as_deref().unwrap_or("")])))
            .list_class(LIST)
            .item_class(ITEM)
            .group_class(GROUP)
            .render_item(move |entry: &SelectEntry| {
                if let Some(render) = props.render_item.get() {
                    return render
                        .render(entry.value.clone(), entry.clone())
                        .into_element();
                }
                let selected = current.get_untracked().as_ref() == Some(&entry.value);
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(
                        text(if selected { "[v]" } else { "   " })
                            .app_class(Some(SharedString::from(MARK))),
                    )
                    .child(text(entry.title.clone()))
                    .into_element()
            })
            .on_change(move |next: &Option<SharedString>| {
                if props.value.get_untracked() == SelectValue::Uncontrolled {
                    own.set(next.clone());
                }
                cx.emit(SelectEvents::ValueChange(next.clone()));
            })
            .on_open_change(move |event: &BaseSelectEvent| {
                if let BaseSelectEvent::OpenChange(open, _) = event {
                    cx.emit(SelectEvents::OpenChange(*open));
                }
            })
            .on_query_change(move |query: &SharedString| {
                cx.emit(SelectEvents::QueryChange(query.clone()))
            })
            .trigger(
                view()
                    .app_class(move || {
                        Some(trigger_classes(
                            props.size.get(),
                            title.get().is_none(),
                            props.invalid.get(),
                        ))
                    })
                    .child(
                        text(move || {
                            title
                                .get()
                                .or_else(|| props.placeholder.get())
                                .unwrap_or_default()
                        })
                        .app_class(Some(SharedString::from("truncate"))),
                    )
                    .child(
                        text("[v]")
                            .app_class(Some(SharedString::from("shrink-0 text-muted-foreground"))),
                    ),
            ),
    )
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Select>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let mut all = vec![CONTENT, LIST, ITEM, GROUP, MARK, "w-fit", "truncate"]
            .into_iter()
            .map(str::to_owned)
            .collect::<Vec<_>>();
        for size in [SelectSize::Sm, SelectSize::Md, SelectSize::Lg] {
            for placeholder in [false, true] {
                for invalid in [false, true] {
                    all.push(trigger_classes(size, placeholder, invalid).to_string());
                }
            }
        }
        let all = all.join(" ");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
