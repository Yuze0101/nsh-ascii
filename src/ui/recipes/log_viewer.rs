//! A dense terminal log viewer.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::motion::Printer;
use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};
use crate::ui::foundation::print::printed_row;

const ROOT: &str = "flex w-full flex-col overflow-hidden border border-border \
    bg-card font-mono text-foreground";
const HEADER: &str = "flex flex-row items-center justify-between border-b \
    border-border bg-foreground px-3 py-2 text-background";
const HEADER_GROUP: &str = "inline-flex flex-row items-center gap-1.5";
const HEADER_TITLE: &str = "font-mono text-[11px] font-bold";
const ROW: &str = "flex flex-row items-start gap-3 border-b border-border px-3 py-1.5";
const TIME: &str = "w-20 shrink-0 font-mono text-[11px] text-muted-foreground";
const LEVEL: &str = "inline-flex w-16 shrink-0 flex-row items-center gap-1 font-mono \
    text-[11px] font-bold";
const MESSAGE: &str = "min-w-0 flex-1 font-mono text-xs";
const EMPTY: &str = "p-5 font-mono text-xs text-muted-foreground";

/// The level of a log entry.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum LogLevel {
    /// Informational.
    #[default]
    Info,
    /// Success.
    Success,
    /// Warning.
    Warning,
    /// Error.
    Error,
    /// Debug.
    Debug,
}

impl LogLevel {
    fn classes(self) -> &'static str {
        match self {
            LogLevel::Info => "text-muted-foreground",
            LogLevel::Success => "text-foreground",
            LogLevel::Warning => "text-foreground",
            LogLevel::Error => "text-destructive",
            LogLevel::Debug => "text-accent-foreground",
        }
    }

    fn icon(self) -> &'static str {
        match self {
            LogLevel::Info => "info-box",
            LogLevel::Success => "check",
            LogLevel::Warning => "warning-diamond",
            LogLevel::Error => "close",
            LogLevel::Debug => "bug",
        }
    }

    fn label(self) -> &'static str {
        match self {
            LogLevel::Info => "INFO",
            LogLevel::Success => "OK",
            LogLevel::Warning => "WARN",
            LogLevel::Error => "ERR",
            LogLevel::Debug => "DBG",
        }
    }
}

/// One log row.
#[derive(Debug, Clone, PartialEq, JsObject)]
#[non_exhaustive]
pub struct LogEntry {
    /// Timestamp shown at the left.
    pub time: SharedString,
    /// Severity.
    pub level: LogLevel,
    /// Log message.
    pub message: SharedString,
}

/// Props for [`LogViewer`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct LogViewerProps {
    /// Log rows.
    #[prop(default)]
    pub entries: Prop<Vec<LogEntry>>,
    /// Maximum rows shown; 0 shows every row.
    #[prop(default = 100)]
    pub max_rows: Prop<u32>,
    /// Spoken label.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// A dense scrollable log surface.
#[component]
pub fn LogViewer(props: LogViewerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let entries_prop = props.entries;
    let printer = Printer::new();
    let baseline = signal(0usize);
    let previous = stored(None::<usize>);
    effect(move || {
        let len = entries_prop.get().len();
        let before = previous.replace(Some(len));
        match before {
            None => {
                baseline.set(0);
                printer.print(len as u32, len <= 8);
            }
            Some(old) if len > old => {
                baseline.set(old);
                printer.print((len - old) as u32, true);
            }
            Some(old) if len < old => {
                baseline.set(0);
                printer.print(len as u32, len <= 8);
            }
            _ => {}
        }
    });
    view()
        .app_class(Some(SharedString::from(ROOT)))
        .role(AccessibilityRole::List)
        .optional_label(props.accessibility_label)
        .child(
            view()
                .app_class(Some(SharedString::from(HEADER)))
                .child(
                    view()
                        .app_class(Some(SharedString::from(HEADER_GROUP)))
                        .child(pixel_icon_inline(
                            "terminal",
                            PixelIconSize::Xs,
                            PixelIconTone::Inherit,
                        ))
                        .child(
                            text("Log / live").app_class(Some(SharedString::from(HEADER_TITLE))),
                        ),
                )
                .child(
                    text(move || format!("{} ROWS", props.entries.get().len()))
                        .app_class(Some(SharedString::from(HEADER_TITLE))),
                ),
        )
        .child(dynamic(move || {
            let entries = props.entries.get();
            if entries.is_empty() {
                return text("No log entries")
                    .app_class(Some(SharedString::from(EMPTY)))
                    .into_element();
            }
            let limit = props.max_rows.get() as usize;
            let take = if limit == 0 {
                entries.len()
            } else {
                entries.len().min(limit)
            };
            let start = entries.len().saturating_sub(take);
            let mut list = scroll().h(px(240.0)).flex_col();
            let base = baseline.get();
            for (index, entry) in entries.into_iter().enumerate().skip(start) {
                let level = entry.level;
                let row = view()
                    .app_class(Some(SharedString::from(ROW)))
                    .role(AccessibilityRole::Text)
                    .label(format!(
                        "{} {} {}",
                        entry.time,
                        level.label(),
                        entry.message
                    ))
                    .child(text(entry.time).app_class(Some(SharedString::from(TIME))))
                    .child(
                        view()
                            .app_class(Some(cn([LEVEL, level.classes()])))
                            .child(pixel_icon_inline(
                                level.icon(),
                                PixelIconSize::Xs,
                                PixelIconTone::Inherit,
                            ))
                            .child(text(level.label())),
                    )
                    .child(text(entry.message).app_class(Some(SharedString::from(MESSAGE))))
                    .into_element();
                list = list.child(if index < base {
                    row
                } else {
                    printed_row(
                        printer,
                        (index - base) as u32,
                        row,
                        "font-mono text-xs font-bold",
                    )
                });
            }
            list.into_element()
        }))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<LogViewer>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let mut all = vec![
            ROOT,
            HEADER,
            HEADER_GROUP,
            HEADER_TITLE,
            ROW,
            TIME,
            LEVEL,
            MESSAGE,
            EMPTY,
        ];
        for level in [
            LogLevel::Info,
            LogLevel::Success,
            LogLevel::Warning,
            LogLevel::Error,
            LogLevel::Debug,
        ] {
            all.push(level.classes());
        }
        let unknown = crate::cn::unknown_classes(&all.join(" "));
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
