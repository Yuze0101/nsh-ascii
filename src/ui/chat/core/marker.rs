//! Timeline and status markers.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};

const ROOT: &str = "flex w-full flex-row items-center gap-2 font-mono";
const RULE: &str = "h-px min-w-4 flex-1 bg-border";
const LABEL: &str = "font-mono text-[11px] font-bold uppercase tracking-widest";
const TIME: &str = "font-mono text-[11px] text-muted-foreground";

/// The semantic tone of a [`Marker`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum MarkerTone {
    /// Neutral timeline marker.
    #[default]
    Default,
    /// Accent or current marker.
    Accent,
    /// Warning marker.
    Warning,
    /// Failed or destructive marker.
    Danger,
}

impl MarkerTone {
    fn icon(self) -> (&'static str, PixelIconTone) {
        match self {
            MarkerTone::Default => ("circle", PixelIconTone::Muted),
            MarkerTone::Accent => ("arrow-right", PixelIconTone::Primary),
            MarkerTone::Warning => ("warning-diamond", PixelIconTone::Primary),
            MarkerTone::Danger => ("close", PixelIconTone::Danger),
        }
    }

    fn classes(self) -> &'static str {
        match self {
            MarkerTone::Default => "text-muted-foreground",
            MarkerTone::Accent => "text-accent-foreground",
            MarkerTone::Warning => "text-foreground",
            MarkerTone::Danger => "text-destructive",
        }
    }
}

/// Props for [`Marker`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MarkerProps {
    /// The marker label.
    pub label: Prop<Option<SharedString>>,
    /// An optional timestamp.
    pub time: Prop<Option<SharedString>>,
    /// A custom graphic that replaces the default ASCII marker.
    pub icon: Prop<Option<Slot>>,
    /// The marker tone.
    #[prop(default)]
    pub tone: Prop<MarkerTone>,
    /// Draws a rule after the marker.
    #[prop(default = true)]
    pub rule: Prop<bool>,
    /// Structured marker content.
    pub children: Prop<Children>,
}

/// A timeline or status marker such as `[>] BUILD / 12:04`.
#[component]
pub fn Marker(props: MarkerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    let time = props.time;
    let custom_icon = props.icon.get_untracked().is_some();
    view()
        .app_class(Some(SharedString::from(ROOT)))
        .label(move || label.get().unwrap_or_default())
        .child(props.icon.place(|slot| slot))
        .child(dynamic(move || {
            (!custom_icon).then(|| {
                let (name, tone) = props.tone.get().icon();
                pixel_icon_inline(name, PixelIconSize::Xs, tone)
            })
        }))
        .child(dynamic(move || {
            label.get().map(|label| {
                text(label)
                    .app_class(Some(cn([LABEL, props.tone.get().classes()])))
                    .into_element()
            })
        }))
        .child(dynamic(move || {
            time.get().map(|time| {
                text(time)
                    .app_class(Some(SharedString::from(TIME)))
                    .into_element()
            })
        }))
        .child(props.children)
        .child(
            view()
                .app_class(Some(SharedString::from(RULE)))
                .style_when(move || !props.rule.get(), |style| style.hidden())
                .accessibility_elements_hidden(true),
        )
}

/// Props for a marker's descriptive content.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MarkerContentProps {
    /// Visible text.
    pub text: Prop<Option<SharedString>>,
    /// Additional content.
    pub children: Prop<Children>,
}

/// Props for a marker's icon.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MarkerIconProps {
    /// The icon's content.
    pub children: Prop<Children>,
}

/// The explanatory text of a marker.
#[component]
pub fn MarkerContent(props: MarkerContentProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.text;
    view()
        .app_class(Some(SharedString::from(LABEL)))
        .child(dynamic(move || {
            label.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

/// The icon or glyph of a marker.
#[component]
pub fn MarkerIcon(props: MarkerIconProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(LABEL)))
        .accessibility_elements_hidden(true)
        .child(props.children)
}

impl MarkerElement {
    /// `.tone(MarkerTone::Accent)`.
    pub fn accent(self) -> Self {
        self.tone(MarkerTone::Accent)
    }

    /// `.tone(MarkerTone::Warning)`.
    pub fn warning(self) -> Self {
        self.tone(MarkerTone::Warning)
    }

    /// `.tone(MarkerTone::Danger)`.
    pub fn danger(self) -> Self {
        self.tone(MarkerTone::Danger)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Marker>();
    registry.register::<MarkerContent>();
    registry.register::<MarkerIcon>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown: Vec<String> = [
            MarkerTone::Default,
            MarkerTone::Accent,
            MarkerTone::Warning,
            MarkerTone::Danger,
        ]
        .into_iter()
        .flat_map(|tone| {
            let all = cn([ROOT, RULE, LABEL, TIME, tone.classes()]);
            crate::cn::unknown_classes(all.as_ref())
        })
        .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
