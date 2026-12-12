//! Class-string helpers.

use nsh_core::prelude::*;

/// Joins non-empty class strings in order.
pub(crate) fn cn<'a>(parts: impl IntoIterator<Item = &'a str>) -> SharedString {
    let mut out = String::new();
    for part in parts {
        let part = part.trim();
        if part.is_empty() {
            continue;
        }
        if !out.is_empty() {
            out.push(' ');
        }
        out.push_str(part);
    }
    SharedString::from(out)
}

/// Returns classes that NSH's Tailwind parser does not know.
#[cfg(test)]
pub(crate) fn unknown_classes(classes: &str) -> Vec<String> {
    let mut theme = nsh_core::tailwind::Theme::default();
    theme.set_tokens(&nsh_base::tokens_of(None).expect("the default NSH theme"));
    nsh_core::tailwind::parse(&theme, classes)
        .unknown()
        .iter()
        .map(ToString::to_string)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::cn;

    #[test]
    fn joins_in_order_and_skips_empty_parts() {
        assert_eq!(cn(["a", "", " b "]).as_ref(), "a b");
    }
}
