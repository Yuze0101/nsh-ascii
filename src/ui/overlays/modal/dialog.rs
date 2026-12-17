//! Hard-edged modal dialogs on `nsh/base`'s modal layer.
//!
//! NSH 0.9 themes have no dedicated overlay token. The backdrop therefore
//! uses the semantic `muted-foreground` token at half opacity: it remains a
//! readable neutral scrim in both light and dark themes without assuming the
//! backdrop is black.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};
use crate::ui::foundation::print::{PrintContext, print_cursor};

#[cfg(test)]
use super::open::TRIGGER;
use super::open::{OpenContext, close, trigger, trigger_button};

pub(crate) const OVERLAY: &str = "fixed inset-0 z-50 bg-muted-foreground/50";
pub(crate) const CENTER: &str = "fixed inset-0 z-50 flex items-center justify-center p-4";
const CONTENT: &str = "relative z-50 flex w-full flex-col gap-4 rounded-none border \
    border-border bg-popover p-6 font-mono text-popover-foreground outline-none sm:max-w-lg";
const CLOSE: &str = "absolute right-4 top-4 h-8 w-8 cursor-pointer items-center justify-center \
    border border-border bg-card font-mono text-xs font-semibold text-foreground \
    hover:border-foreground hover:bg-secondary hover:text-foreground active:translate-y-px \
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const HEADER: &str = "flex flex-col gap-1 pr-10";
const FOOTER: &str = "flex flex-row flex-wrap items-center justify-end gap-2 pt-2";
const TITLE: &str = "font-[family-name:Doto,monospace] text-lg font-bold tracking-tight";
const DESCRIPTION: &str = "text-sm leading-relaxed text-muted-foreground";

/// Shows the modal overlay while `state` is open; `content` draws the card.
pub(crate) fn modal(
    state: OpenContext,
    role: AccessibilityRole,
    overlay_closes: bool,
    content: impl Fn() -> AnyElement + 'static,
) -> AnyElement {
    let shown = state.clone();
    when(
        move || shown.get(),
        move || {
            let title = state.title;
            let description = state.description;
            let cancel = state.clone();
            let press = state.clone();
            let print = PrintContext::new();
            provide_context(print);
            print.arm();
            nsh_base::dialog()
                .role(role)
                .animation(ModalAnimation::None)
                .label(move || title.get().unwrap_or_default())
                .accessibility_description(move || description.get().unwrap_or_default())
                .on_cancel(move || cancel.set(false))
                .flex_1()
                .child(
                    view()
                        .app_class(Some(SharedString::from(OVERLAY)))
                        .focusable(false)
                        .on_press(move || {
                            if overlay_closes {
                                press.set(false);
                            }
                        }),
                )
                .child(
                    view()
                        .app_class(Some(SharedString::from(CENTER)))
                        .pointer_events(PointerEvents::BoxNone)
                        .child(content()),
                )
        },
    )
    .into_element()
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct DialogProps {
    /// Controlled open state.
    pub open: Prop<Option<bool>>,
    /// Initial open state when uncontrolled.
    #[prop(default)]
    pub default_open: Prop<bool>,
    /// Optional content that toggles the dialog. Prefer a [`DialogTrigger`]
    /// child; this slot remains for backward compatibility.
    pub trigger: Prop<Option<Slot>>,
    /// The [`DialogTrigger`] and [`DialogContent`] parts.
    #[prop(lazy)]
    pub children: Prop<Children>,
}

#[derive(Debug, Clone, PartialEq, Event)]
pub enum DialogEvent {
    /// The requested open state.
    #[args(open)]
    OpenChange(bool),
}

/// A modal dialog with native focus containment and Escape dismissal.
#[component]
pub fn Dialog(props: DialogProps, cx: Scope<DialogEvent>) -> impl IntoElement {
    let state = OpenContext::new(props.open, props.default_open, move |open| {
        cx.emit(DialogEvent::OpenChange(open))
    })
    .provide();
    view()
        .child(trigger(props.trigger, state))
        .child(props.children)
}

/// Props for [`DialogTrigger`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct DialogTriggerProps {
    /// Visible label.
    pub label: Prop<Option<SharedString>>,
    /// Spoken name, when the label is not enough.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Blocks opening.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Additional content after the label.
    pub children: Prop<Children>,
}

