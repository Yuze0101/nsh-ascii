//! Compact ASCII labels.

use nsh_core::prelude::*;

use crate::cn::cn;

const BASE: &str = "inline-flex w-fit shrink-0 items-center justify-center rounded-none border-2 \
    px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest";

/// The tone of a [`Badge`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum BadgeVariant {
    /// Reverse video.
    #[default]
    Default,
    /// The theme accent.
    Accent,
    /// A border only.
    Outline,
    /// A destructive state.
    Danger,
}

impl BadgeVariant {
    fn classes(self) -> &'static str {
        match self {
            BadgeVariant::Default => "border-foreground bg-foreground text-background",
            BadgeVariant::Accent => "border-primary bg-primary text-primary-foreground",
            BadgeVariant::Outline => "border-foreground bg-background text-foreground",
            BadgeVariant::Danger => "border-destructive bg-destructive text-background",
        }
    }
}

fn badge_classes(variant: BadgeVariant) -> SharedString {
    cn([BASE, variant.classes()])
}

/// Props for [`Badge`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct BadgeProps {
    /// The text inside the brackets.
    pub label: Prop<Option<SharedString>>,
    /// The badge tone.
    #[prop(default)]
    pub variant: Prop<BadgeVariant>,
}

/// A bracketed label such as `[ NEW ]`.
#[component]
pub fn Badge(props: BadgeProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    view()
        .app_class(move || Some(badge_classes(props.variant.get())))
        .label(move || label.get().unwrap_or_default())
        .child(dynamic(move || {
            label
                .get()
                .map(|label| text(format!("[ {label} ]")).into_element())
        }))
}

impl BadgeElement {
    /// `.variant(BadgeVariant::Accent)`.
    pub fn accent(self) -> Self {
        self.variant(BadgeVariant::Accent)
    }

    /// `.variant(BadgeVariant::Outline)`.
    pub fn outline(self) -> Self {
        self.variant(BadgeVariant::Outline)
    }

    /// `.variant(BadgeVariant::Danger)`.
    pub fn danger(self) -> Self {
        self.variant(BadgeVariant::Danger)
    }
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Badge>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown: Vec<String> = [
            BadgeVariant::Default,
            BadgeVariant::Accent,
            BadgeVariant::Outline,
            BadgeVariant::Danger,
        ]
        .into_iter()
        .flat_map(|variant| crate::cn::unknown_classes(badge_classes(variant).as_ref()))
        .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
