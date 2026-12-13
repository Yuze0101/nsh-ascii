//! Anchored popups and transient feedback.

pub mod hover_card;
pub mod image_viewer;
pub mod popover;
pub mod toast;
pub mod toaster;
pub mod tooltip;

pub use hover_card::{
    HoverCard, HoverCardContent, HoverCardContentElement, HoverCardDescription,
    HoverCardDescriptionElement, HoverCardElement, HoverCardEvent, HoverCardFooter,
    HoverCardFooterElement, HoverCardHeader, HoverCardHeaderElement, HoverCardPartProps,
    HoverCardProps, HoverCardTitle, HoverCardTitleElement, HoverCardTitleProps,
};
pub use image_viewer::{ImageViewer, ImageViewerElement, ImageViewerEvent, ImageViewerProps};
pub use popover::{
    Popover, PopoverContent, PopoverContentElement, PopoverContentProps, PopoverDescription,
    PopoverDescriptionElement, PopoverElement, PopoverEvent, PopoverFooter, PopoverFooterElement,
    PopoverHeader, PopoverHeaderElement, PopoverPartProps, PopoverProps, PopoverTitle,
    PopoverTitleElement, PopoverTitleProps, PopoverTrigger, PopoverTriggerElement,
    PopoverTriggerProps,
};
pub use toast::{
    Toast, ToastElement, ToastEvent, ToastHost, ToastHostElement, ToastHostEvent, ToastHostProps,
    ToastPlacement, ToastProps, ToastTone,
};
pub use toaster::{
    DEFAULT_TOAST_DURATION, ToastId, ToastRequest, Toaster, ToasterElement, ToasterProps,
    dismiss_all_toasts, dismiss_toast, show_toast, update_toast,
};
pub use tooltip::{
    Tooltip, TooltipContent, TooltipContentElement, TooltipContentProps, TooltipElement,
    TooltipEvent, TooltipProps,
};

use nsh_core::prelude::*;

pub fn popover() -> PopoverElement {
    popover::popover()
}

pub fn image_viewer() -> ImageViewerElement {
    image_viewer::image_viewer()
}

pub fn tooltip() -> TooltipElement {
    tooltip::tooltip()
}

pub fn hover_card() -> HoverCardElement {
    hover_card::hover_card()
}

pub fn toast(title: impl Into<SharedString>) -> ToastElement {
    toast::toast().title(Some(title.into()))
}

pub fn toast_host() -> ToastHostElement {
    toast::toast_host()
}

/// The page's imperative toast host.
pub fn toaster() -> ToasterElement {
    toaster::toaster()
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    hover_card::register(registry);
    image_viewer::register(registry);
    popover::register(registry);
    toast::register(registry);
    toaster::register(registry);
    tooltip::register(registry);
}
