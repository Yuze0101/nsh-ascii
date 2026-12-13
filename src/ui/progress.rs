//! Pixel and ASCII progress indicators.

use nsh_core::prelude::*;

const ROOT: &str = "h-4 w-full overflow-hidden rounded-none border-2 border-foreground \
    bg-background p-0.5";
const TRACK: &str = "h-full w-full";
const INDICATOR: &str = "h-full bg-primary";
const INDETERMINATE_INDICATOR: &str = "w-1/3 animate-pulse bg-primary motion-reduce:animate-none";
const METER: &str = "font-mono text-xs font-bold tracking-wider text-foreground";

/// Props for [`Progress`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ProgressProps {
    /// Completion from 0 to 100.
    #[prop(default)]
    pub value: Prop<f32>,
    /// The work is under way but its extent is unknown.
    #[prop(default)]
    pub indeterminate: Prop<bool>,
    /// Spoken label.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Content after the bar, such as a status label.
    pub children: Prop<Children>,
}

/// A hard-edged progress bar.
#[component]
pub fn Progress(props: ProgressProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    nsh_base::progress()
        .value(props.value)
        .indeterminate(props.indeterminate)
        .accessibility_label(props.accessibility_label)
        .app_class(Some(SharedString::from(ROOT)))
        .track_class(Some(SharedString::from(TRACK)))
        .indicator_class(move || {
            Some(SharedString::from(if props.indeterminate.get() {
                INDETERMINATE_INDICATOR
            } else {
                INDICATOR
            }))
        })
        .child(props.children)
}

/// Props for [`AsciiMeter`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AsciiMeterProps {
    /// Completion from 0 to 100.
    #[prop(default)]
    pub value: Prop<f32>,
    /// Number of character cells.
    #[prop(default = 24)]
    pub width: Prop<u32>,
    /// Spoken label.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// A text progress meter such as `[##########......] 62%`.
#[component]
pub fn AsciiMeter(props: AsciiMeterProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(METER)))
        .role(AccessibilityRole::Progressbar)
        .label(move || props.accessibility_label.get().unwrap_or_default())
        .child(dynamic(move || {
            let value = props.value.get().clamp(0.0, 100.0);
            let width = props.width.get().max(4) as usize;
            let filled = ((value / 100.0) * width as f32).round() as usize;
            text(format!(
                "[{}{}] {:>3}%",
                "#".repeat(filled.min(width)),
                ".".repeat(width.saturating_sub(filled)),
                value.round() as u32
            ))
            .into_element()
        }))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Progress>();
    registry.register::<AsciiMeter>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{ROOT} {TRACK} {INDICATOR} {INDETERMINATE_INDICATOR} {METER}");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
