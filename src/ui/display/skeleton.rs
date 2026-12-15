//! Decorative stepped Unicode dot-matrix loading placeholders.

use nsh_core::prelude::*;

use crate::ui::foundation::pixel_motion::{WAVE_INTERVAL, motion_active};

const SKELETON: &str = "flex min-h-4 w-full items-center overflow-hidden \
    border border-border bg-muted px-1";
const TEXTURE: &str = "w-full overflow-hidden whitespace-nowrap font-mono text-[11px] \
    leading-none tracking-[0.15em] text-muted-foreground opacity-50";
const WAVE_CELLS: [char; 8] = ['░', '░', '▒', '▓', '█', '▓', '▒', '░'];

fn stepped_wave(phase: usize) -> String {
    let mut out = String::with_capacity(64 * 3);
    for idx in 0..64 {
        let ch =
            WAVE_CELLS[(idx + WAVE_CELLS.len() - (phase % WAVE_CELLS.len())) % WAVE_CELLS.len()];
        out.push(ch);
    }
    out
}

/// Props for [`Skeleton`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SkeletonProps {
    /// Steps the shade wave horizontally when true.
    #[prop(default = true)]
    pub animated: Prop<bool>,
    /// Optional content is hidden with the placeholder.
    pub children: Prop<Children>,
}

/// A stepped Unicode dot-matrix loading block; size it with the app's classes.
#[component]
pub fn Skeleton(props: SkeletonProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let phase = signal(0usize);
    effect(move || {
        if !motion_active(props.animated.get()) {
            phase.set(0);
            return;
        }
        let task = set_interval(WAVE_INTERVAL, move || {
            phase.update(|n| *n = n.wrapping_add(1));
        });
        cleanup(move || task.cancel());
    });

    view()
        .accessibility_elements_hidden(true)
        .app_class(Some(SharedString::from(SKELETON)))
        .child(
            text(move || {
                let phase = if motion_active(props.animated.get()) {
                    phase.get()
                } else {
                    0
                };
                stepped_wave(phase)
            })
            .app_class(Some(SharedString::from(TEXTURE))),
        )
        .child(props.children)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Skeleton>();
}

#[cfg(test)]
mod tests {
    use crate::cn::cn;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(&cn([super::SKELETON, super::TEXTURE]));
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
