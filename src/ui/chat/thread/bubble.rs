//! Chat bubbles with terminal-style direction and tone.

use nsh_core::prelude::*;

use crate::cn::cn;

use super::{BUBBLE_MAX_WIDTH, META};

const BASE: &str = "flex flex-col gap-1 border p-3 font-mono text-sm leading-relaxed";
const CONTENT: &str = "min-w-0 whitespace-normal text-left";

/// Which side a bubble belongs to.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum BubbleDirection {
    /// The other participant.
    #[default]
    Incoming,
    /// The current participant.
    Outgoing,
}

/// The semantic tone of a bubble.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum BubbleTone {
    /// The normal conversation surface.
    #[default]
    Default,
    /// The theme accent.
    Accent,
    /// A quiet/system surface.
    Muted,
    /// The theme secondary surface.
    Secondary,
    /// A soft accent surface.
    Tinted,
    /// A transparent, unframed assistant surface.
    Ghost,
    /// A border on the background.
    Outline,
    /// An error or destructive message.
    Danger,
}

fn bubble_classes(direction: BubbleDirection, tone: BubbleTone) -> SharedString {
    cn([
        BUBBLE_MAX_WIDTH,
        BASE,
        match direction {
            BubbleDirection::Incoming => "self-start items-start text-left",
            BubbleDirection::Outgoing => "self-end items-end text-left",
        },
        match (direction, tone) {
            (BubbleDirection::Outgoing, BubbleTone::Default) => {
                "border-foreground bg-foreground text-background"
            }
            (_, BubbleTone::Default) => "border-foreground bg-background text-foreground",
            (_, BubbleTone::Accent) => "border-primary bg-primary text-primary-foreground",
            (_, BubbleTone::Muted) => "border-border bg-muted text-foreground",
            (_, BubbleTone::Secondary) => "border-border bg-secondary text-secondary-foreground",
            (_, BubbleTone::Tinted) => "border-primary bg-accent text-accent-foreground",
            (_, BubbleTone::Ghost) => "border-transparent bg-transparent p-0 text-foreground",
            (_, BubbleTone::Outline) => "border-border bg-background text-foreground",
            (_, BubbleTone::Danger) => {
                "border-destructive bg-destructive text-white dark:bg-destructive/60 dark:text-white"
            }
        },
    ])
}

/// Props for [`Bubble`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct BubbleProps {
    /// Which side the bubble sits on.
    #[prop(default)]
    pub direction: Prop<BubbleDirection>,
    /// The bubble tone.
    #[prop(default)]
    pub tone: Prop<BubbleTone>,
    /// Bubble parts or content.
    pub children: Prop<Children>,
}

/// One chat bubble sized to its content.
#[component]
pub fn Bubble(props: BubbleProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(move || Some(bubble_classes(props.direction.get(), props.tone.get())))
        .child(props.children)
}

impl BubbleElement {
    /// `.tone(BubbleTone::Secondary)`.
    pub fn secondary(self) -> Self {
        self.tone(BubbleTone::Secondary)
    }

    /// `.tone(BubbleTone::Tinted)`.
    pub fn tinted(self) -> Self {
        self.tone(BubbleTone::Tinted)
    }

    /// `.tone(BubbleTone::Ghost)`.
    pub fn ghost(self) -> Self {
        self.tone(BubbleTone::Ghost)
    }

    /// `.tone(BubbleTone::Outline)`.
    pub fn outline(self) -> Self {
        self.tone(BubbleTone::Outline)
    }

    /// `.tone(BubbleTone::Danger)`.
    pub fn destructive(self) -> Self {
        self.tone(BubbleTone::Danger)
    }
}

/// Props for a bubble text part.
#[derive(Debug, Clone, PartialEq, Props)]
pub struct BubblePartProps {
    /// Part content.
    pub children: Prop<Children>,
}

/// The main text of a bubble.
#[component]
pub fn BubbleContent(props: BubblePartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(CONTENT)))
        .child(props.children)
}

/// Metadata above a bubble.
#[component]
pub fn BubbleHeader(props: BubblePartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(META)))
        .child(props.children)
}

/// Metadata below a bubble.
#[component]
pub fn BubbleFooter(props: BubblePartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(META)))
        .child(props.children)
}

/// A sequence of bubbles aligned as one group.
#[component]
pub fn BubbleGroup(props: BubblePartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from("flex min-w-0 flex-col gap-2")))
        .child(props.children)
}

/// A compact reaction row attached to a bubble.
#[component]
pub fn BubbleReactions(props: BubblePartProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(
            "flex flex-row flex-wrap items-center gap-1 self-start border border-border \
             bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground",
        )))
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Bubble>();
    registry.register::<BubbleContent>();
    registry.register::<BubbleHeader>();
    registry.register::<BubbleFooter>();
    registry.register::<BubbleGroup>();
    registry.register::<BubbleReactions>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let mut classes = vec![
            SharedString::from(META),
            SharedString::from(CONTENT),
            SharedString::from(BUBBLE_MAX_WIDTH),
        ];
        for direction in [BubbleDirection::Incoming, BubbleDirection::Outgoing] {
            for tone in [
                BubbleTone::Default,
                BubbleTone::Accent,
                BubbleTone::Muted,
                BubbleTone::Secondary,
                BubbleTone::Tinted,
                BubbleTone::Ghost,
                BubbleTone::Outline,
                BubbleTone::Danger,
            ] {
                classes.push(bubble_classes(direction, tone));
            }
        }
        let unknown: Vec<_> = classes
            .iter()
            .flat_map(|class| crate::cn::unknown_classes(class.as_ref()))
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
