//! Chat transcript components.

pub mod core;
pub mod thread;

use nsh_core::prelude::*;

pub(crate) fn register(registry: &mut Registry) {
    core::register(registry);
    thread::register(registry);
}
