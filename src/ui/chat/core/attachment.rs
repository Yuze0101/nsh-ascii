//! A hard-edged file attachment card.

use nsh_core::prelude::*;

use crate::cn::cn;

const BASE: &str =
    "flex w-full flex-row items-center gap-3 rounded-none border-2 bg-background p-3 font-mono";
const GLYPH: &str = "flex h-10 w-12 shrink-0 items-center justify-center border-2 \
    font-mono text-[10px] font-bold uppercase tracking-widest";
const CONTENT: &str = "flex min-w-0 flex-1 flex-col gap-1";
const NAME: &str = "truncate font-mono text-xs font-bold uppercase tracking-wider";
const META: &str = "truncate font-mono text-[10px] text-muted-foreground";
const STATUS: &str = "font-mono text-[10px] font-bold uppercase tracking-widest";
const ACTIONS: &str = "flex shrink-0 flex-row items-center gap-2";

/// The lifecycle state of an [`Attachment`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum AttachmentStatus {
    /// The file is available.
    #[default]
    Ready,
    /// The file is still being transferred.
    Uploading,
    /// The transfer failed.
    Error,
}

impl AttachmentStatus {
    fn classes(self) -> (&'static str, &'static str, &'static str) {
        match self {
            AttachmentStatus::Ready => (
                "border-foreground",
                "border-foreground bg-foreground text-background",
                "text-muted-foreground",
            ),
            AttachmentStatus::Uploading => (
                "border-primary",
                "border-primary bg-primary text-primary-foreground",
                "text-accent-foreground",
            ),
            AttachmentStatus::Error => (
                "border-destructive",
                "border-destructive bg-destructive text-background",
                "text-destructive",
            ),
        }
    }

    fn label(self) -> &'static str {
        match self {
            AttachmentStatus::Ready => "ready",
            AttachmentStatus::Uploading => "uploading",
            AttachmentStatus::Error => "error",
        }
    }
}

/// Props for [`Attachment`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AttachmentProps {
    /// The file name.
    pub name: Prop<Option<SharedString>>,
    /// Size, type or timestamp shown below the name.
    pub meta: Prop<Option<SharedString>>,
    /// A short printable-ASCII glyph; `FILE` by default.
    pub glyph: Prop<Option<SharedString>>,
    /// The attachment state.
    #[prop(default)]
    pub status: Prop<AttachmentStatus>,
    /// The name spoken by screen readers, when the visible name is not enough.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Optional trailing actions.
    pub children: Prop<Children>,
}

/// A file attachment row with name, metadata, ASCII glyph and state.
#[component]
pub fn Attachment(props: AttachmentProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let name = props.name;
    let meta = props.meta;
    let glyph = props.glyph;
    view()
        .role(AccessibilityRole::Group)
        .label(move || {
            props
                .accessibility_label
                .get()
                .or_else(|| name.get())
                .unwrap_or_default()
        })
        .app_class(move || {
            let (border, _, _) = props.status.get().classes();
            Some(cn([BASE, border]))
        })
        .child(
            text(move || glyph.get().unwrap_or_else(|| SharedString::from("FILE"))).app_class(
                move || {
                    let (_, glyph, _) = props.status.get().classes();
                    Some(cn([GLYPH, glyph]))
                },
            ),
        )
        .child(
            view()
                .app_class(Some(SharedString::from(CONTENT)))
                .child(dynamic(move || {
                    name.get().map(|name| {
                        text(name)
                            .app_class(Some(SharedString::from(NAME)))
                            .into_element()
                    })
                }))
                .child(dynamic(move || {
                    meta.get().map(|meta| {
                        text(meta)
                            .app_class(Some(SharedString::from(META)))
                            .into_element()
                    })
                }))
                .child(text(move || props.status.get().label()).app_class(move || {
                    let (_, _, status) = props.status.get().classes();
                    Some(cn([STATUS, status]))
                })),
        )
        .child(
            view()
                .app_class(Some(SharedString::from(ACTIONS)))
                .child(props.children),
        )
}

impl AttachmentElement {
    /// `.status(AttachmentStatus::Uploading)`.
    pub fn uploading(self) -> Self {
        self.status(AttachmentStatus::Uploading)
    }

    /// `.status(AttachmentStatus::Error)`.
    pub fn error(self) -> Self {
        self.status(AttachmentStatus::Error)
    }
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Attachment>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let mut unknown = Vec::new();
        for status in [
            AttachmentStatus::Ready,
            AttachmentStatus::Uploading,
            AttachmentStatus::Error,
        ] {
            let (border, glyph, label) = status.classes();
            let all = cn([
                BASE, GLYPH, CONTENT, NAME, META, STATUS, ACTIONS, border, glyph, label,
            ]);
            unknown.extend(crate::cn::unknown_classes(all.as_ref()));
        }
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
