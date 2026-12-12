//! A field label and message composition.

use nsh_core::prelude::*;

const ROOT: &str = "flex flex-col gap-2";
const LABEL: &str = "flex flex-row items-center gap-1 font-mono text-xs font-bold uppercase \
    tracking-widest text-foreground";
const PREFIX: &str = "text-accent-foreground";
const DESCRIPTION: &str = "font-mono text-xs leading-relaxed text-muted-foreground";
const ERROR: &str = "font-mono text-xs font-bold text-destructive";
const REQUIRED: &str = "text-destructive";

/// Props for [`Field`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct FieldProps {
    /// The field label.
    pub label: Prop<Option<SharedString>>,
    /// Help text below the control.
    pub description: Prop<Option<SharedString>>,
    /// Error text below the control.
    pub error: Prop<Option<SharedString>>,
    /// Shows a required marker.
    #[prop(default)]
    pub required: Prop<bool>,
    /// The control or controls.
    pub children: Prop<Children>,
}

/// A labelled form row with description and error messages.
#[component]
pub fn Field(props: FieldProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    let description = props.description;
    let error = props.error;
    view()
        .app_class(Some(SharedString::from(ROOT)))
        .child(dynamic(move || {
            label.get().map(|label| {
                view()
                    .app_class(Some(SharedString::from(LABEL)))
                    .child(text(">").app_class(Some(SharedString::from(PREFIX))))
                    .child(text(label))
                    .child(dynamic(move || {
                        props.required.get().then(|| {
                            text("*")
                                .app_class(Some(SharedString::from(REQUIRED)))
                                .into_element()
                        })
                    }))
                    .into_element()
            })
        }))
        .child(props.children)
        .child(dynamic(move || {
            description.get().map(|description| {
                text(description)
                    .app_class(Some(SharedString::from(DESCRIPTION)))
                    .into_element()
            })
        }))
        .child(dynamic(move || {
            error.get().map(|error| {
                text(format!("[!] {error}"))
                    .app_class(Some(SharedString::from(ERROR)))
                    .into_element()
            })
        }))
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Field>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{ROOT} {LABEL} {PREFIX} {DESCRIPTION} {ERROR} {REQUIRED}");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
