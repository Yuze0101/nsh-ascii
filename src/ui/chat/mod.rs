//! Chat transcript components.

pub mod core;
pub mod thread;

#[cfg(test)]
use nsh_core::prelude::*;

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    core::register(registry);
    thread::register(registry);
}
