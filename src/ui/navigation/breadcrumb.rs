//! ASCII breadcrumb navigation.

use nsh_core::prelude::*;

use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};

const ROOT: &str = "flex";
const LIST: &str = "flex flex-row flex-wrap items-center gap-2 font-mono text-xs";
const ITEM: &str = "inline-flex items-center gap-2";
const LINK: &str = "cursor-pointer font-mono text-xs text-muted-foreground transition \
    hover:text-foreground hover:underline focus-visible:outline-none \
    focus-visible:ring-2 focus-visible:ring-ring";
const PAGE: &str = "font-mono text-xs font-bold text-foreground";
const SEPARATOR: &str = "font-mono text-xs text-muted-foreground";
const ELLIPSIS: &str = "font-mono text-xs text-muted-foreground";

/// Props shared by breadcrumb containers.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct BreadcrumbPartProps {
    /// Nested content.
    pub children: Prop<Children>,
}

/// A navigation landmark.
#[component]
pub fn Breadcrumb(props: BreadcrumbPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .role(AccessibilityRole::Navigation)
        .label("Breadcrumb")
        .app_class(Some(SharedString::from(ROOT)))
        .child(props.children)
}

/// The ordered trail.
#[component]
pub fn BreadcrumbList(props: BreadcrumbPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .role(AccessibilityRole::List)
        .app_class(Some(SharedString::from(LIST)))
        .child(props.children)
}

/// One trail item.
#[component]
pub fn BreadcrumbItem(props: BreadcrumbPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(ITEM)))
        .child(props.children)
}

/// Props for [`BreadcrumbLink`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct BreadcrumbLinkProps {
    /// Visible and spoken label.
    pub label: Prop<Option<SharedString>>,
    /// Destination.
    pub href: Prop<Option<SharedString>>,
    /// Content after the label.
    pub children: Prop<Children>,
}

/// Events emitted by [`BreadcrumbLink`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum BreadcrumbLinkEvent {
    /// The link was pressed.
    Press,
}

/// A clickable ancestor.
#[component]
pub fn BreadcrumbLink(
    props: BreadcrumbLinkProps,
    cx: Scope<BreadcrumbLinkEvent>,
) -> impl IntoElement {
    let label = props.label;
    nsh_base::link()
        .href(props.href)
        .accessibility_label(move || label.get())
        .app_class(Some(SharedString::from(LINK)))
        .on_press(move || cx.emit(BreadcrumbLinkEvent::Press))
        .child(dynamic(move || {
            label.get().map(|label| text(label).into_element())
        }))
        .child(props.children)
}

/// Props for [`BreadcrumbPage`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct BreadcrumbPageProps {
    /// Current page label.
    pub label: Prop<Option<SharedString>>,
    /// Content after the label.
    pub children: Prop<Children>,
}

/// The current page at the end of the trail.
#[component]
pub fn BreadcrumbPage(props: BreadcrumbPageProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    view()
        .role(AccessibilityRole::Text)
        .label(move || label.get().unwrap_or_default())
        .app_class(Some(SharedString::from(PAGE)))
        .child(dynamic(move || {
            label.get().map(|label| text(label).into_element())
        }))
        .child(props.children)
}

/// Props for [`BreadcrumbSeparator`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct BreadcrumbSeparatorProps {
    /// ASCII separator; `/` by default.
    pub symbol: Prop<Option<SharedString>>,
}

/// A decorative separator between trail items.
#[component]
pub fn BreadcrumbSeparator(
    props: BreadcrumbSeparatorProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(SEPARATOR)))
        .child(dynamic(move || {
            Some(match props.symbol.get() {
                Some(sym) => text(sym).into_element(),
                None => pixel_icon_inline("chevron-right", PixelIconSize::Xs, PixelIconTone::Muted),
            })
        }))
}

impl BreadcrumbSeparatorElement {
    /// `.symbol("::")`.
    pub fn with_symbol(self, symbol: impl Into<SharedString>) -> Self {
        self.symbol(Some(symbol.into()))
    }
}

/// A collapsed middle segment in a long breadcrumb trail.
#[component]
pub fn BreadcrumbEllipsis(_props: BreadcrumbPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(ELLIPSIS)))
        .child(pixel_icon_inline(
            "more-horizontal",
            PixelIconSize::Sm,
            PixelIconTone::Muted,
        ))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::cn::cn;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown =
            crate::cn::unknown_classes(&cn([ROOT, LIST, ITEM, LINK, PAGE, SEPARATOR, ELLIPSIS]));
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
