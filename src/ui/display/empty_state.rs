//! A centered empty state with an ASCII marker.

use nsh_core::prelude::*;

use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon};

const BASE: &str = "flex flex-col items-center justify-center gap-3 border border-dashed \
    border-border bg-background p-8 text-center";
const GLYPH: &str = "font-mono text-3xl font-bold tracking-widest text-foreground";
const TITLE: &str = "font-[family-name:Doto,monospace] text-base font-bold tracking-tight";
const DESCRIPTION: &str = "max-w-md text-sm leading-relaxed text-muted-foreground";
const HEADER: &str = "flex flex-col items-center gap-2";
const MEDIA: &str = "flex items-center justify-center";
const CONTENT: &str = "flex flex-row flex-wrap items-center justify-center gap-2";

/// Props for [`EmptyState`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct EmptyStateProps {
    /// Optional Pixelarticons name shown above the title (takes precedence over `glyph`).
    pub icon: Prop<Option<SharedString>>,
    /// A large decorative ASCII marker, such as `[ ]` or `//`; use `icon` for
    /// PixelIcon iconography.
    pub glyph: Prop<Option<SharedString>>,
    /// The state's title.
    pub title: Prop<Option<SharedString>>,
    /// An explanatory sentence.
    pub description: Prop<Option<SharedString>>,
    /// Optional action content.
    pub children: Prop<Children>,
}

/// Props for content-only [`EmptyState`] parts.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct EmptyPartProps {
    /// The part's content.
    pub children: Prop<Children>,
}

/// Props for [`EmptyStateTitle`] and [`EmptyStateDescription`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct EmptyTextProps {
    /// The text.
    pub text: Prop<Option<SharedString>>,
    /// Additional content.
    pub children: Prop<Children>,
}

/// A dashed, centered empty state with a printable-ASCII marker.
#[component]
pub fn EmptyState(props: EmptyStateProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let icon = props.icon;
    let glyph = props.glyph;
    let title = props.title;
    let description = props.description;
    view()
        .app_class(Some(SharedString::from(BASE)))
        .child(dynamic(move || {
            if let Some(name) = icon.get() {
                return Some(
                    pixel_icon()
                        .name(name)
                        .size(PixelIconSize::Xl)
                        .tone(PixelIconTone::Muted)
                        .into_element(),
                );
            }
            glyph.get().map(|value| {
                text(value)
                    .app_class(Some(SharedString::from(GLYPH)))
                    .into_element()
            })
        }))
        .child(dynamic(move || {
            title.get().map(|value| {
                text(value)
                    .app_class(Some(SharedString::from(TITLE)))
                    .into_element()
            })
        }))
        .child(dynamic(move || {
            description.get().map(|value| {
                text(value)
                    .app_class(Some(SharedString::from(DESCRIPTION)))
                    .into_element()
            })
        }))
        .child(props.children)
}

/// The title, description and media block of an empty state.
#[component]
pub fn EmptyStateHeader(props: EmptyPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(HEADER)))
        .child(props.children)
}

/// Decorative or illustrative media above an empty-state title.
#[component]
pub fn EmptyStateMedia(props: EmptyPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(MEDIA)))
        .accessibility_elements_hidden(true)
        .child(props.children)
}

/// The title of an empty state's header block.
#[component]
pub fn EmptyStateTitle(props: EmptyTextProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let title = props.text;
    view()
        .app_class(Some(SharedString::from(TITLE)))
        .child(dynamic(move || {
            title.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

/// Supporting copy in an empty state's header block.
#[component]
pub fn EmptyStateDescription(props: EmptyTextProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let description = props.text;
    view()
        .app_class(Some(SharedString::from(DESCRIPTION)))
        .child(dynamic(move || {
            description.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

/// The actions in an empty state.
#[component]
pub fn EmptyStateContent(props: EmptyPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(CONTENT)))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<EmptyState>();
    registry.register::<EmptyStateHeader>();
    registry.register::<EmptyStateMedia>();
    registry.register::<EmptyStateTitle>();
    registry.register::<EmptyStateDescription>();
    registry.register::<EmptyStateContent>();
    registry
        .register::<Empty>()
        .register::<EmptyHeader>()
        .register::<EmptyMedia>()
        .register::<EmptyTitle>()
        .register::<EmptyDescription>()
        .register::<EmptyContent>();
}

/// The reference library's name for the empty-state root.
#[component]
pub fn Empty(props: EmptyPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(BASE)))
        .child(props.children)
}

/// The reference library's name for the empty-state header.
#[component]
pub fn EmptyHeader(props: EmptyPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(HEADER)))
        .child(props.children)
}

/// The reference library's name for the empty-state media.
#[component]
pub fn EmptyMedia(props: EmptyPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(MEDIA)))
        .child(props.children)
}

/// The reference library's name for the empty-state title.
#[component]
pub fn EmptyTitle(props: EmptyTextProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let title = props.text;
    view()
        .app_class(Some(SharedString::from(TITLE)))
        .child(dynamic(move || {
            title.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

/// The reference library's name for the empty-state description.
#[component]
pub fn EmptyDescription(props: EmptyTextProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let description = props.text;
    view()
        .app_class(Some(SharedString::from(DESCRIPTION)))
        .child(dynamic(move || {
            description.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

/// The reference library's name for the empty-state actions.
#[component]
pub fn EmptyContent(props: EmptyPartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(CONTENT)))
        .child(props.children)
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{} {} {} {} {} {} {}",
            super::BASE,
            super::GLYPH,
            super::TITLE,
            super::DESCRIPTION,
            super::HEADER,
            super::MEDIA,
            super::CONTENT
        );
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
