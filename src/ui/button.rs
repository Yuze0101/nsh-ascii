//! A square-cornered button with dot-pixel spacing and optional ASCII chrome.

use std::time::Duration;

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::matrix::BRAILLE_FRAMES;

const STEP_INTERVAL: Duration = Duration::from_millis(90);

const BASE: &str = "inline-flex shrink-0 select-none items-center justify-center gap-2 \
    whitespace-nowrap rounded-none border font-mono font-bold uppercase tracking-widest \
    transition motion-reduce:transition-none motion-reduce:animate-none active:translate-y-px \
    focus-visible:outline-none \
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
                "border-foreground bg-foreground text-background \
                 hover:border-primary hover:bg-primary hover:text-primary-foreground"
            }
            ButtonVariant::Outline => {
                "border-border bg-card text-foreground \
                 hover:border-foreground hover:bg-secondary hover:text-foreground"
            }
            ButtonVariant::Ghost => {
                "border-dashed border-border bg-transparent text-foreground \
                 hover:border-foreground hover:bg-secondary hover:text-foreground"
            }
            ButtonVariant::Destructive => {
                "border-destructive bg-destructive text-primary-foreground \
                 hover:bg-card hover:text-destructive"
            }
            ButtonVariant::Secondary => {
                "border-border bg-secondary text-secondary-foreground \
                 hover:border-foreground hover:bg-card hover:text-foreground"
            }
            ButtonVariant::Link => {
                "border-transparent bg-transparent px-0 text-primary underline \
                 underline-offset-4 hover:text-foreground"
            }
            ButtonVariant::Ascii => {
                "border-transparent bg-transparent px-0 text-foreground hover:text-primary"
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

fn rendered_label_frame(
    label: Option<SharedString>,
    variant: ButtonVariant,
    loading: bool,
    frame: usize,
) -> Option<SharedString> {
    if label.is_none() && !loading {
        return None;
    }
    let glyph = BRAILLE_FRAMES[frame % BRAILLE_FRAMES.len()];
    let label = if loading {
        format!("[{glyph}] {}", label.unwrap_or_default())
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

#[cfg(test)]
fn rendered_label(
    label: Option<SharedString>,
    variant: ButtonVariant,
    loading: bool,
) -> Option<SharedString> {
    rendered_label_frame(label, variant, loading, 0)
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
    let tick = signal(0usize);
    effect(move || {
        if !props.loading.get() {
            return;
        }
        let task = set_interval(STEP_INTERVAL, move || {
            tick.update(|n| *n = n.wrapping_add(1));
        });
        cleanup(move || task.cancel());
    });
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
            rendered_label_frame(
                label.get(),
                props.variant.get(),
                props.loading.get(),
                tick.get(),
            )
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

// --- IconButton -------------------------------------------------------------

const ICON_BASE: &str = "inline-flex shrink-0 select-none items-center justify-center \
    rounded-none border font-mono font-bold transition \
    motion-reduce:transition-none motion-reduce:animate-none active:translate-y-px \
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring \
    disabled:pointer-events-none disabled:border-border disabled:bg-muted \
    disabled:text-muted-foreground disabled:opacity-100 selected:bg-accent \
    selected:text-accent-foreground";

/// The visual treatment of an [`IconButton`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum IconButtonVariant {
    /// Bare until the pointer is over it.
    Ghost,
    /// A bordered action on the page surface.
    #[default]
    Outline,
    /// A quieter fill.
    Secondary,
    /// A destructive action.
    Destructive,
}

impl IconButtonVariant {
    fn classes(self) -> &'static str {
        match self {
            IconButtonVariant::Ghost => {
                "border-transparent bg-transparent text-foreground \
                 hover:border-border hover:bg-secondary hover:text-foreground"
            }
            IconButtonVariant::Outline => {
                "border-border bg-card text-foreground \
                 hover:border-foreground hover:bg-secondary hover:text-foreground"
            }
            IconButtonVariant::Secondary => {
                "border-border bg-secondary text-secondary-foreground \
                 hover:border-foreground hover:bg-card hover:text-foreground"
            }
            IconButtonVariant::Destructive => {
                "border-destructive bg-card text-destructive \
                 hover:bg-destructive hover:text-primary-foreground"
            }
        }
    }
}

/// The size of an [`IconButton`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum IconButtonSize {
    /// 24 points square.
    Xs,
    /// 28 points square.
    Sm,
    /// 32 points square.
    #[default]
    Md,
    /// 40 points square.
    Lg,
}

impl IconButtonSize {
    fn classes(self) -> &'static str {
        match self {
            IconButtonSize::Xs => "size-6 text-[11px]",
            IconButtonSize::Sm => "size-7 text-xs",
            IconButtonSize::Md => "size-8 text-xs",
            IconButtonSize::Lg => "size-10 text-sm",
        }
    }
}

