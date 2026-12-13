//! A labelled figure for grids of metrics.

use nsh_core::prelude::*;

use crate::cn::cn;

const STAT: &str = "flex min-w-0 flex-col gap-1 py-1";
const GROUPED: &str = "min-w-[108px] flex-[1_0_108px]";
const LABEL: &str = "font-mono text-[11px] font-bold uppercase tracking-widest \
    text-muted-foreground";
const VALUE_ROW: &str = "flex flex-row items-baseline gap-1";
const VALUE: &str = "font-mono text-[15px] font-bold tabular-nums text-foreground";
const UNIT: &str = "font-mono text-[11px] font-bold text-muted-foreground";
const NOTE: &str = "font-mono text-[11px] leading-relaxed text-muted-foreground";
const GROUP: &str = "flex flex-row flex-wrap gap-3";

/// The tone of a [`Stat`] value.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum StatTone {
    /// The page ink.
    #[default]
    Default,
    /// The theme accent.
    Accent,
    /// A destructive or failing figure.
    Danger,
    /// A quiet figure.
    Muted,
}

impl StatTone {
    fn classes(self) -> &'static str {
        match self {
            StatTone::Default => "text-foreground",
            StatTone::Accent => "text-primary",
            StatTone::Danger => "text-destructive",
            StatTone::Muted => "text-muted-foreground",
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct StatGroupContext;

/// Props for [`Stat`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct StatProps {
    /// The small label above the value.
    pub label: Prop<Option<SharedString>>,
    /// The figure itself.
    pub value: Prop<Option<SharedString>>,
    /// A unit drawn beside the value, such as `ms` or `%`.
    pub unit: Prop<Option<SharedString>>,
    /// A quieter line under the value.
    pub note: Prop<Option<SharedString>>,
    /// The value's tone.
    #[prop(default)]
    pub tone: Prop<StatTone>,
    /// Keeps a long value on one line, ending in an ellipsis.
    #[prop(default)]
    pub truncate: Prop<bool>,
}

/// Props for [`StatGroup`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct StatGroupProps {
    /// The stats.
    pub children: Prop<Children>,
}

/// A small muted label over a larger value, for grids of figures.
#[component]
pub fn Stat(props: StatProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    let value = props.value;
    let unit = props.unit;
    let note = props.note;
    let grouped = use_context::<StatGroupContext>().is_some();
    view()
        .app_class(move || {
            Some(cn([
                STAT,
                if grouped { GROUPED } else { "" },
                if props.truncate.get() { TRUNCATE } else { "" },
            ]))
        })
        .child(
            view()
                .app_class(Some(SharedString::from(LABEL)))
                .child(dynamic(move || {
                    label.get().map(|value| text(value).into_element())
                })),
        )
        .child(
            view()
                .app_class(Some(SharedString::from(VALUE_ROW)))
                .child(
                    view()
                        .app_class(move || Some(cn([VALUE, props.tone.get().classes()])))
                        .child(dynamic(move || {
                            value.get().map(|value| text(value).into_element())
                        })),
                )
                .child(dynamic(move || {
                    unit.get().map(|value| {
                        view()
                            .app_class(Some(SharedString::from(UNIT)))
                            .child(text(value))
                            .into_element()
                    })
                })),
        )
        .child(dynamic(move || {
            note.get().map(|value| {
                view()
                    .app_class(Some(SharedString::from(NOTE)))
                    .child(text(value))
                    .into_element()
            })
        }))
}

const TRUNCATE: &str = "truncate";

/// Several stats on one wrapping row, each sharing the width.
#[component]
pub fn StatGroup(props: StatGroupProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    provide_context(StatGroupContext);
    view()
        .app_class(Some(SharedString::from(GROUP)))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Stat>();
    registry.register::<StatGroup>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = cn([
            STAT,
            GROUPED,
            LABEL,
            VALUE_ROW,
            VALUE,
            UNIT,
            NOTE,
            TRUNCATE,
            GROUP,
            StatTone::Default.classes(),
            StatTone::Accent.classes(),
            StatTone::Danger.classes(),
            StatTone::Muted.classes(),
        ]);
        let unknown = crate::cn::unknown_classes(all.as_ref());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
