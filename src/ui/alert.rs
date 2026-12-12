//! A compact terminal alert.

use nsh_core::prelude::*;

use crate::cn::cn;

const BASE: &str = "flex flex-col gap-2 rounded-none border-2 bg-background p-3 font-mono";
const TITLE_BASE: &str =
    "flex flex-row items-center gap-2 text-xs font-bold uppercase tracking-widest";

/// The semantic tone of an [`Alert`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum AlertTone {
    /// Informational.
    #[default]
    Info,
    /// Success.
    Success,
    /// A warning.
    Warning,
    /// An error.
    Danger,
}

impl AlertTone {
    fn classes(self) -> (&'static str, &'static str, &'static str) {
        match self {
            AlertTone::Info => ("border-foreground", "text-foreground", "::"),
            AlertTone::Success => ("border-primary", "text-foreground", "OK"),
            AlertTone::Warning => ("border-yellow-500", "text-foreground", "!!"),
            AlertTone::Danger => ("border-destructive", "text-foreground", "ERR"),
        }
    }
}

/// Props for [`Alert`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AlertProps {
    /// The title line.
    pub title: Prop<Option<SharedString>>,
    /// The alert tone.
    #[prop(default)]
    pub tone: Prop<AlertTone>,
    /// The body.
    pub children: Prop<Children>,
}

/// A hard-edged alert with an ASCII state prefix.
#[component]
pub fn Alert(props: AlertProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let title = props.title;
    view()
        .app_class(move || {
            let (border, _, _) = props.tone.get().classes();
            Some(cn([BASE, border]))
        })
        .child(dynamic(move || {
            let (_, color, mark) = props.tone.get().classes();
            title.get().map(|title| {
                view()
                    .app_class(Some(cn([TITLE_BASE, color])))
                    .child(text(format!("[{mark}] {title}")))
                    .into_element()
            })
        }))
        .child(view().text_sm().child(props.children))
}

impl AlertElement {
    /// `.tone(AlertTone::Success)`.
    pub fn success(self) -> Self {
        self.tone(AlertTone::Success)
    }

    /// `.tone(AlertTone::Warning)`.
    pub fn warning(self) -> Self {
        self.tone(AlertTone::Warning)
    }

    /// `.tone(AlertTone::Danger)`.
    pub fn danger(self) -> Self {
        self.tone(AlertTone::Danger)
    }
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Alert>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown: Vec<String> = [
            AlertTone::Info,
            AlertTone::Success,
            AlertTone::Warning,
            AlertTone::Danger,
        ]
        .into_iter()
        .flat_map(|tone| {
            let (border, color, _) = tone.classes();
            let all = format!("{BASE} {border} {TITLE_BASE} {color}");
            crate::cn::unknown_classes(&all)
        })
        .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