/// Props for [`IconButton`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct IconButtonProps {
    /// The accessible name; an icon alone has no text to derive one from.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// A glyph drawn as the button's surface, in printable ASCII.
    pub glyph: Prop<Option<SharedString>>,
    /// The visual treatment.
    #[prop(default)]
    pub variant: Prop<IconButtonVariant>,
    /// The control size.
    #[prop(default)]
    pub size: Prop<IconButtonSize>,
    /// Blocks presses and applies the muted disabled surface.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Marks the action as running, blocks presses.
    #[prop(default)]
    pub loading: Prop<bool>,
    /// It is the chosen one of a set.
    #[prop(default)]
    pub selected: Prop<bool>,
    /// What it opens is open.
    #[prop(default)]
    pub expanded: Prop<bool>,
    /// It opens a popup the app shows itself.
    #[prop(default)]
    pub has_popup: Prop<bool>,
    /// Additional content, drawn after the glyph.
    pub children: Prop<Children>,
}

/// Events emitted by [`IconButton`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum IconButtonEvent {
    /// The button was pressed.
    Press,
}

/// A square glyph-only button that requires an accessible name.
#[component]
pub fn IconButton(props: IconButtonProps, cx: Scope<IconButtonEvent>) -> impl IntoElement {
    let glyph = props.glyph;
    let label = props.accessibility_label;
    view()
        .role(AccessibilityRole::Button)
        .disabled(move || props.disabled.get() || props.loading.get())
        .cursor_pointer()
        .optional_label(props.accessibility_label)
        .app_class(move || {
            Some(cn([
                ICON_BASE,
                props.size.get().classes(),
                props.variant.get().classes(),
            ]))
        })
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
        .on_press(move || cx.emit(IconButtonEvent::Press))
        .child(dynamic(move || {
            glyph.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

impl IconButtonElement {
    /// `.variant(IconButtonVariant::Ghost)`.
    pub fn ghost(self) -> Self {
        self.variant(IconButtonVariant::Ghost)
    }

    /// `.variant(IconButtonVariant::Outline)`.
    pub fn outline(self) -> Self {
        self.variant(IconButtonVariant::Outline)
    }

    /// `.variant(IconButtonVariant::Secondary)`.
    pub fn secondary(self) -> Self {
        self.variant(IconButtonVariant::Secondary)
    }

    /// `.variant(IconButtonVariant::Destructive)`.
    pub fn destructive(self) -> Self {
        self.variant(IconButtonVariant::Destructive)
    }

    /// `.size(IconButtonSize::Xs)`.
    pub fn xs(self) -> Self {
        self.size(IconButtonSize::Xs)
    }

    /// `.size(IconButtonSize::Sm)`.
    pub fn sm(self) -> Self {
        self.size(IconButtonSize::Sm)
    }

    /// `.size(IconButtonSize::Lg)`.
    pub fn lg(self) -> Self {
        self.size(IconButtonSize::Lg)
    }
}

// --- RoundButton ------------------------------------------------------------

const ROUND_BASE: &str = "inline-flex shrink-0 select-none items-center justify-center \
    rounded-none border font-mono font-bold transition \
    motion-reduce:transition-none motion-reduce:animate-none active:translate-y-px \
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring \
    disabled:pointer-events-none disabled:border-border disabled:bg-muted \
    disabled:text-muted-foreground disabled:opacity-100 selected:bg-accent \
    selected:text-accent-foreground";

/// The visual treatment of a [`RoundButton`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum RoundButtonVariant {
    /// The accent fill, the strongest glyph-only action.
    #[default]
    Default,
    /// A quieter fill on the page surface.
    Secondary,
}

impl RoundButtonVariant {
    fn classes(self) -> &'static str {
        match self {
            RoundButtonVariant::Default => {
                "border-foreground bg-foreground text-background \
                 hover:border-primary hover:bg-primary hover:text-primary-foreground"
            }
            RoundButtonVariant::Secondary => {
                "border-border bg-secondary text-secondary-foreground \
                 hover:border-foreground hover:bg-card hover:text-foreground"
            }
        }
    }
}

fn round_button_classes(variant: RoundButtonVariant, size: ButtonSize) -> SharedString {
    cn([ROUND_BASE, round_size_classes(size), variant.classes()])
}

fn round_size_classes(size: ButtonSize) -> &'static str {
    match size {
        ButtonSize::Sm => "size-8 text-xs",
        ButtonSize::Md => "size-10 text-sm",
        ButtonSize::Lg => "size-12 text-base",
    }
}

/// Props for [`RoundButton`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct RoundButtonProps {
    /// The accessible name; a glyph alone has no text to derive one from, so
    /// this is required in practice.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// A glyph drawn as the button's surface, in printable ASCII.
    pub glyph: Prop<Option<SharedString>>,
    /// The visual treatment.
    #[prop(default)]
    pub variant: Prop<RoundButtonVariant>,
    /// The control size, reused from [`ButtonSize`].
    #[prop(default)]
    pub size: Prop<ButtonSize>,
    /// Blocks presses and applies the muted disabled surface.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// It is the chosen one of a set.
    #[prop(default)]
    pub selected: Prop<bool>,
    /// Additional content, drawn after the glyph.
    pub children: Prop<Children>,
}