/// The pressable that opens and closes a [`Dialog`].
#[component]
pub fn DialogTrigger(props: DialogTriggerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let state = OpenContext::of("DialogTrigger");
    trigger_button(
        state,
        props.label,
        props.accessibility_label,
        props.disabled,
        props.children,
    )
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct DialogContentProps {
    /// Shows the corner close button.
    #[prop(default = true)]
    pub show_close_button: Prop<bool>,
    /// Header, body and footer, made on each opening.
    #[prop(lazy)]
    pub children: Prop<Children>,
}

pub(crate) fn close_button(state: OpenContext) -> View {
    view()
        .role(AccessibilityRole::Button)
        .label("Close")
        .cursor_pointer()
        .app_class(Some(SharedString::from(CLOSE)))
        .on_press(move || state.set(false))
        .child(pixel_icon_inline(
            "close",
            PixelIconSize::Sm,
            PixelIconTone::Inherit,
        ))
}

/// The hard-edged panel inside a [`Dialog`]. It draws the dialog overlay
/// while the dialog is open.
#[component]
pub fn DialogContent(props: DialogContentProps) -> impl IntoElement {
    let state = OpenContext::of("DialogContent");
    let closer = state.clone();
    modal(state, AccessibilityRole::Dialog, true, move || {
        let closer = closer.clone();
        view()
            .test_id("dialog-panel")
            .app_class(Some(SharedString::from(CONTENT)))
            .child(props.children)
            .child(when(
                move || props.show_close_button.get(),
                move || close_button(closer.clone()),
            ))
            .into_element()
    })
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct DialogPartProps {
    /// Nested content.
    pub children: Prop<Children>,
}

/// The title and description area of a [`DialogContent`].
#[component]
pub fn DialogHeader(props: DialogPartProps) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(HEADER)))
        .child(props.children)
}

/// The action row of a [`DialogContent`].
#[component]
pub fn DialogFooter(props: DialogPartProps) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(FOOTER)))
        .child(props.children)
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct DialogTextProps {
    /// The text shown and registered with the modal.
    pub text: Prop<SharedString>,
}

/// The title that names a [`Dialog`].
#[component]
pub fn DialogTitle(props: DialogTextProps) -> impl IntoElement {
    OpenContext::of("DialogTitle").register_title(move || Some(props.text.get()));
    let value = props.text;
    if let Some(print) = use_context::<PrintContext>() {
        let slot = print.slot();
        view()
            .app_class(Some(SharedString::from("flex flex-row items-start gap-1")))
            .child(
                text(move || value.get()).app_class(move || Some(cn([TITLE, print.hidden(slot)]))),
            )
            .child(print_cursor(print, slot, TITLE))
            .into_element()
    } else {
        text(value)
            .app_class(Some(SharedString::from(TITLE)))
            .into_element()
    }
}

/// Supporting text below a [`DialogTitle`].
#[component]
pub fn DialogDescription(props: DialogTextProps) -> impl IntoElement {
    OpenContext::of("DialogDescription").register_description(move || Some(props.text.get()));
    let value = props.text;
    if let Some(print) = use_context::<PrintContext>() {
        let slot = print.slot();
        view()
            .app_class(Some(SharedString::from("flex flex-row items-start gap-1")))
            .child(
                text(move || value.get())
                    .app_class(move || Some(cn([DESCRIPTION, print.hidden(slot)]))),
            )
            .child(print_cursor(print, slot, "text-sm leading-relaxed"))
            .into_element()
    } else {
        text(value)
            .app_class(Some(SharedString::from(DESCRIPTION)))
            .into_element()
    }
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct DialogCloseProps {
    /// The app's element that closes the dialog.
    pub button: Prop<Option<Slot>>,
}

/// An app-provided element that closes a [`Dialog`].
#[component]
pub fn DialogClose(props: DialogCloseProps) -> impl IntoElement {
    view().child(close(props.button, "DialogClose"))
}

#[cfg(test)]
pub(crate) fn all_classes() -> SharedString {
    cn([
        OVERLAY,
        CENTER,
        CONTENT,
        CLOSE,
        HEADER,
        FOOTER,
        TITLE,
        DESCRIPTION,
        TRIGGER,
        "flex flex-row items-start gap-1",
        "text-sm leading-relaxed",
        "invisible",
        "bg-primary",
        "text-primary-foreground",
        "text-primary",
    ])
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(super::all_classes().as_ref());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
