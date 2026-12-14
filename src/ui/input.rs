//! A hard-edged native text field.

use nsh_core::prelude::*;

use crate::cn::cn;

const INPUT: &str = "h-10 w-full shrink rounded-none border border-input border-b-2 bg-card \
    px-3 font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground \
    focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-ring";
const INVALID: &str =
    "border-destructive focus-visible:border-destructive focus-visible:ring-destructive";
const DISABLED: &str = "border-border bg-muted text-muted-foreground opacity-100";

/// What an input's value is for autofill and system suggestions.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum InputAutoFill {
    /// Let the platform decide.
    #[default]
    Default,
    /// No autofill.
    Off,
    /// Account name.
    Username,
    /// Existing password.
    Password,
    /// A password being chosen.
    NewPassword,
    /// A code from a message or e-mail.
    OneTimeCode,
    /// E-mail address.
    Email,
    /// Phone number.
    Tel,
    /// Full name.
    Name,
}

impl InputAutoFill {
    fn native(self) -> nsh_core::AutoFill {
        match self {
            InputAutoFill::Default => nsh_core::AutoFill::Default,
            InputAutoFill::Off => nsh_core::AutoFill::Off,
            InputAutoFill::Username => nsh_core::AutoFill::Username,
            InputAutoFill::Password => nsh_core::AutoFill::Password,
            InputAutoFill::NewPassword => nsh_core::AutoFill::NewPassword,
            InputAutoFill::OneTimeCode => nsh_core::AutoFill::OneTimeCode,
            InputAutoFill::Email => nsh_core::AutoFill::Email,
            InputAutoFill::Tel => nsh_core::AutoFill::Tel,
            InputAutoFill::Name => nsh_core::AutoFill::Name,
        }
    }
}

/// Props for [`Input`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct InputProps {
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
    /// The value fails the app's checks.
    #[prop(default)]
    pub invalid: Prop<bool>,
    /// Hides the text, for passwords and tokens.
    #[prop(default)]
    pub masked: Prop<bool>,
    /// The maximum number of characters.
    pub max_length: Prop<Option<u32>>,
    /// What the value is for autofill and system suggestions.
    #[prop(default)]
    pub auto_fill: Prop<InputAutoFill>,
    /// Automatic capitalization.
    #[prop(default)]
    pub auto_capitalize: Prop<AutoCapitalize>,
    /// Enables spelling and system text corrections.
    #[prop(default = true)]
    pub auto_correct: Prop<bool>,
    /// The software keyboard layout.
    #[prop(default)]
    pub keyboard_type: Prop<KeyboardType>,
    /// The return key's label.
    #[prop(default)]
    pub return_key_type: Prop<ReturnKeyType>,
    /// What Return does.
    #[prop(default)]
    pub submit_behavior: Prop<SubmitBehavior>,
    /// Whether a paste inserts its text or only reports it.
    #[prop(default)]
    pub paste_behavior: Prop<PasteBehavior>,
    /// Focuses the field when it appears.
    #[prop(default)]
    pub auto_focus: Prop<bool>,
    /// Selects all text when the field takes focus.
    #[prop(default)]
    pub select_text_on_focus: Prop<bool>,
    /// Draws the caret.
    #[prop(default = true)]
    pub caret: Prop<bool>,
    /// Spoken label when there is no associated visual label.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// What editing the field does, for screen readers.
    pub accessibility_hint: Prop<Option<SharedString>>,
}

/// The field with its maximum set, or without one (the native default).
fn field_with_max_length(max_length: Prop<Option<u32>>) -> nsh_core::element::Input {
    let field = nsh_core::element::input();
    if max_length.get_untracked().is_some() {
        field.max_length(move || max_length.get().unwrap_or_default())
    } else {
        field
    }
}

/// Events emitted by [`Input`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum InputEvent {
    /// The text changed.
    #[args(value)]
    Change(SharedString),
    /// Return was pressed.
    #[args(value)]
    Submit(SharedString),
    /// The selection or caret moved, in UTF-16 code units.
    #[args(start, end)]
    SelectionChange(u32, u32),
    /// Text was pasted. File and rich clipboard contents remain available to
    /// Rust hosts through `nsh/base`; the shared TSX surface reports text.
    #[args(text)]
    Paste(SharedString),
    /// A key was pressed: the character, `Backspace`, `Enter`, `Escape`,
    /// `ArrowUp` or `ArrowDown`.
    #[args(key)]
    KeyPress(SharedString),
    /// The field took keyboard focus.
    Focus,
    /// The field lost keyboard focus.
    Blur,
}

/// A native text field with pixel edges.
#[component]
pub fn Input(props: InputProps, cx: Scope<InputEvent>) -> impl IntoElement {
    let controlled = props.value;
    let field = field_with_max_length(props.max_length)
        .placeholder(move || {
            props
                .placeholder
                .get()
                .map(|value| value.to_string())
                .unwrap_or_default()
        })
        .disabled(props.disabled)
        .readonly(props.readonly)
        .masked(props.masked)
        .auto_fill(move || props.auto_fill.get().native())
        .auto_capitalize(props.auto_capitalize)
        .auto_correct(props.auto_correct)
        .keyboard_type(props.keyboard_type)
        .return_key_type(props.return_key_type)
        .submit_behavior(props.submit_behavior)
        .paste_behavior(props.paste_behavior)
        .auto_focus(props.auto_focus)
        .select_text_on_focus(props.select_text_on_focus)
        .caret(props.caret)
        .accessibility_state(move || AccessibilityState {
            invalid: props.invalid.get(),
            ..Default::default()
        })
        .optional_label(props.accessibility_label)
        .optional_hint(props.accessibility_hint)
        .app_class(move || {
            Some(cn([
                INPUT,
                if props.invalid.get() { INVALID } else { "" },
                if props.disabled.get() { DISABLED } else { "" },
            ]))
        })
        .on_change(move |value: &str| {
            cx.emit(InputEvent::Change(SharedString::from(value.to_owned())))
        })
        .on_submit(move |value: &str| {
            cx.emit(InputEvent::Submit(SharedString::from(value.to_owned())))
        })
        .on_selection_change(move |selection: &Selection| {
            cx.emit(InputEvent::SelectionChange(selection.start, selection.end))
        })
        .on_paste(move |event: &PasteEvent| {
            cx.emit(InputEvent::Paste(SharedString::from(event.text.clone())))
        })
        .on_key_press(move |key: &str| {
            cx.emit(InputEvent::KeyPress(SharedString::from(key.to_owned())))
        })
        .on_focus(move || cx.emit(InputEvent::Focus))
        .on_blur(move || cx.emit(InputEvent::Blur));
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
    registry.register::<Input>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(&format!(
            "{} {} {}",
            super::INPUT,
            super::INVALID,
            super::DISABLED
        ));
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }

    #[test]
    fn autofill_variants_map_to_native_values() {
        assert_eq!(
            InputAutoFill::Username.native(),
            nsh_core::AutoFill::Username
        );
        assert_eq!(
            InputAutoFill::Password.native(),
            nsh_core::AutoFill::Password
        );
        assert_eq!(
            InputAutoFill::OneTimeCode.native(),
            nsh_core::AutoFill::OneTimeCode
        );
    }
}
