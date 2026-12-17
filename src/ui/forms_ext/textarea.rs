//! A hard-edged multiline text field.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::motion::Refusal;

const TEXTAREA: &str = "flex min-h-16 w-full shrink rounded-none border border-input \
    bg-card p-3 font-mono text-sm leading-relaxed text-foreground outline-none \
    placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-1 \
    focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
const INVALID: &str = "border-destructive focus-visible:ring-destructive";
const INVALID_INK: &str = "border-primary focus-visible:border-primary focus-visible:ring-primary";

/// Props for [`Textarea`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TextareaProps {
    /// Controlled text.
    pub value: Prop<Option<SharedString>>,
    /// Initial text when uncontrolled.
    pub default_value: Prop<Option<SharedString>>,
    /// Shown while empty.
    pub placeholder: Prop<Option<SharedString>>,
    /// Whether editing is blocked.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Whether the text can be selected but not edited.
    #[prop(default)]
    pub readonly: Prop<bool>,
    /// Whether the app's checks reject the value.
    #[prop(default)]
    pub invalid: Prop<bool>,
    /// Spoken label when no visible label is associated.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// Events emitted by [`Textarea`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum TextareaEvent {
    /// The text changed.
    #[args(value)]
    Change(SharedString),
}

/// A native multiline field with pixel edges.
#[component]
pub fn Textarea(props: TextareaProps, cx: Scope<TextareaEvent>) -> impl IntoElement {
    let controlled = props.value;
    let invalid = props.invalid;
    let refusal = Refusal::new();
    refusal.watch(move || invalid.get());
    let field = nsh_core::element::input()
        .multiline(true)
        .placeholder(move || {
            props
                .placeholder
                .get()
                .map(|value| value.to_string())
                .unwrap_or_default()
        })
        .disabled(props.disabled)
        .readonly(move || props.readonly.get() || props.disabled.get())
        .caret(move || !props.disabled.get())
        .optional_label(props.accessibility_label)
        .accessibility_state(move || AccessibilityState {
            invalid: invalid.get(),
            ..AccessibilityState::default()
        })
        .app_class(move || {
            let state = if invalid.get() {
                if refusal.heating() {
                    INVALID_INK
                } else {
                    INVALID
                }
            } else {
                ""
            };
            let nudge = if invalid.get() { refusal.nudge() } else { "" };
            Some(cn([TEXTAREA, state, nudge]))
        })
        .on_change(move |value: &str| {
            if !props.disabled.get_untracked() {
                cx.emit(TextareaEvent::Change(SharedString::from(value.to_owned())));
            }
        });
    if controlled.get_untracked().is_some() {
        field.value(move || {
            controlled
                .get()
                .map(|value| value.to_string())
                .unwrap_or_default()
        })
    } else {
        field.default_value(
            props
                .default_value
                .get_untracked()
                .map(|value| value.to_string())
                .unwrap_or_default(),
        )
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Textarea>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{} {}", super::TEXTAREA, super::INVALID);
        let all = format!("{all} {}", super::INVALID_INK);
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
