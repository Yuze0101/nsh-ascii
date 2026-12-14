//! An ASCII switch on `nsh/base`'s behavior.

use nsh_core::prelude::*;

const ROOT: &str = "flex flex-row cursor-pointer items-center gap-3 border-0 bg-transparent p-0 \
    font-mono text-sm font-bold text-foreground disabled:opacity-40";
const TRACK: &str = "h-6 w-11 shrink-0 border border-border bg-secondary p-0.5 \
    checked:border-primary checked:bg-primary";
const THUMB: &str =
    "block h-4 w-4 bg-foreground checked:translate-x-5 checked:bg-primary-foreground";

/// Props for [`Switch`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SwitchProps {
    /// Controlled on/off state.
    pub checked: Prop<Option<bool>>,
    /// Initial state when uncontrolled.
    #[prop(default)]
    pub default_checked: Prop<bool>,
    /// The visible label.
    pub label: Prop<Option<SharedString>>,
    /// Blocks interaction.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Spoken label, when different from the visible label.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// The thumb size.
    #[prop(default)]
    pub size: Prop<SwitchSize>,
}

/// The size of a [`Switch`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum SwitchSize {
    /// A 24-point track.
    #[default]
    Md,
    /// A 20-point track.
    Sm,
}

/// Events emitted by [`Switch`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum SwitchEvent {
    /// The requested next value.
    #[args(checked)]
    CheckedChange(bool),
}

/// A pixel switch with a square thumb.
#[component]
pub fn Switch(props: SwitchProps, cx: Scope<SwitchEvent>) -> impl IntoElement {
    let own = signal(props.default_checked.get_untracked());
    let shown = computed(move || props.checked.get().unwrap_or_else(|| own.get()));
    let label = props.label;
    nsh_base::switch()
        .checked(move || shown.get())
        .disabled(props.disabled)
        .accessibility_label(move || {
            props
                .accessibility_label
                .get()
                .or_else(|| label.get())
                .unwrap_or_default()
        })
        .on_change(move |_: &bool| {
            let next = !shown.get_untracked();
            own.set(next);
            cx.emit(SwitchEvent::CheckedChange(next));
        })
        .app_class(move || {
            Some(SharedString::from(format!(
                "{ROOT} {}",
                if props.size.get() == SwitchSize::Sm {
                    "text-[11px]"
                } else {
                    "text-sm"
                }
            )))
        })
        .track_class(Some(SharedString::from(TRACK)))
        .thumb_class(Some(SharedString::from(THUMB)))
        .child(dynamic(move || {
            label.get().map(|label| text(label).into_element())
        }))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Switch>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{} {} {}", super::ROOT, super::TRACK, super::THUMB);
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
