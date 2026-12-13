//! Dense structured list rows.

use nsh_core::prelude::*;

use crate::cn::cn;

const GROUP: &str = "flex flex-col";
const ITEM: &str =
    "flex flex-row items-center gap-3 border-b border-border bg-background px-3 py-2.5";
const ITEM_SELECTED: &str = "bg-muted";
const ITEM_DISABLED: &str = "opacity-40";
const MEDIA: &str = "flex size-9 shrink-0 items-center justify-center border-2 border-foreground bg-background font-mono text-xs font-bold";
const CONTENT: &str = "flex min-w-0 flex-1 flex-col gap-1";
const TITLE: &str = "font-mono text-xs font-bold text-foreground";
const DESCRIPTION: &str = "font-mono text-xs leading-relaxed text-muted-foreground";
const ACTIONS: &str = "flex shrink-0 flex-row items-center gap-2";
const SEPARATOR: &str = "h-px w-full bg-border";
const HEADER: &str = "flex flex-row items-center gap-2 text-[11px] font-bold uppercase \
    tracking-widest text-muted-foreground";
const FOOTER: &str = "flex flex-row flex-wrap items-center gap-2 pt-1";

/// Props for [`Item`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ItemProps {
    /// Draws the selected row state.
    #[prop(default)]
    pub selected: Prop<bool>,
    /// Dims the row and marks it unavailable for interaction styling.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// The row's media, content and actions.
    pub children: Prop<Children>,
}

/// Props for content-only item parts.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ItemPartProps {
    /// The part's content.
    pub children: Prop<Children>,
}

/// Props for [`ItemTitle`] and [`ItemDescription`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ItemTextProps {
    /// Text content.
    pub text: Prop<Option<SharedString>>,
    /// Additional content.
    pub children: Prop<Children>,
}

/// A list of structured rows.
#[component]
pub fn ItemGroup(props: ItemPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .role(AccessibilityRole::List)
        .app_class(Some(SharedString::from(GROUP)))
        .child(props.children)
}

/// One structured row.
#[component]
pub fn Item(props: ItemProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .role(AccessibilityRole::Group)
        .app_class(move || {
            Some(cn([
                ITEM,
                if props.selected.get() {
                    ITEM_SELECTED
                } else {
                    ""
                },
                if props.disabled.get() {
                    ITEM_DISABLED
                } else {
                    ""
                },
            ]))
        })
        .child(props.children)
}

/// A square leading media slot.
#[component]
pub fn ItemMedia(props: ItemPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(MEDIA)))
        .child(props.children)
}

/// The row's text content.
#[component]
pub fn ItemContent(props: ItemPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(CONTENT)))
        .child(props.children)
}

/// The row's primary text.
#[component]
pub fn ItemTitle(props: ItemTextProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.text;
    view()
        .app_class(Some(SharedString::from(TITLE)))
        .child(dynamic(move || {
            label.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

/// The row's secondary text.
#[component]
pub fn ItemDescription(props: ItemTextProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.text;
    view()
        .app_class(Some(SharedString::from(DESCRIPTION)))
        .child(dynamic(move || {
            label.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

/// Trailing actions.
#[component]
pub fn ItemActions(props: ItemPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(ACTIONS)))
        .child(props.children)
}

/// A divider between rows.
#[component]
pub fn ItemSeparator(_props: ItemPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(SEPARATOR)))
}

/// A heading above a row or group of rows.
#[component]
pub fn ItemHeader(props: ItemPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(HEADER)))
        .child(props.children)
}

/// Secondary metadata below a row's content.
#[component]
pub fn ItemFooter(props: ItemPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(FOOTER)))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<ItemGroup>();
    registry.register::<Item>();
    registry.register::<ItemMedia>();
    registry.register::<ItemContent>();
    registry.register::<ItemTitle>();
    registry.register::<ItemDescription>();
    registry.register::<ItemActions>();
    registry.register::<ItemSeparator>();
    registry.register::<ItemHeader>();
    registry.register::<ItemFooter>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{GROUP} {ITEM} {ITEM_SELECTED} {ITEM_DISABLED} {MEDIA} {CONTENT} {TITLE} {DESCRIPTION} {ACTIONS} {SEPARATOR} {HEADER} {FOOTER}"
        );
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
