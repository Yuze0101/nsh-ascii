//! A square initials avatar.

use nsh_core::element::ImageSrc;
use nsh_core::prelude::*;

use crate::cn::cn;
pub use nsh_base::AvatarStatus;

const BASE: &str = "relative inline-flex shrink-0 items-center justify-center overflow-hidden \
    rounded-none border font-mono font-bold uppercase";
const IMAGE: &str = "h-full w-full object-cover";

/// The size of an [`Avatar`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum AvatarSize {
    /// 32 points square.
    Sm,
    /// 40 points square.
    #[default]
    Md,
    /// 48 points square.
    Lg,
}

impl AvatarSize {
    fn classes(self) -> &'static str {
        match self {
            AvatarSize::Sm => "size-8 text-xs",
            AvatarSize::Md => "size-10 text-sm",
            AvatarSize::Lg => "size-12 text-base",
        }
    }
}

/// The tone of an [`Avatar`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum AvatarTone {
    /// Reverse video.
    #[default]
    Default,
    /// The theme accent.
    Accent,
    /// A destructive tone.
    Danger,
}

impl AvatarTone {
    fn root_classes(self) -> &'static str {
        match self {
            AvatarTone::Default => "border-foreground",
            AvatarTone::Accent => "border-primary",
            AvatarTone::Danger => "border-destructive",
        }
    }

    fn fallback_classes(self) -> &'static str {
        match self {
            AvatarTone::Default => "bg-foreground text-background",
            AvatarTone::Accent => "bg-primary text-primary-foreground",
            AvatarTone::Danger => {
                "bg-destructive text-white dark:bg-destructive/60 dark:text-white"
            }
        }
    }
}

/// Props for [`Avatar`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AvatarProps {
    /// The visible initials, usually one or two characters.
    pub label: Prop<Option<SharedString>>,
    /// An image URL, asset URI or data URI.
    pub src: Prop<Option<ImageSrc>>,
    /// The person's full name: spoken by screen readers and used for
    /// automatic initials when no label or fallback is supplied.
    pub name: Prop<Option<SharedString>>,
    /// The avatar size.
    #[prop(default)]
    pub size: Prop<AvatarSize>,
    /// The avatar tone.
    #[prop(default)]
    pub tone: Prop<AvatarTone>,
    /// Waits this many milliseconds before showing the fallback while the
    /// image loads.
    #[prop(default)]
    pub fallback_delay: Prop<f64>,
    /// The full name spoken by screen readers.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Custom fallback content in place of the label.
    pub fallback: Prop<Option<Slot>>,
    /// Additional content over the picture, such as a presence badge.
    pub children: Prop<Children>,
}

/// Events emitted by [`Avatar`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum AvatarEvent {
    /// The image started loading, loaded, failed, or was removed.
    #[args(status)]
    StatusChange(AvatarStatus),
}

/// A square avatar that shows an image or an accessible initials fallback.
#[component]
pub fn Avatar(props: AvatarProps, cx: Scope<AvatarEvent>) -> impl IntoElement {
    let label = props.label;
    let fallback = props.fallback;
    let custom_fallback = label.get_untracked().is_some() || fallback.get_untracked().is_some();
    let avatar = nsh_base::avatar()
        .src(props.src)
        .name(props.name)
        .fallback_delay(props.fallback_delay)
        .accessibility_label(move || {
            props
                .accessibility_label
                .get()
                .or_else(|| props.name.get())
                .or_else(|| label.get())
        })
        .image_class(Some(SharedString::from(IMAGE)))
        .fallback_class(move || Some(SharedString::from(props.tone.get().fallback_classes())))
        .app_class(move || {
            Some(cn([
                BASE,
                props.size.get().classes(),
                props.tone.get().root_classes(),
            ]))
        })
        .on_status_change(move |status: &AvatarStatus| cx.emit(AvatarEvent::StatusChange(*status)))
        .child(props.children);
    if custom_fallback {
        avatar.fallback(
            view()
                .size_full()
                .items_center()
                .justify_center()
                .child(fallback.place(|slot| slot))
                .child(dynamic(move || {
                    label.get().map(|value| text(value).into_element())
                }))
                .into_element(),
        )
    } else {
        avatar
    }
}

/// Props for [`AvatarBadge`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct AvatarBadgeProps {
    /// The dot or short mark.
    pub children: Prop<Children>,
}

/// A presence dot anchored at the avatar's lower-right corner.
#[component]
pub fn AvatarBadge(props: AvatarBadgeProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(
            "absolute right-0 bottom-0 size-3 border border-background bg-primary",
        )))
        .accessibility_elements_hidden(true)
        .child(props.children)
}

impl AvatarElement {
    /// `.size(AvatarSize::Sm)`.
    pub fn sm(self) -> Self {
        self.size(AvatarSize::Sm)
    }

    /// `.size(AvatarSize::Lg)`.
    pub fn lg(self) -> Self {
        self.size(AvatarSize::Lg)
    }

    /// `.tone(AvatarTone::Accent)`.
    pub fn accent(self) -> Self {
        self.tone(AvatarTone::Accent)
    }

    /// `.tone(AvatarTone::Danger)`.
    pub fn danger(self) -> Self {
        self.tone(AvatarTone::Danger)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Avatar>();
    registry.register::<AvatarBadge>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown: Vec<String> = [AvatarSize::Sm, AvatarSize::Md, AvatarSize::Lg]
            .into_iter()
            .flat_map(|size| {
                [AvatarTone::Default, AvatarTone::Accent, AvatarTone::Danger].map(move |tone| {
                    cn([
                        BASE,
                        size.classes(),
                        tone.root_classes(),
                        tone.fallback_classes(),
                        IMAGE,
                    ])
                })
            })
            .flat_map(|classes| crate::cn::unknown_classes(classes.as_ref()))
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
