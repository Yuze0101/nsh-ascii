//! Navigation, disclosure and layout components.

pub mod accordion;
pub mod breadcrumb;
pub mod collapsible;
pub mod collapsing_header;
pub mod nav;
pub mod stepper;
pub mod tabs;
pub mod title_bar;
pub mod toolbar;

use nsh_core::prelude::*;

pub use accordion::{
    Accordion, AccordionContent, AccordionContentElement, AccordionContentProps, AccordionElement,
    AccordionEvent, AccordionItem, AccordionItemElement, AccordionItemProps, AccordionProps,
    AccordionTrigger, AccordionTriggerElement, AccordionTriggerProps,
};
pub use breadcrumb::{
    Breadcrumb, BreadcrumbElement, BreadcrumbEllipsis, BreadcrumbEllipsisElement, BreadcrumbItem,
    BreadcrumbItemElement, BreadcrumbLink, BreadcrumbLinkElement, BreadcrumbLinkEvent,
    BreadcrumbLinkProps, BreadcrumbList, BreadcrumbListElement, BreadcrumbPage,
    BreadcrumbPageElement, BreadcrumbPageProps, BreadcrumbPartProps, BreadcrumbSeparator,
    BreadcrumbSeparatorElement, BreadcrumbSeparatorProps,
};
pub use collapsible::{
    Collapsible, CollapsibleContent, CollapsibleContentElement, CollapsibleContentProps,
    CollapsibleElement, CollapsibleEvent, CollapsibleProps, CollapsibleTrigger,
    CollapsibleTriggerElement, CollapsibleTriggerProps,
};
pub use collapsing_header::{
    CollapsingHeader, CollapsingHeaderBackdrop, CollapsingHeaderBackdropElement,
    CollapsingHeaderBackdropProps, CollapsingHeaderBar, CollapsingHeaderBarElement,
    CollapsingHeaderBarProps, CollapsingHeaderDescription, CollapsingHeaderDescriptionElement,
    CollapsingHeaderDescriptionProps, CollapsingHeaderElement, CollapsingHeaderProps,
    CollapsingHeaderTitle, CollapsingHeaderTitleElement, CollapsingHeaderTitleProps,
};
pub use nav::{NavPage, NavStack, nav_page, nav_stack};
pub use stepper::{Stepper, StepperElement, StepperOrientation, StepperProps};
pub use tabs::{
    Tabs, TabsContent, TabsContentElement, TabsContentProps, TabsElement, TabsEvent, TabsList,
    TabsListElement, TabsListProps, TabsListVariant, TabsOrientation, TabsProps, TabsTrigger,
    TabsTriggerElement, TabsTriggerProps,
};
pub use title_bar::{TitleBar, TitleBarElement, TitleBarProps};
pub use toolbar::{
    Toolbar, ToolbarElement, ToolbarGroup, ToolbarGroupElement, ToolbarGroupProps,
    ToolbarOrientation, ToolbarProps, ToolbarSeparator, ToolbarSeparatorElement,
    ToolbarSeparatorProps,
};

/// A tab set with an initial value.
pub fn tabs(default_value: impl Into<SharedString>) -> TabsElement {
    tabs::tabs().default_value(default_value.into())
}

/// A collapsible disclosure region.
pub fn collapsible() -> CollapsibleElement {
    collapsible::collapsible()
}

/// A collapsible trigger.
pub fn collapsible_trigger(label: impl Into<SharedString>) -> CollapsibleTriggerElement {
    collapsible::collapsible_trigger().label(Some(label.into()))
}

/// The content of a collapsible.
pub fn collapsible_content() -> CollapsibleContentElement {
    collapsible::collapsible_content()
}

/// A list of tabs.
pub fn tabs_list() -> TabsListElement {
    tabs::tabs_list()
}

/// A tab trigger.
pub fn tabs_trigger(
    value: impl Into<SharedString>,
    label: impl Into<SharedString>,
) -> TabsTriggerElement {
    tabs::tabs_trigger()
        .value(value.into())
        .label(Some(label.into()))
}

/// A tab panel.
pub fn tabs_content(value: impl Into<SharedString>) -> TabsContentElement {
    tabs::tabs_content().value(value.into())
}

/// An accordion.
pub fn accordion() -> AccordionElement {
    accordion::accordion()
}

/// One accordion section.
pub fn accordion_item(value: impl Into<SharedString>) -> AccordionItemElement {
    accordion::accordion_item().value(value.into())
}

/// An accordion section trigger.
pub fn accordion_trigger(label: impl Into<SharedString>) -> AccordionTriggerElement {
    accordion::accordion_trigger().label(Some(label.into()))
}

/// The content of an accordion section.
pub fn accordion_content() -> AccordionContentElement {
    accordion::accordion_content()
}

/// A breadcrumb navigation landmark.
pub fn breadcrumb() -> BreadcrumbElement {
    breadcrumb::breadcrumb()
}

/// A breadcrumb trail.
pub fn breadcrumb_list() -> BreadcrumbListElement {
    breadcrumb::breadcrumb_list()
}

/// One breadcrumb trail item.
pub fn breadcrumb_item() -> BreadcrumbItemElement {
    breadcrumb::breadcrumb_item()
}

/// A breadcrumb link.
pub fn breadcrumb_link(
    label: impl Into<SharedString>,
    href: impl Into<SharedString>,
) -> BreadcrumbLinkElement {
    breadcrumb::breadcrumb_link()
        .label(Some(label.into()))
        .href(Some(href.into()))
}

/// The current breadcrumb page.
pub fn breadcrumb_page(label: impl Into<SharedString>) -> BreadcrumbPageElement {
    breadcrumb::breadcrumb_page().label(Some(label.into()))
}

/// A breadcrumb separator.
pub fn breadcrumb_separator() -> BreadcrumbSeparatorElement {
    breadcrumb::breadcrumb_separator()
}

/// A process stepper.
pub fn stepper(steps: Vec<SharedString>, current: u32) -> StepperElement {
    stepper::stepper().steps(steps).current(current)
}

/// A terminal title bar with a visible title.
pub fn title_bar(title: impl Into<SharedString>) -> TitleBarElement {
    title_bar::title_bar(title)
}

/// A toolbar.
pub fn toolbar() -> ToolbarElement {
    toolbar::toolbar()
}

/// A toolbar group.
pub fn toolbar_group() -> ToolbarGroupElement {
    toolbar::toolbar_group()
}

/// A toolbar separator.
pub fn toolbar_separator() -> ToolbarSeparatorElement {
    toolbar::toolbar_separator()
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    collapsible::register(registry);
    collapsing_header::register(registry);
    title_bar::register(registry);
    registry
        .register::<Tabs>()
        .register::<TabsList>()
        .register::<TabsTrigger>()
        .register::<TabsContent>()
        .register::<Accordion>()
        .register::<AccordionItem>()
        .register::<AccordionTrigger>()
        .register::<AccordionContent>()
        .register::<Breadcrumb>()
        .register::<BreadcrumbList>()
        .register::<BreadcrumbItem>()
        .register::<BreadcrumbLink>()
        .register::<BreadcrumbPage>()
        .register::<BreadcrumbSeparator>()
        .register::<BreadcrumbEllipsis>()
        .register::<Stepper>()
        .register::<Toolbar>()
        .register::<ToolbarGroup>()
        .register::<ToolbarSeparator>();
}
