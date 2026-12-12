//! Modal, popup and transient surfaces.

pub mod modal;
pub mod popup;

use nsh_core::prelude::*;

pub(crate) fn register(registry: &mut Registry) {
    modal::register(registry);
    popup::register(registry);
}
