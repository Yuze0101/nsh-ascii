//! A pressable region: a whole row, a picture or a paragraph that takes a press.

use nsh_core::prelude::*;

const REGION: &str = "inline-flex cursor-pointer items-center select-none rounded-none \
    bg-transparent text-foreground outline-none focus-visible:ring-2 \
    focus-visible:ring-ring active:translate-y-px \
    disabled:pointer-events-none disabled:text-muted-foreground";

/// Props for [`Pressable`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct PressableProps {
    /// The region's visible content when it is a string, and its name for screen readers.
    pub label: Prop<Option<SharedString>>,
    /// Blocks presses but keeps the content readable.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// It is the chosen one of a set.
    #[prop(default)]
    pub selected: Prop<bool>,
    /// It is busy, and screen readers say so.
    #[prop(default)]
    pub busy: Prop<bool>,
    /// What it opens is open.
    pub expanded: Prop<Option<bool>>,
    /// It opens a popup the app shows itself.
    #[prop(default)]
    pub has_popup: Prop<bool>,
    /// Overrides the spoken name when the content is not enough.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// What activating it does, for screen readers.
    pub accessibility_hint: Prop<Option<SharedString>>,
    /// What it is for screen readers, when it is not a plain button.
    pub role: Prop<Option<AccessibilityRole>>,
    /// Content drawn inside the region.
    pub children: Prop<Children>,
}

/// Events emitted by [`Pressable`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum PressableEvent {
    /// The region was pressed.
    Press,
}

/// A region that takes a press and shows only that it did.
#[component]
pub fn Pressable(props: PressableProps, cx: Scope<PressableEvent>) -> impl IntoElement {
    let label = props.label;
    view()
        .role(move || props.role.get().unwrap_or(AccessibilityRole::Button))
        .disabled(props.disabled)
        .optional_label(props.accessibility_label)
        .optional_hint(props.accessibility_hint)
        .accessibility_state(move || AccessibilityState {
            selected: props.selected.get(),
            busy: props.busy.get(),
            expanded: props.expanded.get(),
            has_popup: props.has_popup.get(),
            ..AccessibilityState::default()
        })
        .app_class(Some(SharedString::from(REGION)))
        .on_press(move |_: &()| cx.emit(PressableEvent::Press))
        .child(dynamic(move || {
            label.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Pressable>();
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(super::REGION);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }

    #[test]
    fn the_region_wears_no_fill_until_a_press() {
        assert!(!super::REGION.contains("bg-foreground"));
        assert!(super::REGION.contains("focus-visible:ring-2"));
    }
}
