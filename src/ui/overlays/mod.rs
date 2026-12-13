//! Modal, popup and transient surfaces.

pub mod modal;
pub mod popup;

#[cfg(test)]
use nsh_core::prelude::*;

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    modal::register(registry);
    popup::register(registry);
}
