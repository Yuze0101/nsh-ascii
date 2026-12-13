//! Confirmation dialogs with alert-dialog semantics.

use nsh_core::prelude::*;

use super::dialog::modal;
use super::open::{OpenContext, trigger};
use crate::cn::cn;
use crate::{ButtonSize, ButtonVariant};

const CONTENT: &str = "relative z-50 flex w-full flex-col gap-4 rounded-none border-2 \
    border-foreground bg-background p-5 font-mono text-foreground outline-none";
const HEADER: &str = "flex flex-col gap-1";
const FOOTER: &str = "flex flex-row flex-wrap items-center justify-end gap-2 pt-2";
const TITLE: &str = "font-mono text-base font-bold uppercase tracking-wider";
const DESCRIPTION: &str = "text-sm leading-relaxed text-muted-foreground";

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum AlertDialogSize {
    /// Standard confirmation width.
    #[default]
    Default,
    /// Compact confirmation.
    Sm,
}

impl AlertDialogSize {
    fn classes(self) -> &'static str {
        match self {
            AlertDialogSize::Default => "sm:max-w-lg",
            AlertDialogSize::Sm => "max-w-xs",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct AlertDialogProps {
    /// Controlled open state.
    pub open: Prop<Option<bool>>,
    /// Initial open state when uncontrolled.
    #[prop(default)]
    pub default_open: Prop<bool>,
    /// Optional content that opens it.
    pub trigger: Prop<Option<Slot>>,
    /// Alert content, made on each opening.
    #[prop(lazy)]
    pub children: Prop<Children>,
}

#[derive(Debug, Clone, PartialEq, Event)]
pub enum AlertDialogEvent {
    /// The requested open state.
    #[args(open)]
    OpenChange(bool),
}

/// A modal that asks for an explicit confirmation.
#[component]
pub fn AlertDialog(props: AlertDialogProps, cx: Scope<AlertDialogEvent>) -> impl IntoElement {
    let state = OpenContext::new(props.open, props.default_open, move |open| {
        cx.emit(AlertDialogEvent::OpenChange(open))
    })
    .provide();
    view()
        .child(trigger(props.trigger, state.clone()))
        .child(modal(
            state,
            AccessibilityRole::AlertDialog,
            false,
            props.children,
        ))
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct AlertDialogContentProps {
    /// Standard or compact.
    #[prop(default)]
    pub size: Prop<AlertDialogSize>,
    /// Header, body and actions.
    pub children: Prop<Children>,
}

/// The hard-edged panel inside an [`AlertDialog`].
#[component]
pub fn AlertDialogContent(props: AlertDialogContentProps) -> impl IntoElement {
    view()
        .app_class(move || Some(cn([CONTENT, props.size.get().classes()])))
        .child(props.children)
}

/// Props for [`AlertDialogMedia`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AlertDialogMediaProps {
    /// The icon or glyph.
    pub children: Prop<Children>,
}

/// The leading icon area of a confirmation.
#[component]
pub fn AlertDialogMedia(props: AlertDialogMediaProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(
            "flex size-10 shrink-0 items-center justify-center border-2 border-foreground \
             bg-background font-mono text-sm font-bold text-accent-foreground",
        )))
        .child(props.children)
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct AlertDialogPartProps {
    /// Nested content.
    pub children: Prop<Children>,
}

/// The title and description area of an [`AlertDialogContent`].
#[component]
pub fn AlertDialogHeader(props: AlertDialogPartProps) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(HEADER)))
        .child(props.children)
}

/// The action row of an [`AlertDialogContent`].
#[component]
pub fn AlertDialogFooter(props: AlertDialogPartProps) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(FOOTER)))
        .child(props.children)
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct AlertDialogTextProps {
    /// The text shown and registered with the modal.
    pub text: Prop<SharedString>,
}

/// The title that names an [`AlertDialog`].
#[component]
pub fn AlertDialogTitle(props: AlertDialogTextProps) -> impl IntoElement {
    OpenContext::of("AlertDialogTitle").register_title(move || Some(props.text.get()));
    text(props.text).app_class(Some(SharedString::from(TITLE)))
}

/// Supporting text below an [`AlertDialogTitle`].
#[component]
pub fn AlertDialogDescription(props: AlertDialogTextProps) -> impl IntoElement {
    OpenContext::of("AlertDialogDescription").register_description(move || Some(props.text.get()));
    text(props.text).app_class(Some(SharedString::from(DESCRIPTION)))
}

#[derive(Debug, Clone, PartialEq, Props)]
pub struct AlertDialogActionProps {
    /// The button label.
    pub label: Prop<SharedString>,
    /// Optional visual variant.
    pub variant: Prop<Option<ButtonVariant>>,
    /// Button size.
    #[prop(default)]
    pub size: Prop<ButtonSize>,
}

#[derive(Debug, Clone, PartialEq, Event)]
pub enum AlertDialogActionEvent {
    /// The action was pressed and the dialog closed.
    Press,
}

fn action_button(
    props: AlertDialogActionProps,
    cx: Scope<AlertDialogActionEvent>,
    fallback: ButtonVariant,
    part: &str,
) -> crate::ButtonElement {
    let state = OpenContext::of(part);
    crate::button(props.label.get_untracked())
        .variant(props.variant.get_untracked().unwrap_or(fallback))
        .size(props.size.get_untracked())
        .on_press(move || {
            cx.emit(AlertDialogActionEvent::Press);
            state.set(false);
        })
}

/// The confirming action of an [`AlertDialog`].
#[component]
pub fn AlertDialogAction(
    props: AlertDialogActionProps,
    cx: Scope<AlertDialogActionEvent>,
) -> impl IntoElement {
    action_button(props, cx, ButtonVariant::Default, "AlertDialogAction")
}

/// The cancel action of an [`AlertDialog`].
#[component]
pub fn AlertDialogCancel(
    props: AlertDialogActionProps,
    cx: Scope<AlertDialogActionEvent>,
) -> impl IntoElement {
    action_button(props, cx, ButtonVariant::Outline, "AlertDialogCancel")
}

impl AlertDialogContentElement {
    /// `.size(AlertDialogSize::Sm)`.
    pub fn sm(self) -> Self {
        self.size(AlertDialogSize::Sm)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let mut classes = vec![CONTENT, HEADER, FOOTER, TITLE, DESCRIPTION];
        classes.push(AlertDialogSize::Default.classes());
        classes.push(AlertDialogSize::Sm.classes());
        let all = classes.join(" ");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
