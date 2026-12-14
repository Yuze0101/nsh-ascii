//! A pull-to-refresh chip drawn over the top of a scroll view.
//!
//! The reference component reads an `AnimatedValue` the scroll view feeds it
//! and moves the chip in, fades and grows it with the pull. That motion value
//! is not reproduced here: the Rust component is stateless and takes the two
//! states the scroll view already knows — whether it is being pulled and
//! whether a refresh is running. The chip still shows a down arrow while
//! pulling, a pulsing bracket while refreshing, and stays out of the way of
//! presses otherwise.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};

const ROOT: &str =
    "pointer-events-none absolute inset-x-0 top-0 flex items-center justify-center py-2";
const CHIP: &str = "inline-flex items-center justify-center gap-2 border border-border \
    bg-card px-2 py-1 font-mono text-xs font-bold uppercase tracking-widest \
    text-foreground";
const REFRESHING: &str = "animate-pulse motion-reduce:animate-none";

/// Props for [`RefreshIndicator`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct RefreshIndicatorProps {
    /// The scroll view is being pulled past its top.
    #[prop(default)]
    pub pulling: Prop<bool>,
    /// A refresh is running: the chip shows a pulsing bracket.
    #[prop(default)]
    pub refreshing: Prop<bool>,
    /// The spoken activity label, also drawn in the chip when given.
    pub label: Prop<Option<SharedString>>,
}

/// A centered ASCII chip over a scroll view: `[v]` while pulling,
/// `[ .... ]` while refreshing.
///
/// It takes no presses and is hidden while neither `pulling` nor `refreshing`
/// is set. The chip's glyph is decorative; the root carries the accessible
/// name from `label` ("Pull to refresh" or "Refreshing" by default) and the
/// busy state while refreshing.
#[component]
pub fn RefreshIndicator(props: RefreshIndicatorProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let pulling = props.pulling;
    let refreshing = props.refreshing;
    let label = props.label;
    let strip_pulling = pulling;
    let strip_refreshing = refreshing;
    let strip_label = label;
    view()
        .role(AccessibilityRole::Progressbar)
        .accessibility_state(move || AccessibilityState {
            busy: refreshing.get(),
            ..AccessibilityState::default()
        })
        .label(move || {
            label.get().unwrap_or_else(|| {
                SharedString::from(if refreshing.get() {
                    "Refreshing"
                } else {
                    "Pull to refresh"
                })
            })
        })
        .app_class(Some(SharedString::from(ROOT)))
        .child(when(
            move || strip_pulling.get() || strip_refreshing.get(),
            move || {
                view()
                    .accessibility_elements_hidden(true)
                    .app_class(move || {
                        Some(cn([
                            CHIP,
                            if strip_refreshing.get() {
                                REFRESHING
                            } else {
                                ""
                            },
                        ]))
                    })
                    .child(dynamic(move || {
                        if strip_refreshing.get() {
                            pixel_icon_inline("reload", PixelIconSize::Xs, PixelIconTone::Primary)
                                .into_element()
                        } else {
                            pixel_icon_inline(
                                "arrow-down",
                                PixelIconSize::Xs,
                                PixelIconTone::Inherit,
                            )
                            .into_element()
                        }
                    }))
                    .child(dynamic(move || {
                        strip_label
                            .get()
                            .map(|value| text(value.to_uppercase()).into_element())
                    }))
            },
        ))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<RefreshIndicator>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let refreshing = cn([CHIP, REFRESHING]);
        let unknown: Vec<String> = [ROOT, CHIP, REFRESHING, refreshing.as_ref()]
            .into_iter()
            .flat_map(crate::cn::unknown_classes)
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
