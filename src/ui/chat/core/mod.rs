//! Chat attachments, markers and direction helpers.

pub mod attachment;
pub mod direction;
pub mod marker;
pub mod trace;

use nsh_core::prelude::*;

pub use attachment::{
    Attachment, AttachmentAction, AttachmentActionElement, AttachmentActions,
    AttachmentActionsElement, AttachmentContent, AttachmentContentElement, AttachmentDescription,
    AttachmentDescriptionElement, AttachmentElement, AttachmentGroup, AttachmentGroupElement,
    AttachmentMedia, AttachmentMediaElement, AttachmentPartProps, AttachmentProps,
    AttachmentStatus, AttachmentTextProps, AttachmentTitle, AttachmentTitleElement,
    AttachmentTrigger, AttachmentTriggerElement,
};
pub use direction::{
    ChatDirection, Direction, DirectionElement, DirectionProps, DirectionProvider,
    DirectionProviderElement, DirectionProviderProps, TextDirection, use_direction,
};
pub use marker::{
    Marker, MarkerContent, MarkerContentElement, MarkerContentProps, MarkerElement, MarkerEvent,
    MarkerIcon, MarkerIconElement, MarkerIconProps, MarkerProps, MarkerVariant,
};
pub use trace::{
    Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleContentElement,
    TraceCollapsibleContentProps, TraceCollapsibleElement, TraceCollapsibleEvent,
    TraceCollapsibleProps, TraceCollapsibleTrigger, TraceCollapsibleTriggerElement,
    TraceCollapsibleTriggerProps, TraceDescription, TraceDescriptionElement, TraceElement,
    TraceIcon, TraceIconElement, TraceLine, TraceLineElement, TraceLineProps, TracePartProps,
    TraceProps, TraceStatus, TraceTitle, TraceTitleElement, TraceTitleProps, TraceTriggerRowProps,
};

/// A file attachment card.
pub fn attachment(name: impl Into<SharedString>) -> AttachmentElement {
    attachment::attachment().name(Some(name.into()))
}

/// A message direction wrapper.
pub fn direction(direction: ChatDirection) -> DirectionElement {
    direction::direction().direction(direction)
}

/// A timeline or status marker.
pub fn marker(label: impl Into<SharedString>) -> MarkerElement {
    marker::marker().child(
        marker::marker_content()
            .text(Some(label.into()))
            .into_element(),
    )
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    attachment::register(registry);
    direction::register(registry);
    marker::register(registry);
    trace::register(registry);
}
