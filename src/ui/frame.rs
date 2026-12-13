//! A bordered panel with terminal-style ASCII chrome.

use nsh_core::prelude::*;

use crate::cn::cn;

const BASE: &str = "flex flex-col overflow-hidden rounded-none border-2 bg-background \
    font-mono text-foreground";
const HEADER_BASE: &str = "border-b-2 px-3 py-2 font-mono text-xs font-bold uppercase \
    tracking-widest";

/// The semantic tone of a frame.
///
/// A tone never mixes hues: `Default` is reverse video, `Danger` is the
/// destructive slab, and `Accent` marks a live surface with a line rather than
/// a fill.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum AsciiFrameTone {
    /// The regular foreground and background.
    #[default]
    Default,
    /// A live surface, marked by a primary rule instead of a filled slab.
    Accent,
    /// The theme's destructive color.
    Danger,
}

impl AsciiFrameTone {
    fn frame(self) -> &'static str {
        match self {
            AsciiFrameTone::Default => "border-foreground",
            AsciiFrameTone::Accent => "border-primary",
            AsciiFrameTone::Danger => "border-destructive",
        }
    }

    fn header(self) -> &'static str {
        match self {
            AsciiFrameTone::Default => "border-foreground bg-foreground text-background",
            AsciiFrameTone::Accent => "border-b-2 border-primary bg-background text-foreground",
            AsciiFrameTone::Danger => "border-destructive bg-destructive text-background",
        }
    }
}

fn frame_classes(tone: AsciiFrameTone) -> SharedString {
    cn([BASE, tone.frame()])
}

/// Props for [`AsciiFrame`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AsciiFrameProps {
    /// The optional header label.
    pub title: Prop<Option<SharedString>>,
    /// The frame tone.
    #[prop(default)]
    pub tone: Prop<AsciiFrameTone>,
    /// The content inside the frame.
    pub children: Prop<Children>,
}

/// A hard-edged frame whose header uses terminal-style `::` chrome.
#[component]
pub fn AsciiFrame(props: AsciiFrameProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let title = props.title;
    view()
        .app_class(move || Some(frame_classes(props.tone.get())))
        .child(dynamic(move || {
            let tone = props.tone.get();
            title.get().map(|title| {
                view()
                    .app_class(Some(cn([HEADER_BASE, tone.header()])))
                    .child(text(format!(":: {title}")))
                    .into_element()
            })
        }))
        .child(view().p_4().child(props.children))
}

impl AsciiFrameElement {
    /// `.tone(AsciiFrameTone::Accent)`.
    pub fn accent(self) -> Self {
        self.tone(AsciiFrameTone::Accent)
    }

    /// `.tone(AsciiFrameTone::Danger)`.
    pub fn danger(self) -> Self {
        self.tone(AsciiFrameTone::Danger)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<AsciiFrame>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown: Vec<String> = [
            AsciiFrameTone::Default,
            AsciiFrameTone::Accent,
            AsciiFrameTone::Danger,
        ]
        .into_iter()
        .flat_map(|tone| {
            let classes = format!(
                "{} {}",
                frame_classes(tone),
                cn([HEADER_BASE, tone.header()])
            );
            crate::cn::unknown_classes(&classes)
        })
        .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }

    #[test]
    fn accent_is_a_line_and_not_a_fill() {
        let header = cn([HEADER_BASE, AsciiFrameTone::Accent.header()]);
        let classes = header.as_ref();
        assert!(classes.contains("border-b-2"));
        assert!(classes.contains("border-primary"));
        assert!(classes.contains("bg-background"));
        assert!(
            !classes.contains("bg-primary"),
            "the accent header is a rule, not a slab: {classes}"
        );
    }
}
