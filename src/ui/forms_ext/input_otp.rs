//! Fixed-cell one-time-code input on `nsh/base`.

use nsh_core::prelude::*;

const ROOT: &str = "flex w-fit max-w-full flex-wrap items-center gap-1 sm:gap-2";
const GROUP: &str = "flex flex-wrap items-center gap-1 sm:gap-2";
const CELL: &str = "flex h-10 w-10 items-center justify-center border-2 border-input \
    bg-background font-mono text-sm font-bold text-foreground focus:border-primary \
    focus:bg-primary focus:text-primary-foreground disabled:pointer-events-none \
    disabled:border-border disabled:bg-muted disabled:text-muted-foreground \
    disabled:opacity-100";
const INVALID: &str = "border-destructive";
const COMPACT_CELL: &str = "flex h-9 w-7 items-center justify-center border-2 border-input \
    bg-background font-mono text-sm font-bold text-foreground focus:border-primary \
    focus:bg-primary focus:text-primary-foreground disabled:pointer-events-none \
    disabled:border-border disabled:bg-muted disabled:text-muted-foreground \
    disabled:opacity-100";
const CARET: &str = "h-4 w-0.5 bg-primary";

/// Props for [`InputOtp`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct InputOtpProps {
    /// Number of cells.
    #[prop(default = 6)]
    pub length: Prop<u32>,
    /// Number of visual groups.
    #[prop(default = 1)]
    pub groups: Prop<u32>,
    /// Controlled code.
    pub value: Prop<Option<SharedString>>,
    /// Initial code when uncontrolled.
    pub default_value: Prop<Option<SharedString>>,
    /// Masks filled cells.
    #[prop(default)]
    pub masked: Prop<bool>,
    /// Blocks editing.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Invalid code state.
    #[prop(default)]
    pub invalid: Prop<bool>,
    /// Uses compact cells for narrow layouts and longer codes.
    #[prop(default)]
    pub compact: Prop<bool>,
    /// Draws a divider between groups.
    #[prop(default)]
    pub separators: Prop<bool>,
    /// Spoken label.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// Events emitted by [`InputOtp`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum InputOtpEvent {
    /// The code changed.
    #[args(value)]
    Change(SharedString),
    /// The last cell was filled.
    #[args(value)]
    Complete(SharedString),
}

/// A one-time-code input with hard pixel cells.
#[component]
pub fn InputOtp(props: InputOtpProps, cx: Scope<InputOtpEvent>) -> impl IntoElement {
    let controlled = props.value;
    let invalid = props.invalid;
    let compact = props.compact;
    let separators = props.separators;
    let field = nsh_base::otp_input()
        .length(props.length)
        .groups(props.groups)
        .default_value(props.default_value)
        .masked(props.masked)
        .disabled(props.disabled)
        .accessibility_label(props.accessibility_label)
        .on_change(move |value: &SharedString| cx.emit(InputOtpEvent::Change(value.clone())))
        .on_complete(move |done: &nsh_base::OtpInputCompleteEvent| {
            cx.emit(InputOtpEvent::Complete(done.value.clone()))
        })
        .app_class(Some(SharedString::from(ROOT)))
        .group_class(move || {
            if separators.get() {
                Some(SharedString::from(
                    "flex items-center gap-2 border-r-2 border-border pr-2 \
                     last:border-r-0 last:pr-0",
                ))
            } else {
                Some(SharedString::from(GROUP))
            }
        })
        .cell_class(move || {
            let cell = if compact.get() { COMPACT_CELL } else { CELL };
            Some(SharedString::from(if invalid.get() {
                format!("{cell} {INVALID}")
            } else {
                cell.to_string()
            }))
        })
        .caret_class(Some(SharedString::from(CARET)));
    if controlled.get_untracked().is_some() {
        field.value(move || controlled.get())
    } else {
        field
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<InputOtp>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{} {} {} {} {} {} {}",
            super::ROOT,
            super::GROUP,
            super::CELL,
            super::COMPACT_CELL,
            super::INVALID,
            super::CARET,
            "flex items-center gap-2 border-r-2 border-border pr-2 last:border-r-0 last:pr-0"
        );
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
