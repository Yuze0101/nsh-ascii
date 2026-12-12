//! The navigation stack and page builders of `nsh/base`, re-exported for
//! Rust apps.
//!
//! They are not exported to TSX: their `children` is a render function,
//! which only `nsh/base`'s wrapper takes. TSX apps import `NavStack` and
//! `NavPage` from `nsh/base`.

pub use nsh_base::{nav_page, nav_stack};
pub use nsh_core::element::{NavPage, NavStack};

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn navigation_hosts_are_not_native_values() {
        let stack: NavStack = nav_stack();
        let page: NavPage = nav_page();
        let _ = (stack, page);
    }
}
