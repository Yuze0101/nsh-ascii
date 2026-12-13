//! A square-cornered button with dot-pixel spacing and optional ASCII chrome.

use nsh_core::prelude::*;

use crate::cn::cn;

const BASE: &str = "inline-flex shrink-0 select-none items-center justify-center gap-2 \
    whitespace-nowrap rounded-none border-2 font-mono font-bold uppercase tracking-widest \
    transition motion-reduce:transition-none motion-reduce:animate-none active:translate-y-px \
    aria-busy:animate-pulse focus-visible:outline-none \
    focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none \
    disabled:border-border disabled:bg-muted disabled:text-muted-foreground \
    disabled:opacity-100 selected:bg-accent selected:text-accent-foreground";

/// The visual treatment of a button.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ButtonVariant {
    /// Inverted fill, the strongest action.
    #[default]
    Default,
    /// A bordered button on the page background.
    Outline,
    /// A dashed quiet frame, inverted on hover.
    Ghost,
    /// A destructive action.
    Destructive,
    /// A quieter fill.
    Secondary,
    /// Inline link styling.
    Link,
    /// Text-only ASCII chrome: `> LABEL_`.
    Ascii,
}

impl ButtonVariant {
    fn classes(self) -> &'static str {
        match self {
            ButtonVariant::Default => {
                "border-foreground bg-foreground text-background hover:bg-background hover:text-foreground"
            }
            ButtonVariant::Outline => {
                "border-foreground bg-background text-foreground hover:bg-foreground hover:text-background"
            }
            ButtonVariant::Ghost => {
                "border-dashed border-border bg-transparent text-foreground \
                 hover:bg-foreground hover:text-background"
            }
            ButtonVariant::Destructive => {
                "border-destructive bg-destructive text-background \
                 hover:bg-background hover:text-destructive"
            }
            ButtonVariant::Secondary => {
                "border-border bg-secondary text-secondary-foreground \
                 hover:border-foreground hover:bg-background"
            }
            ButtonVariant::Link => {
                "border-transparent bg-transparent px-0 text-accent-foreground underline \
                 underline-offset-4 hover:text-foreground"
            }
            ButtonVariant::Ascii => {
                "border-transparent bg-transparent px-0 text-foreground hover:bg-foreground hover:text-background"
            }
        }
    }
}

/// The size of a button.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ButtonSize {
    /// Compact.
    Sm,
    /// Standard.
    #[default]
    Md,
    /// Prominent.
    Lg,
}

impl ButtonSize {
    fn classes(self) -> &'static str {
        match self {
            ButtonSize::Sm => "h-8 px-2 text-xs",
            ButtonSize::Md => "h-10 px-3 text-sm",
            ButtonSize::Lg => "h-12 px-4 text-base",
        }
    }
}

fn button_classes(variant: ButtonVariant, size: ButtonSize) -> SharedString {
    cn([BASE, size.classes(), variant.classes()])
}

fn rendered_label(
    label: Option<SharedString>,
    variant: ButtonVariant,
    loading: bool,
) -> Option<SharedString> {
    if label.is_none() && !loading {
        return None;
    }
    let label = if loading {
        format!("[....] {}", label.unwrap_or_default())
            .trim_end()
            .to_owned()
    } else {
        label.unwrap_or_default().to_string()
    };
    Some(SharedString::from(match variant {
        ButtonVariant::Ascii => format!("> {label}_"),
        _ => label,
    }))
}

/// Props for [`Button`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ButtonProps {
    /// The visible label.
    pub label: Prop<Option<SharedString>>,
    /// The visual treatment.
    #[prop(default)]
    pub variant: Prop<ButtonVariant>,
    /// The control size.
    #[prop(default)]
    pub size: Prop<ButtonSize>,
    /// Blocks presses and applies the muted disabled surface.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Marks the action as running, blocks presses, and prefixes the visible
    /// label with the ASCII busy marker `[....]`.
    #[prop(default)]
    pub loading: Prop<bool>,
    /// Overrides the spoken label when the visible text is not enough.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// What activating it does, for screen readers.
    pub accessibility_hint: Prop<Option<SharedString>>,
    /// It is the chosen one of a set.
    #[prop(default)]
    pub selected: Prop<bool>,
    /// What it opens is open.
    #[prop(default)]
    pub expanded: Prop<bool>,
    /// It opens a popup the app shows itself.
    #[prop(default)]
    pub has_popup: Prop<bool>,
    /// How far outside its bounds presses still count.
    #[prop(default)]
    pub hit_slop: Prop<EdgeInsets>,
    /// Additional content after the label.
    pub children: Prop<Children>,
}

