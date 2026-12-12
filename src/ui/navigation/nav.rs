//! Native navigation stacks and pages exported under `nsh-ascii`.

use nsh_core::prelude::*;

pub use nsh_base::{nav_page, nav_stack};
pub use nsh_core::element::{NavPage, NavStack};

pub(crate) fn register(registry: &mut Registry) {
    registry.native_values(&["NavStack", "NavPage"]);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn navigation_hosts_are_exported_as_native_values() {
        let mut registry = Registry::new();
        register(&mut registry);
        let values = registry.native_value_names();
        assert!(values.contains(&"NavStack"));
        assert!(values.contains(&"NavPage"));
    }
}
