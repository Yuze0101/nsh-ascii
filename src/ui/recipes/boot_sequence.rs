//! Ordered ASCII boot lines.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::motion::Printer;
use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};
use crate::ui::foundation::print::printed_row;

const ROOT: &str = "flex w-full flex-col gap-3 border border-border bg-card \
    p-4 font-mono text-foreground";
const LINE: &str = "flex flex-row items-center gap-2 text-xs";
const LABEL: &str = "w-28 shrink-0 font-bold text-muted-foreground";
const DOTS: &str = "text-muted-foreground";
const MESSAGE: &str = "font-bold";

/// The state of one boot line.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum BootState {
    /// Work completed successfully.
    #[default]
    Ok,
    /// Work is running.
    Active,
    /// A warning.
    Warning,
    /// A failure.
    Error,
    /// Inactive or not started.
    Muted,
}

impl BootState {
    fn classes(self) -> &'static str {
        match self {
            BootState::Ok => "text-accent-foreground",
            BootState::Active => "text-foreground",
            BootState::Warning => "text-foreground",
            BootState::Error => "text-destructive",
            BootState::Muted => "text-muted-foreground",
        }
    }

    fn icon(self) -> (&'static str, PixelIconTone) {
        match self {
            BootState::Ok => ("check", PixelIconTone::Primary),
            BootState::Active => ("arrow-right", PixelIconTone::Default),
            BootState::Warning => ("warning-diamond", PixelIconTone::Primary),
            BootState::Error => ("close", PixelIconTone::Danger),
            BootState::Muted => ("circle", PixelIconTone::Muted),
        }
    }
}

/// One labelled boot line.
#[derive(Debug, Clone, PartialEq, JsObject)]
#[non_exhaustive]
pub struct BootLine {
    /// Short subsystem name.
    pub label: SharedString,
    /// Message shown after the dots.
    pub message: SharedString,
    /// State of the line.
    pub state: BootState,
}

/// Props for [`BootSequence`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct BootSequenceProps {
    /// Lines in display order.
    #[prop(default)]
    pub lines: Prop<Vec<BootLine>>,
    /// Optional overall progress from 0 to 100.
    pub progress: Prop<Option<f32>>,
    /// Spoken label.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// An ordered boot log with optional progress.
#[component]
pub fn BootSequence(props: BootSequenceProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let lines_prop = props.lines;
    let printer = Printer::new();
    effect(move || {
        let count = lines_prop.get().len() as u32;
        printer.print(count, true);
    });
    view()
        .app_class(Some(SharedString::from(ROOT)))
        .role(AccessibilityRole::List)
        .optional_label(props.accessibility_label)
        .child(dynamic(move || {
            let mut content = view().gap_2();
            for (index, line) in props.lines.get().into_iter().enumerate() {
                let state = line.state;
                let row = view()
                    .app_class(Some(SharedString::from(LINE)))
                    .role(AccessibilityRole::Text)
                    .label(format!("{}: {}", line.label, line.message))
                    .child(text(line.label).app_class(Some(SharedString::from(LABEL))))
                    .child({
                        let (name, tone) = state.icon();
                        pixel_icon_inline(name, PixelIconSize::Xs, tone)
                    })
                    .child(text("········").app_class(Some(SharedString::from(DOTS))))
                    .child(text(line.message).app_class(Some(cn([state.classes(), MESSAGE]))))
                    .into_element();
                content = content.child(printed_row(
                    printer,
                    index as u32,
                    row,
                    "font-mono text-xs font-bold",
                ));
            }
            content.into_element()
        }))
        .child(dynamic(move || {
            props.progress.get().map(|value| {
                crate::ui::progress::progress()
                    .value(value)
                    .accessibility_label(Some(SharedString::from("Boot progress")))
                    .into_element()
            })
        }))
}

impl BootSequenceElement {
    /// Shows overall progress.
    pub fn with_progress(self, value: f32) -> Self {
        self.progress(Some(value))
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<BootSequence>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let mut all = vec![ROOT, LINE, LABEL, DOTS, MESSAGE];
        for state in [
            BootState::Ok,
            BootState::Active,
            BootState::Warning,
            BootState::Error,
            BootState::Muted,
        ] {
            all.push(state.classes());
        }
        let unknown = crate::cn::unknown_classes(&all.join(" "));
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