/// Events emitted by [`Button`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum ButtonEvent {
    /// The button was pressed.
    Press,
}

/// A dot-pixel button. Use `Ascii` for text-chrome actions such as `> RUN_`.
#[component]
pub fn Button(props: ButtonProps, cx: Scope<ButtonEvent>) -> impl IntoElement {
    let label = props.label;
    view()
        .role(AccessibilityRole::Button)
        .disabled(move || props.disabled.get() || props.loading.get())
        .cursor_pointer()
        .app_class(move || Some(button_classes(props.variant.get(), props.size.get())))
        .accessibility_state(move || AccessibilityState {
            busy: props.loading.get(),
            selected: props.selected.get(),
            expanded: if props.expanded.get() || props.has_popup.get() {
                Some(props.expanded.get())
            } else {
                None
            },
            has_popup: props.has_popup.get(),
            ..AccessibilityState::default()
        })
        .optional_hint(props.accessibility_hint)
        .hit_slop(props.hit_slop)
        .label(move || {
            props
                .accessibility_label
                .get()
                .or_else(|| label.get())
                .unwrap_or_else(|| {
                    if props.loading.get() {
                        SharedString::from("Loading")
                    } else {
                        SharedString::default()
                    }
                })
        })
        .on_press(move || cx.emit(ButtonEvent::Press))
        .child(dynamic(move || {
            rendered_label(label.get(), props.variant.get(), props.loading.get())
                .map(|value| text(value).into_element())
        }))
        .child(props.children)
}

impl ButtonElement {
    /// `.variant(ButtonVariant::Outline)`.
    pub fn outline(self) -> Self {
        self.variant(ButtonVariant::Outline)
    }

    /// `.variant(ButtonVariant::Ghost)`.
    pub fn ghost(self) -> Self {
        self.variant(ButtonVariant::Ghost)
    }

    /// `.variant(ButtonVariant::Destructive)`.
    pub fn destructive(self) -> Self {
        self.variant(ButtonVariant::Destructive)
    }

    /// `.variant(ButtonVariant::Secondary)`.
    pub fn secondary(self) -> Self {
        self.variant(ButtonVariant::Secondary)
    }

    /// `.variant(ButtonVariant::Link)`.
    pub fn link(self) -> Self {
        self.variant(ButtonVariant::Link)
    }

    /// `.variant(ButtonVariant::Ascii)`.
    pub fn ascii(self) -> Self {
        self.variant(ButtonVariant::Ascii)
    }

    /// `.size(ButtonSize::Sm)`.
    pub fn sm(self) -> Self {
        self.size(ButtonSize::Sm)
    }

    /// `.size(ButtonSize::Lg)`.
    pub fn lg(self) -> Self {
        self.size(ButtonSize::Lg)
    }
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Button>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let variants = [
            ButtonVariant::Default,
            ButtonVariant::Outline,
            ButtonVariant::Ghost,
            ButtonVariant::Destructive,
            ButtonVariant::Secondary,
            ButtonVariant::Link,
            ButtonVariant::Ascii,
        ];
        let sizes = [ButtonSize::Sm, ButtonSize::Md, ButtonSize::Lg];
        let unknown: Vec<String> = variants
            .into_iter()
            .flat_map(|variant| {
                sizes
                    .into_iter()
                    .map(move |size| button_classes(variant, size))
            })
            .flat_map(|classes| crate::cn::unknown_classes(classes.as_ref()))
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }

    #[test]
    fn ghost_rests_on_a_dashed_quiet_frame() {
        let ghost = button_classes(ButtonVariant::Ghost, ButtonSize::Md);
        let classes = ghost.as_ref();
        for required in [
            "border-dashed",
            "border-border",
            "bg-transparent",
            "text-foreground",
            "hover:bg-foreground",
            "hover:text-background",
        ] {
            assert!(
                classes.split_whitespace().any(|class| class == required),
                "a ghost button keeps {required}: {classes}"
            );
        }
    }

    #[test]
    fn loading_adds_a_busy_marker_without_changing_the_spoken_label() {
        assert_eq!(
            rendered_label(
                Some(SharedString::from("Save")),
                ButtonVariant::Default,
                true
            )
            .as_deref(),
            Some("[....] Save")
        );
        assert_eq!(
            rendered_label(Some(SharedString::from("Run")), ButtonVariant::Ascii, true).as_deref(),
            Some("> [....] Run_")
        );
        assert_eq!(
            rendered_label(None, ButtonVariant::Default, true).as_deref(),
            Some("[....]")
        );
        assert_eq!(rendered_label(None, ButtonVariant::Default, false), None);
    }
}
