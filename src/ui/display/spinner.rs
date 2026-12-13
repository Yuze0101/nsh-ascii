//! A deterministic ASCII activity indicator.

use nsh_core::prelude::*;

const BASE: &str = "inline-flex shrink-0 animate-pulse items-center justify-center border-2 \
    border-foreground bg-background px-2 py-1 font-mono font-bold uppercase tracking-widest \
    motion-reduce:animate-none";

/// The size of a [`Spinner`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum SpinnerSize {
    /// Compact.
    Sm,
    /// Standard.
    #[default]
    Md,
    /// Prominent.
    Lg,
}

impl SpinnerSize {
    fn classes(self) -> &'static str {
        match self {
            SpinnerSize::Sm => "text-[11px]",
            SpinnerSize::Md => "text-xs",
            SpinnerSize::Lg => "text-sm",
        }
    }
}

/// Props for [`Spinner`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SpinnerProps {
    /// The visible and spoken activity label.
    pub label: Prop<Option<SharedString>>,
    /// The spinner size.
    #[prop(default)]
    pub size: Prop<SpinnerSize>,
}

/// A bracketed activity label such as `[ LOADING ]`.
#[component]
pub fn Spinner(props: SpinnerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    let explicit = label.get_untracked();
    let root = view()
        .role(AccessibilityRole::Progressbar)
        .label(move || label.get().unwrap_or_else(|| SharedString::from("Loading")))
        .app_class(move || Some(crate::cn::cn([BASE, props.size.get().classes()])));
    if explicit.is_some() {
        root.child(dynamic(move || {
            text(format!(
                "[ {} ]",
                label
                    .get()
                    .unwrap_or_else(|| SharedString::from("Loading"))
                    .to_uppercase()
            ))
            .into_element()
        }))
    } else {
        root.child(text("[ | ]"))
    }
}

impl SpinnerElement {
    /// `.size(SpinnerSize::Sm)`.
    pub fn sm(self) -> Self {
        self.size(SpinnerSize::Sm)
    }

    /// `.size(SpinnerSize::Lg)`.
    pub fn lg(self) -> Self {
        self.size(SpinnerSize::Lg)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Spinner>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown: Vec<String> = [SpinnerSize::Sm, SpinnerSize::Md, SpinnerSize::Lg]
            .into_iter()
            .flat_map(|size| crate::cn::unknown_classes(&crate::cn::cn([BASE, size.classes()])))
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