/// Events emitted by [`RoundButton`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum RoundButtonEvent {
    /// The button was pressed.
    Press,
}

/// A square, glyph-only round action that requires an accessible name. The
/// reference draws a circle; in this square-cornered language it keeps
/// `rounded-none` and reads as a compact glyph chip.
#[component]
pub fn RoundButton(props: RoundButtonProps, cx: Scope<RoundButtonEvent>) -> impl IntoElement {
    let glyph = props.glyph;
    view()
        .role(AccessibilityRole::Button)
        .disabled(props.disabled)
        .cursor_pointer()
        .optional_label(props.accessibility_label)
        .app_class(move || Some(round_button_classes(props.variant.get(), props.size.get())))
        .accessibility_state(move || AccessibilityState {
            selected: props.selected.get(),
            ..AccessibilityState::default()
        })
        .on_press(move || cx.emit(RoundButtonEvent::Press))
        .child(dynamic(move || {
            glyph.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

impl RoundButtonElement {
    /// `.variant(RoundButtonVariant::Secondary)`.
    pub fn secondary(self) -> Self {
        self.variant(RoundButtonVariant::Secondary)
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

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Button>();
    registry.register::<IconButton>();
    registry.register::<RoundButton>();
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
            "hover:border-foreground",
            "hover:bg-secondary",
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
            Some("[⠋] Save")
        );
        assert_eq!(
            rendered_label(Some(SharedString::from("Run")), ButtonVariant::Ascii, true).as_deref(),
            Some("> [⠋] Run_")
        );
        assert_eq!(
            rendered_label(None, ButtonVariant::Default, true).as_deref(),
            Some("[⠋]")
        );
        assert_eq!(rendered_label(None, ButtonVariant::Default, false), None);
    }

    #[test]
    fn round_button_classes_are_known_and_square() {
        let variants = [RoundButtonVariant::Default, RoundButtonVariant::Secondary];
        let sizes = [ButtonSize::Sm, ButtonSize::Md, ButtonSize::Lg];
        let unknown: Vec<String> = variants
            .into_iter()
            .flat_map(|variant| {
                sizes
                    .into_iter()
                    .map(move |size| round_button_classes(variant, size))
            })
            .flat_map(|classes| crate::cn::unknown_classes(classes.as_ref()))
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
        let classes = round_button_classes(RoundButtonVariant::Default, ButtonSize::Md);
        let classes = classes.as_ref();
        assert!(
            classes
                .split_whitespace()
                .any(|class| class == "rounded-none"),
            "a round button keeps square corners in this language: {classes}"
        );
        assert!(
            classes.split_whitespace().any(|class| class == "size-10"),
            "middle size is a 10-point square: {classes}"
        );
    }
}
