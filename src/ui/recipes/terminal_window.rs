//! A terminal window built from hard-edged library surfaces.

use nsh_core::prelude::*;

use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};

const ROOT: &str = "flex w-full flex-col overflow-hidden rounded-none border \
    border-border bg-card font-mono text-foreground";
const BAR: &str = "flex flex-row items-center justify-between gap-3 border-b \
    border-border bg-foreground px-3 py-2 text-background";
const TITLE: &str = "font-mono text-xs font-bold uppercase tracking-widest";
const STATUS: &str = "font-mono text-[11px] font-bold uppercase tracking-wider text-background";
const CONTENT: &str = "flex min-h-32 flex-col gap-3 p-4";
const FOOTER: &str = "flex flex-row items-center justify-between gap-3 border-t \
    border-border bg-card px-3 py-2";

/// Props for [`TerminalWindow`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TerminalWindowProps {
    /// Window title.
    pub title: Prop<Option<SharedString>>,
    /// Short status shown at the right of the title bar.
    pub status: Prop<Option<SharedString>>,
    /// Optional prompt or footer text.
    pub prompt: Prop<Option<SharedString>>,
    /// Optional trailing actions.
    pub actions: Prop<Option<Slot>>,
    /// Window content.
    pub children: Prop<Children>,
}

/// A terminal window with title bar, content and footer.
#[component]
pub fn TerminalWindow(props: TerminalWindowProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let title = props.title;
    let status = props.status;
    let prompt = props.prompt;
    view()
        .app_class(Some(SharedString::from(ROOT)))
        .child(
            view()
                .app_class(Some(SharedString::from(BAR)))
                .child(
                    view()
                        .flex_row()
                        .items_center()
                        .gap_2()
                        .child(text("::"))
                        .child(dynamic(move || {
                            title.get().map(|title| {
                                text(title)
                                    .app_class(Some(SharedString::from(TITLE)))
                                    .into_element()
                            })
                        })),
                )
                .child(dynamic(move || {
                    status.get().map(|status| {
                        text(format!("[ ● {status} ]"))
                            .app_class(Some(SharedString::from(STATUS)))
                            .into_element()
                    })
                })),
        )
        .child(
            view()
                .app_class(Some(SharedString::from(CONTENT)))
                .child(props.children),
        )
        .child(
            view()
                .app_class(Some(SharedString::from(FOOTER)))
                .child(
                    view()
                        .flex_row()
                        .items_center()
                        .gap_2()
                        .child(pixel_icon_inline(
                            "terminal",
                            PixelIconSize::Xs,
                            PixelIconTone::Primary,
                        ))
                        .child(dynamic(move || {
                            prompt.get().map(|prompt| text(prompt).into_element())
                        })),
                )
                .child(props.actions.place(|actions| actions)),
        )
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<TerminalWindow>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = [
            super::ROOT,
            super::BAR,
            super::TITLE,
            super::STATUS,
            super::CONTENT,
            super::FOOTER,
        ]
        .join(" ");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
