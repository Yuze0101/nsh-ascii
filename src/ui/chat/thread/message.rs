//! A composed chat message with avatar, header, bubble content and footer.

use nsh_core::prelude::*;

use crate::cn::cn;

use super::{BUBBLE_MAX_WIDTH, META};

/// The direction of a [`Message`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum MessageDirection {
    /// The other participant.
    #[default]
    Incoming,
    /// The current participant.
    Outgoing,
}

#[derive(Clone, Copy)]
struct MessageContext {
    direction: MessageDirection,
}

fn content_classes(direction: MessageDirection) -> SharedString {
    cn([
        BUBBLE_MAX_WIDTH,
        "flex min-w-0 flex-col gap-1 font-mono text-sm leading-relaxed text-left",
        match direction {
            MessageDirection::Incoming => "items-start text-foreground",
            MessageDirection::Outgoing => "items-end text-foreground",
        },
    ])
}

/// Props for [`Message`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MessageProps {
    /// Which side the message sits on.
    #[prop(default)]
    pub direction: Prop<MessageDirection>,
    /// Message avatar, header, content and footer.
    pub children: Prop<Children>,
}

/// A complete message row.
#[component]
pub fn Message(props: MessageProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    provide_context(MessageContext {
        direction: props.direction.get_untracked(),
    });
    view()
        .flex_row()
        .items_start()
        .gap_2()
        .app_class(move || {
            Some(SharedString::from(match props.direction.get() {
                MessageDirection::Incoming => "w-full justify-start",
                MessageDirection::Outgoing => "w-full flex-row-reverse justify-start",
            }))
        })
        .child(props.children)
}

/// A group of messages from the same turn.
#[component]
pub fn MessageGroup(
    props: super::bubble::BubblePartProps,
    _cx: Scope<NoEvent>,
) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from("flex w-full flex-col gap-2")))
        .child(props.children)
}

/// Props for [`MessageAvatar`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MessageAvatarProps {
    /// One or two visible initials.
    pub label: Prop<Option<SharedString>>,
    /// The full spoken name.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Uses the accent fill.
    #[prop(default)]
    pub accent: Prop<bool>,
}

/// A square initials avatar attached to a message.
#[component]
pub fn MessageAvatar(props: MessageAvatarProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    view()
        .role(AccessibilityRole::Image)
        .label(move || {
            props
                .accessibility_label
                .get()
                .or_else(|| label.get())
                .unwrap_or_default()
        })
        .app_class(move || {
            Some(SharedString::from(if props.accent.get() {
                "flex size-9 shrink-0 items-center justify-center border-2 border-primary \
                 bg-primary font-mono text-xs font-bold uppercase text-primary-foreground"
            } else {
                "flex size-9 shrink-0 items-center justify-center border-2 border-foreground \
                 bg-background font-mono text-xs font-bold uppercase text-foreground"
            }))
        })
        .child(dynamic(move || {
            label.get().map(|value| text(value).into_element())
        }))
}

/// Props for [`MessageContent`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MessageContentProps {
    /// A bubble group laid out in this message column.
    pub bubble: Prop<Option<Slot>>,
    /// Message header, body and footer.
    pub children: Prop<Children>,
}

/// The message column: a header, bubbles or attachments, and a footer.
#[component]
pub fn MessageContent(props: MessageContentProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let direction = use_context::<MessageContext>()
        .map_or(MessageDirection::Incoming, |context| context.direction);
    view()
        .app_class(Some(content_classes(direction)))
        .child(props.bubble.place(|slot| slot))
        .child(props.children)
}

/// Props for [`MessageHeader`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MessageHeaderProps {
    /// The author name.
    pub name: Prop<Option<SharedString>>,
    /// The message time.
    pub time: Prop<Option<SharedString>>,
    /// Additional metadata.
    pub children: Prop<Children>,
}

/// The author and time above message content.
#[component]
pub fn MessageHeader(props: MessageHeaderProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let name = props.name;
    let time = props.time;
    view()
        .flex_row()
        .items_center()
        .gap_2()
        .app_class(Some(SharedString::from(META)))
        .child(dynamic(move || {
            name.get().map(|value| text(value).into_element())
        }))
        .child(dynamic(move || {
            time.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

/// Props for [`MessageFooter`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct MessageFooterProps {
    /// Status or time text.
    pub status: Prop<Option<SharedString>>,
    /// Additional metadata.
    pub children: Prop<Children>,
}

/// Metadata below message content.
#[component]
pub fn MessageFooter(props: MessageFooterProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let status = props.status;
    view()
        .flex_row()
        .items_center()
        .gap_2()
        .app_class(Some(SharedString::from(META)))
        .child(dynamic(move || {
            status.get().map(|value| text(value).into_element())
        }))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Message>();
    registry.register::<MessageAvatar>();
    registry.register::<MessageContent>();
    registry.register::<MessageHeader>();
    registry.register::<MessageFooter>();
    registry.register::<MessageGroup>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let mut classes = vec![
            content_classes(MessageDirection::Incoming),
            content_classes(MessageDirection::Outgoing),
        ];
        classes.push(SharedString::from(
            "w-full justify-start w-full flex-row-reverse justify-start",
        ));
        classes.push(SharedString::from(
            "flex size-9 shrink-0 items-center justify-center border-2 border-primary \
             bg-primary font-mono text-xs font-bold uppercase text-primary-foreground",
        ));
        classes.push(SharedString::from(
            "flex size-9 shrink-0 items-center justify-center border-2 border-foreground \
             bg-background font-mono text-xs font-bold uppercase text-foreground",
        ));
        classes.push(SharedString::from(META));
        classes.push(SharedString::from(BUBBLE_MAX_WIDTH));
        let unknown: Vec<_> = classes
            .iter()
            .flat_map(|class| crate::cn::unknown_classes(class.as_ref()))
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
