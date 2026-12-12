//! Chat attachments, markers and direction helpers.

pub mod attachment;
pub mod direction;
pub mod marker;

use nsh_core::prelude::*;

pub use attachment::{Attachment, AttachmentElement, AttachmentProps, AttachmentStatus};
pub use direction::{ChatDirection, Direction, DirectionElement, DirectionProps};
pub use marker::{Marker, MarkerElement, MarkerProps, MarkerTone};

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
    marker::marker().label(Some(label.into()))
}

pub(crate) fn register(registry: &mut Registry) {
    attachment::register(registry);
    direction::register(registry);
    marker::register(registry);
}
