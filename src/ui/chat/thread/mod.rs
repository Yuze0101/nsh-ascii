//! Chat bubbles, messages and transcripts.

pub mod bubble;
pub mod message;
pub mod message_scroller;

#[cfg(test)]
use nsh_core::prelude::*;

pub use bubble::{
    Bubble, BubbleAlign, BubbleContent, BubbleContentEvent, BubbleContentProps, BubbleElement,
    BubbleGroup, BubbleGroupElement, BubbleGroupProps, BubbleProps, BubbleReactions,
    BubbleReactionsAlign, BubbleReactionsElement, BubbleReactionsProps, BubbleReactionsSide,
    BubbleVariant,
};
pub use message::{
    Message, MessageAlign, MessageAvatar, MessageAvatarProps, MessageContent, MessageContentProps,
    MessageElement, MessageFooter, MessageFooterProps, MessageGroup, MessageGroupElement,
    MessageHeader, MessageHeaderProps, MessageProps,
};
pub use message_scroller::{
    MessageScroller, MessageScrollerApi, MessageScrollerButton, MessageScrollerButtonElement,
    MessageScrollerContent, MessageScrollerContentElement, MessageScrollerElement,
    MessageScrollerEvent, MessageScrollerItem, MessageScrollerItemElement, MessageScrollerProps,
    MessageScrollerProvider, MessageScrollerProviderElement, MessageScrollerViewport,
    MessageScrollerViewportElement,
};

/// An incoming chat bubble.
pub fn bubble() -> BubbleElement {
    bubble::bubble()
}

/// A message row.
pub fn message() -> MessageElement {
    message::message()
}

/// A scrollable transcript.
pub fn message_scroller() -> MessageScrollerElement {
    message_scroller::message_scroller()
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    bubble::register(registry);
    message::register(registry);
    message_scroller::register(registry);
}
