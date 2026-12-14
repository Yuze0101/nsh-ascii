//! An ASCII hierarchy on `nsh/base`'s tree behavior.

use nsh_base::{SelectValue, TreeEntry, TreeItem};
use nsh_core::prelude::*;

use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};

const ROOT: &str = "min-h-48 border border-border bg-card p-1 font-mono";
const ITEM: &str = "group flex w-full cursor-default flex-row items-center gap-2 px-2 py-1 \
    font-mono text-xs font-bold uppercase tracking-wider text-foreground \
    hover:bg-secondary hover:text-foreground focus:bg-secondary focus:text-foreground \
    selected:bg-accent selected:text-accent-foreground \
    disabled:pointer-events-none disabled:opacity-40";
const GUIDE: &str = "shrink-0 text-muted-foreground group-selected:text-accent-foreground";
const LABEL: &str = "min-w-0 flex-1 truncate";

/// Props for [`Tree`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TreeProps {
    /// The top-level items.
    #[prop(default)]
    pub items: Prop<Vec<TreeItem>>,
    /// Controlled expanded ids.
    pub expanded: Prop<Option<Vec<SharedString>>>,
    /// Initial expanded ids when uncontrolled.
    #[prop(default)]
    pub default_expanded: Prop<Vec<SharedString>>,
    /// Controlled selected id.
    pub selected: Prop<Option<SharedString>>,
    /// Initial selection when uncontrolled.
    pub default_selected: Prop<Option<SharedString>>,
    /// Animate row reflow when expanding or collapsing.
    #[prop(default)]
    pub reveal: Prop<bool>,
    /// Blocks interaction.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Extra classes for the scrolling row list.
    pub list_class: Prop<Option<SharedString>>,
    /// Draws an item row instead of the default ASCII row.
    pub render_item: Prop<Option<Renderer<TreeEntry>>>,
    /// Content above the rows, inside the scrolling region.
    pub header: Prop<Option<Slot>>,
    /// Shown instead of the rows while no item is visible.
    pub empty: Prop<Option<Slot>>,
    /// Spoken tree label.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// Events emitted by [`Tree`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum TreeEvent {
    /// The expanded ids changed.
    #[args(expanded)]
    ExpandedChange(Vec<SharedString>),
    /// The selected id changed.
    #[args(selected)]
    SelectedChange(SharedString),
    /// The item was activated.
    #[args(id)]
    Action(SharedString),
}

/// An expandable terminal hierarchy.
#[component]
pub fn Tree(props: TreeProps, cx: Scope<TreeEvent>) -> impl IntoElement {
    nsh_base::tree()
        .items(props.items)
        .expanded(props.expanded)
        .default_expanded(props.default_expanded)
        .selected(move || match props.selected.get() {
            Some(id) => SelectValue::Controlled(Some(id)),
            None => SelectValue::Uncontrolled,
        })
        .default_selected(props.default_selected)
        .reveal(props.reveal)
        .disabled(props.disabled)
        .accessibility_label(props.accessibility_label)
        .app_class(Some(SharedString::from(ROOT)))
        .list_class(props.list_class)
        .item_class(Some(SharedString::from(ITEM)))
        .header(props.header.place(|slot| slot))
        .empty(props.empty.place(|slot| slot))
        .render_item(move |entry: &TreeEntry| {
            if let Some(render) = props.render_item.get() {
                return render
                    .render(entry.id.clone(), entry.clone())
                    .into_element();
            }
            let branch = "├─";
            view()
                .flex_row()
                .items_center()
                .gap_2()
                .child(
                    text(format!("{}{}", "│  ".repeat(entry.depth as usize), branch))
                        .app_class(Some(SharedString::from(GUIDE))),
                )
                .child(if entry.folder {
                    pixel_icon_inline("folder", PixelIconSize::Xs, PixelIconTone::Primary)
                } else {
                    pixel_icon_inline("file", PixelIconSize::Xs, PixelIconTone::Muted)
                })
                .child(text(entry.label.clone()).app_class(Some(SharedString::from(LABEL))))
                .into_element()
        })
        .on_expanded_change(move |expanded: &Vec<SharedString>| {
            cx.emit(TreeEvent::ExpandedChange(expanded.clone()))
        })
        .on_selected_change(move |selected: &SharedString| {
            cx.emit(TreeEvent::SelectedChange(selected.clone()))
        })
        .on_action(move |id: &SharedString| cx.emit(TreeEvent::Action(id.clone())))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Tree>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = [ROOT, ITEM, GUIDE, LABEL].join(" ");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
