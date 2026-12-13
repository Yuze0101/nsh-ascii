//! An ASCII checkbox on `nsh/base`'s behavior.

use nsh_core::prelude::*;

const ROOT: &str = "flex flex-row cursor-pointer items-center gap-2 border-0 bg-transparent p-0 \
    font-mono text-sm font-bold text-foreground \
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring \
    disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100";
const INDICATOR: &str =
    "w-8 shrink-0 whitespace-nowrap font-mono text-sm font-bold text-foreground";

/// Props for [`Checkbox`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CheckboxProps {
    /// Controlled checked state.
    pub checked: Prop<Option<bool>>,
    /// Initial state when uncontrolled.
    #[prop(default)]
    pub default_checked: Prop<bool>,
    /// The visible label.
    pub label: Prop<Option<SharedString>>,
    /// Blocks interaction.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Neither checked nor unchecked, shown as `[-]`.
    #[prop(default)]
    pub indeterminate: Prop<bool>,
    /// The value fails the app's checks.
    #[prop(default)]
    pub invalid: Prop<bool>,
    /// Spoken label, when different from the visible label.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// What checking it does, for screen readers.
    pub accessibility_hint: Prop<Option<SharedString>>,
    /// How far outside its bounds presses still count.
    #[prop(default)]
    pub hit_slop: Prop<EdgeInsets>,
}

/// Events emitted by [`Checkbox`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum CheckboxEvent {
    /// The requested next value.
    #[args(checked)]
    CheckedChange(bool),
}

/// A square ASCII checkbox: `[x] READY`.
#[component]
pub fn Checkbox(props: CheckboxProps, cx: Scope<CheckboxEvent>) -> impl IntoElement {
    let own = signal(props.default_checked.get_untracked());
    let shown = computed(move || props.checked.get().unwrap_or_else(|| own.get()));
    let label = props.label;
    view().optional_hint(props.accessibility_hint).child(
        nsh_base::checkbox()
            .checked(move || shown.get())
            .indeterminate(props.indeterminate)
            .disabled(props.disabled)
            .invalid(props.invalid)
            .hit_slop(props.hit_slop)
            .accessibility_label(move || {
                props
                    .accessibility_label
                    .get()
                    .or_else(|| label.get())
                    .unwrap_or_default()
            })
            .on_change(move |_: &bool| {
                let next = props.indeterminate.get_untracked() || !shown.get_untracked();
                own.set(next);
                cx.emit(CheckboxEvent::CheckedChange(next));
            })
            .app_class(Some(SharedString::from(ROOT)))
            .indicator_class(Some(SharedString::from(INDICATOR)))
            .indicator(dynamic(move || {
                text(if props.indeterminate.get() {
                    "[-]"
                } else if shown.get() {
                    "[x]"
                } else {
                    "[ ]"
                })
                .into_element()
            }))
            .child(dynamic(move || {
                label.get().map(|label| text(label).into_element())
            })),
    )
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Checkbox>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{} {}", super::ROOT, super::INDICATOR);
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
