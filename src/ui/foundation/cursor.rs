//! A printable-ASCII terminal cursor.

use nsh_core::prelude::*;

const BASE: &str = "inline-flex shrink-0 items-center justify-center font-mono text-sm \
    font-bold leading-none text-foreground";
const BLINK: &str = "animate-pulse motion-reduce:animate-none";

/// The cursor shape.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum CursorMode {
    /// A filled `#` block.
    #[default]
    Block,
    /// An underscore.
    Underscore,
    /// A vertical bar.
    Bar,
}

impl CursorMode {
    fn symbol(self) -> &'static str {
        match self {
            CursorMode::Block => "#",
            CursorMode::Underscore => "_",
            CursorMode::Bar => "|",
        }
    }
}

/// Props for [`Cursor`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CursorProps {
    /// Cursor shape.
    #[prop(default)]
    pub mode: Prop<CursorMode>,
    /// Adds a pulse while motion is allowed.
    #[prop(default)]
    pub blink: Prop<bool>,
    /// Hides decorative cursors from assistive technology.
    #[prop(default = true)]
    pub decorative: Prop<bool>,
    /// Spoken label when not decorative.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// A small cursor made from `#`, `_` or `|`.
#[component]
pub fn Cursor(props: CursorProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(move || props.decorative.get())
        .label(move || props.accessibility_label.get().unwrap_or_default())
        .app_class(move || {
            Some(SharedString::from(if props.blink.get() {
                format!("{BASE} {BLINK}")
            } else {
                BASE.to_string()
            }))
        })
        .child(text(move || props.mode.get().symbol()))
}

impl CursorElement {
    /// `.mode(CursorMode::Underscore)`.
    pub fn underscore(self) -> Self {
        self.mode(CursorMode::Underscore)
    }

    /// `.mode(CursorMode::Bar)`.
    pub fn bar(self) -> Self {
        self.mode(CursorMode::Bar)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Cursor>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{BASE} {BLINK}");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
