//! A hard-edged content card.

use nsh_core::prelude::*;

const BASE: &str = "flex flex-col overflow-hidden rounded-none border-2 border-foreground \
    bg-card font-mono text-card-foreground";
const HEADER: &str = "flex flex-col gap-1 border-b-2 border-foreground bg-background px-4 py-3";
const EYEBROW: &str = "font-mono text-[10px] font-bold uppercase tracking-widest \
    text-muted-foreground";
const TITLE: &str = "font-mono text-sm font-bold uppercase tracking-wider";

/// Props for [`Card`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct CardProps {
    /// A short label above the title.
    pub eyebrow: Prop<Option<SharedString>>,
    /// The card title.
    pub title: Prop<Option<SharedString>>,
    /// The card content.
    pub children: Prop<Children>,
}

/// A square, two-point bordered content surface with optional terminal header.
#[component]
pub fn Card(props: CardProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let eyebrow = props.eyebrow;
    let title = props.title;
    view()
        .app_class(Some(SharedString::from(BASE)))
        .child(dynamic(move || {
            let eyebrow = eyebrow.get();
            let title = title.get();
            if eyebrow.is_none() && title.is_none() {
                return None;
            }
            Some(
                view()
                    .app_class(Some(SharedString::from(HEADER)))
                    .child(dynamic(move || {
                        eyebrow.as_ref().map(|label| {
                            text(label.clone())
                                .app_class(Some(SharedString::from(EYEBROW)))
                                .into_element()
                        })
                    }))
                    .child(dynamic(move || {
                        title.as_ref().map(|label| {
                            text(label.clone())
                                .app_class(Some(SharedString::from(TITLE)))
                                .into_element()
                        })
                    }))
                    .into_element(),
            )
        }))
        .child(view().p_4().child(props.children))
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Card>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{} {} {} {}",
            super::BASE,
            super::HEADER,
            super::EYEBROW,
            super::TITLE
        );
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
