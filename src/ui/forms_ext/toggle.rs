//! An ASCII pressed-state toggle.

use nsh_core::prelude::*;

const BASE: &str = "inline-flex h-9 w-fit shrink-0 cursor-pointer items-center justify-center rounded-none \
    border-2 px-3 font-mono text-xs font-bold uppercase tracking-wider transition \
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40";
const IDLE: &str = "border-foreground bg-background text-foreground hover:bg-foreground \
    hover:text-background";
const PRESSED: &str = "border-foreground bg-foreground text-background";
const OUTLINE_IDLE: &str = "border-border bg-background text-muted-foreground hover:border-foreground \
    hover:text-foreground";

/// Props for [`Toggle`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ToggleProps {
    /// Controlled pressed state.
    pub pressed: Prop<Option<bool>>,
    /// Initial state when uncontrolled.
    #[prop(default)]
    pub default_pressed: Prop<bool>,
    /// The visible label.
    pub label: Prop<Option<SharedString>>,
    /// Blocks interaction.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Spoken label, when different from the visible label.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// The visual treatment.
    #[prop(default)]
    pub variant: Prop<ToggleVariant>,
    /// The requested size.
    #[prop(default)]
    pub size: Prop<ToggleSize>,
}

/// The visual treatment of a [`Toggle`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ToggleVariant {
    /// The default filled control.
    #[default]
    Default,
    /// A bordered control on the page surface.
    Outline,
}

/// The size of a [`Toggle`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ToggleSize {
    /// A compact control.
    Sm,
    /// The standard control.
    #[default]
    Md,
    /// A prominent control.
    Lg,
}

impl ToggleSize {
    fn classes(self) -> &'static str {
        match self {
            ToggleSize::Sm => "h-8 px-2 text-[11px]",
            ToggleSize::Md => "",
            ToggleSize::Lg => "h-10 px-4 text-sm",
        }
    }
}

/// Events emitted by [`Toggle`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum ToggleEvent {
    /// The requested next value.
    #[args(pressed)]
    PressedChange(bool),
}

/// A square toggle button whose label gains a `>` when pressed.
#[component]
pub fn Toggle(props: ToggleProps, cx: Scope<ToggleEvent>) -> impl IntoElement {
    let own = signal(props.default_pressed.get_untracked());
    let shown = computed(move || props.pressed.get().unwrap_or_else(|| own.get()));
    let label = props.label;
    nsh_base::toggle()
        .pressed(move || shown.get())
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
            cx.emit(ToggleEvent::PressedChange(next));
        })
        .app_class(move || {
            let state = if shown.get() {
                PRESSED
            } else if props.variant.get() == ToggleVariant::Outline {
                OUTLINE_IDLE
            } else {
                IDLE
            };
            Some(SharedString::from(format!(
                "{BASE} {} {state}",
                props.size.get().classes()
            )))
        })
        .child(dynamic(move || {
            label.get().map(|label| {
                text(if shown.get() {
                    format!("> {label}")
                } else {
                    label.to_string()
                })
                .into_element()
            })
        }))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Toggle>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{} {} {} {}",
            super::BASE,
            super::IDLE,
            super::PRESSED,
            super::OUTLINE_IDLE
        );
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
