//! A centered empty state with an ASCII marker.

use nsh_core::prelude::*;

const BASE: &str = "flex flex-col items-center justify-center gap-3 border-2 border-dashed \
    border-border bg-background p-8 text-center";
const GLYPH: &str = "font-mono text-3xl font-bold tracking-widest text-accent-foreground";
const TITLE: &str = "font-mono text-sm font-bold uppercase tracking-widest";
const DESCRIPTION: &str = "max-w-md text-sm leading-relaxed text-muted-foreground";

/// Props for [`EmptyState`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct EmptyStateProps {
    /// The large ASCII marker, such as `[ ]` or `//`.
    pub glyph: Prop<Option<SharedString>>,
    /// The state's title.
    pub title: Prop<Option<SharedString>>,
    /// An explanatory sentence.
    pub description: Prop<Option<SharedString>>,
    /// Optional action content.
    pub children: Prop<Children>,
}

/// A dashed, centered empty state with a printable-ASCII marker.
#[component]
pub fn EmptyState(props: EmptyStateProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let glyph = props.glyph;
    let title = props.title;
    let description = props.description;
    view()
        .app_class(Some(SharedString::from(BASE)))
        .child(dynamic(move || {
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

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<EmptyState>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{} {} {} {}",
            super::BASE,
            super::GLYPH,
            super::TITLE,
            super::DESCRIPTION
        );
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
