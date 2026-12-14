//! Unicode box-drawing and ASCII rule lines.

use nsh_core::prelude::*;

const HORIZONTAL: &str = "flex w-full flex-row items-center gap-2 overflow-hidden";
const VERTICAL: &str = "flex flex-col items-center gap-1";
const LINE: &str = "shrink-0 font-mono text-xs leading-none tracking-normal text-muted-foreground";
const LABEL: &str =
    "shrink-0 font-mono text-[11px] font-bold uppercase tracking-widest text-foreground";

/// The direction of an [`AsciiRule`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum AsciiRuleOrientation {
    /// A rule across.
    #[default]
    Horizontal,
    /// A rule down.
    Vertical,
}

impl AsciiRuleOrientation {
    fn classes(self) -> &'static str {
        match self {
            AsciiRuleOrientation::Horizontal => HORIZONTAL,
            AsciiRuleOrientation::Vertical => VERTICAL,
        }
    }
}

/// Props for [`AsciiRule`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AsciiRuleProps {
    /// Optional center label.
    pub label: Prop<Option<SharedString>>,
    /// Direction of the rule.
    #[prop(default)]
    pub orientation: Prop<AsciiRuleOrientation>,
    /// Repeated glyph (`─` horizontally and `│` vertically by default).
    pub glyph: Prop<Option<SharedString>>,
    /// Number of repeated glyphs on each side.
    #[prop(default = 12)]
    pub length: Prop<u32>,
    /// Hides the rule from assistive technology.
    #[prop(default = true)]
    pub decorative: Prop<bool>,
}

/// A repeated Unicode/ASCII rule with an optional `[ LABEL ]`.
#[component]
pub fn AsciiRule(props: AsciiRuleProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    let horizontal = move || props.orientation.get() == AsciiRuleOrientation::Horizontal;
    view()
        .accessibility_elements_hidden(move || props.decorative.get())
        .app_class(move || Some(SharedString::from(props.orientation.get().classes())))
        .child(dynamic(move || {
            if !horizontal() {
                return None;
            }
            let glyph = props.glyph.get().unwrap_or_else(|| SharedString::from("─"));
            let line = glyph.repeat(props.length.get().clamp(1, 60) as usize);
            Some(
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(text(line.clone()).app_class(Some(SharedString::from(LINE))))
                    .child(dynamic(move || {
                        label.get().map(|label| {
                            text(format!("[ {label} ]"))
                                .app_class(Some(SharedString::from(LABEL)))
                                .into_element()
                        })
                    }))
                    .child(text(line).app_class(Some(SharedString::from(LINE))))
                    .into_element(),
            )
        }))
        .child(dynamic(move || {
            if horizontal() {
                return None;
            }
            let glyph = props.glyph.get().unwrap_or_else(|| SharedString::from("│"));
            let length = props.length.get().clamp(2, 16);
            let mut lines = view().flex_col().items_center().gap_0();
            for _ in 0..length {
                lines = lines.child(text(glyph.clone()).app_class(Some(SharedString::from(LINE))));
            }
            Some(
                view()
                    .flex_col()
                    .items_center()
                    .gap_2()
                    .child(lines)
                    .child(dynamic(move || {
                        label.get().map(|label| {
                            text(format!("[ {label} ]"))
                                .app_class(Some(SharedString::from(LABEL)))
                                .into_element()
                        })
                    }))
                    .into_element(),
            )
        }))
}

impl AsciiRuleElement {
    /// `.orientation(AsciiRuleOrientation::Vertical)`.
    pub fn vertical(self) -> Self {
        self.orientation(AsciiRuleOrientation::Vertical)
    }

    /// `.glyph("═")`.
    pub fn with_glyph(self, glyph: impl Into<SharedString>) -> Self {
        self.glyph(Some(glyph.into()))
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<AsciiRule>();
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::cn::cn;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(&cn([
            AsciiRuleOrientation::Horizontal.classes(),
            AsciiRuleOrientation::Vertical.classes(),
            LINE,
            LABEL,
        ]));
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
