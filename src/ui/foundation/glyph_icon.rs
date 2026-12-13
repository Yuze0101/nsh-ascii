//! Printable-ASCII glyphs as icons.

use nsh_core::prelude::*;

use crate::cn::cn;

const BASE: &str = "inline-flex shrink-0 items-center justify-center font-mono font-bold \
    tabular-nums leading-none";

/// A printable-ASCII icon glyph.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum GlyphName {
    /// A command prompt.
    #[default]
    Prompt,
    /// A checked box.
    Check,
    /// An alert mark.
    Warning,
    /// A failure mark.
    Cross,
    /// An upward arrow.
    ArrowUp,
    /// A downward arrow.
    ArrowDown,
    /// A left arrow.
    ArrowLeft,
    /// A right arrow.
    ArrowRight,
    /// A bullet dot.
    Dot,
    /// A slash.
    Slash,
    /// An empty box.
    Box,
    /// A spinner frame.
    Spinner,
    /// A terminal cursor.
    Cursor,
}

impl GlyphName {
    fn symbol(self) -> &'static str {
        match self {
            GlyphName::Prompt => ">",
            GlyphName::Check => "[x]",
            GlyphName::Warning => "[!]",
            GlyphName::Cross => "XX",
            GlyphName::ArrowUp => "^",
            GlyphName::ArrowDown => "v",
            GlyphName::ArrowLeft => "<",
            GlyphName::ArrowRight => ">",
            GlyphName::Dot => "*",
            GlyphName::Slash => "/",
            GlyphName::Box => "[]",
            GlyphName::Spinner => "[|]",
            GlyphName::Cursor => "_",
        }
    }
}

/// The size of a [`GlyphIcon`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum GlyphSize {
    /// Compact.
    Sm,
    /// Standard.
    #[default]
    Md,
    /// Prominent.
    Lg,
}

impl GlyphSize {
    fn classes(self) -> &'static str {
        match self {
            GlyphSize::Sm => "text-[11px]",
            GlyphSize::Md => "text-xs",
            GlyphSize::Lg => "text-sm",
        }
    }
}

/// The semantic tone of a glyph.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum GlyphTone {
    /// Foreground.
    #[default]
    Default,
    /// Accent.
    Accent,
    /// Muted.
    Muted,
    /// Destructive.
    Danger,
}

impl GlyphTone {
    fn classes(self) -> &'static str {
        match self {
            GlyphTone::Default => "text-foreground",
            GlyphTone::Accent => "text-accent-foreground",
            GlyphTone::Muted => "text-muted-foreground",
            GlyphTone::Danger => "text-destructive",
        }
    }
}

/// Props for [`GlyphIcon`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct GlyphIconProps {
    /// Glyph name.
    #[prop(default)]
    pub name: Prop<GlyphName>,
    /// Visual size.
    #[prop(default)]
    pub size: Prop<GlyphSize>,
    /// Semantic tone.
    #[prop(default)]
    pub tone: Prop<GlyphTone>,
    /// Hides decorative icons from assistive technology.
    #[prop(default = true)]
    pub decorative: Prop<bool>,
    /// Spoken label when not decorative.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// A small printable-ASCII glyph icon.
#[component]
pub fn GlyphIcon(props: GlyphIconProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(move || props.decorative.get())
        .optional_label(props.accessibility_label)
        .app_class(move || {
            Some(cn([
                BASE,
                props.size.get().classes(),
                props.tone.get().classes(),
            ]))
        })
        .child(text(move || props.name.get().symbol()))
}

impl GlyphIconElement {
    /// `.tone(GlyphTone::Accent)`.
    pub fn accent(self) -> Self {
        self.tone(GlyphTone::Accent)
    }

    /// `.tone(GlyphTone::Muted)`.
    pub fn muted(self) -> Self {
        self.tone(GlyphTone::Muted)
    }

    /// `.tone(GlyphTone::Danger)`.
    pub fn danger(self) -> Self {
        self.tone(GlyphTone::Danger)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<GlyphIcon>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown: Vec<String> = [GlyphSize::Sm, GlyphSize::Md, GlyphSize::Lg]
            .into_iter()
            .flat_map(|size| {
                [
                    GlyphTone::Default,
                    GlyphTone::Accent,
                    GlyphTone::Muted,
                    GlyphTone::Danger,
                ]
                .map(move |tone| {
                    crate::cn::unknown_classes(&cn([BASE, size.classes(), tone.classes()]))
                })
            })
            .flatten()
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
