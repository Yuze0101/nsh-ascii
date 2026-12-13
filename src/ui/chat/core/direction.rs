//! Incoming, outgoing and system message direction.

use nsh_core::prelude::*;

/// The direction of a chat message.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ChatDirection {
    /// From the other participant.
    #[default]
    Incoming,
    /// From the current user.
    Outgoing,
    /// A system event, not a participant.
    System,
}

impl ChatDirection {
    fn classes(self) -> &'static str {
        match self {
            ChatDirection::Incoming => "flex w-full flex-row items-start justify-start gap-2",
            ChatDirection::Outgoing => {
                "flex w-full flex-row-reverse items-start justify-start gap-2"
            }
            ChatDirection::System => "flex w-full flex-row items-center justify-center gap-2",
        }
    }

    fn marker(self) -> &'static str {
        match self {
            ChatDirection::Incoming => ">>",
            ChatDirection::Outgoing => "<<",
            ChatDirection::System => "**",
        }
    }

    fn label(self) -> &'static str {
        match self {
            ChatDirection::Incoming => "Incoming message",
            ChatDirection::Outgoing => "Outgoing message",
            ChatDirection::System => "System message",
        }
    }
}

/// Props for [`Direction`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct DirectionProps {
    /// The message direction.
    #[prop(default)]
    pub direction: Prop<ChatDirection>,
    /// A spoken label overriding the direction's default.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// The content whose direction is set.
    pub children: Prop<Children>,
}

/// Aligns chat content and adds a printable-ASCII direction marker.
#[component]
pub fn Direction(props: DirectionProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .role(AccessibilityRole::Group)
        .label(move || {
            props
                .accessibility_label
                .get()
                .unwrap_or_else(|| SharedString::from(props.direction.get().label()))
        })
        .app_class(move || Some(SharedString::from(props.direction.get().classes())))
        .child(
            text(move || props.direction.get().marker())
                .app_class(Some(SharedString::from(
                    "shrink-0 font-mono text-xs font-bold text-accent-foreground",
                )))
                .accessibility_elements_hidden(true),
        )
        .child(props.children)
}

/// A provider carrying direction for nested transcript content.
#[component]
pub fn DirectionProvider(props: DirectionProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(move || Some(SharedString::from(props.direction.get().classes())))
        .child(props.children)
}

impl DirectionElement {
    /// `.direction(ChatDirection::Outgoing)`.
    pub fn outgoing(self) -> Self {
        self.direction(ChatDirection::Outgoing)
    }

    /// `.direction(ChatDirection::System)`.
    pub fn system(self) -> Self {
        self.direction(ChatDirection::System)
    }
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Direction>();
    registry.register::<DirectionProvider>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let marker = "shrink-0 font-mono text-xs font-bold text-accent-foreground";
        let unknown: Vec<String> = [
            ChatDirection::Incoming,
            ChatDirection::Outgoing,
            ChatDirection::System,
        ]
        .into_iter()
        .flat_map(|direction| {
            crate::cn::unknown_classes(&format!("{} {marker}", direction.classes()))
        })
        .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
