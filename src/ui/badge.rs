//! Compact ASCII labels.

use nsh_core::prelude::*;

use crate::cn::cn;

const BASE: &str = "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-none border \
    px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider";
const SIGNAL_DOT: &str = "size-1.5 shrink-0";
const INVALID: &str = "border-destructive text-destructive";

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
    /// A quiet surface between the background and ink.
    Secondary,
    /// No border and no fill until it is used in context.
    Ghost,
    /// Inline link styling.
    Link,
    /// A destructive state.
    Danger,
}

impl BadgeVariant {
    fn classes(self) -> &'static str {
        match self {
            BadgeVariant::Default => "border-foreground bg-foreground text-background",
            BadgeVariant::Accent => "border-primary bg-primary text-primary-foreground",
            BadgeVariant::Outline => "border-border bg-card text-foreground",
            BadgeVariant::Secondary => "border-border bg-secondary text-secondary-foreground",
            BadgeVariant::Ghost => "border-transparent bg-transparent text-foreground",
            BadgeVariant::Link => {
                "border-transparent bg-transparent text-accent-foreground underline"
            }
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
    /// Marks the badge as invalid.
    #[prop(default)]
    pub invalid: Prop<bool>,
    /// Prepends a 2×2 physical LED status cluster.
    #[prop(default)]
    pub dot: Prop<bool>,
    /// Content after the label.
    pub children: Prop<Children>,
}

/// A bracketed label such as `[ NEW ]` with an optional 2×2 LED cluster.
#[component]
pub fn Badge(props: BadgeProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    view()
        .app_class(move || {
            Some(cn([
                badge_classes(props.variant.get()).as_ref(),
                if props.invalid.get() { INVALID } else { "" },
            ]))
        })
        .label(move || label.get().unwrap_or_default())
        .child(dynamic(move || {
            if !props.dot.get() {
                return None;
            }
            let tone = match props.variant.get() {
                BadgeVariant::Default | BadgeVariant::Accent | BadgeVariant::Danger => {
                    "bg-background"
                }
                _ => "bg-primary",
            };
            Some(
                view()
                    .accessibility_elements_hidden(true)
                    .app_class(Some(cn([SIGNAL_DOT, tone])))
                    .into_element(),
            )
        }))
        .child(dynamic(move || {
            label
                .get()
                .map(|label| text(format!("[ {label} ]")).into_element())
        }))
        .child(props.children)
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

    /// `.variant(BadgeVariant::Secondary)`.
    pub fn secondary(self) -> Self {
        self.variant(BadgeVariant::Secondary)
    }

    /// `.variant(BadgeVariant::Ghost)`.
    pub fn ghost(self) -> Self {
        self.variant(BadgeVariant::Ghost)
    }

    /// `.variant(BadgeVariant::Link)`.
    pub fn link(self) -> Self {
        self.variant(BadgeVariant::Link)
    }

    /// `.variant(BadgeVariant::Danger)`.
    pub fn danger(self) -> Self {
        self.variant(BadgeVariant::Danger)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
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
            BadgeVariant::Secondary,
            BadgeVariant::Ghost,
            BadgeVariant::Link,
            BadgeVariant::Danger,
        ]
        .into_iter()
        .flat_map(|variant| crate::cn::unknown_classes(badge_classes(variant).as_ref()))
        .chain(crate::cn::unknown_classes(INVALID))
        .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
