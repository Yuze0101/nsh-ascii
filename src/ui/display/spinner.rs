//! A stepped Unicode / Braille matrix-dot activity indicator.

use std::time::Duration;

use nsh_core::prelude::*;

use crate::cn::cn;

const BASE: &str = "inline-flex shrink-0 items-center justify-center gap-1.5 \
    font-mono font-bold uppercase tracking-widest text-foreground";
const FRAME: &str = "tabular-nums leading-none text-foreground";
const FRAME_ACCENT: &str = "tabular-nums leading-none text-primary";

const STEP_INTERVAL: Duration = Duration::from_millis(90);

/// The frame sequence of a [`Spinner`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum SpinnerVariant {
    /// Classic 10-frame Braille spinner: `⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏`.
    #[default]
    Braille,
    /// Dense 8-frame Braille wave: `⣷⣯⣟⡿⢿⣻⣽⣾`.
    Matrix,
    /// Rising/falling Unicode eighth-blocks: `▏▎▍▌▋▊▉█`.
    Blocks,
    /// Single-dot orbit: `⠁⠂⠄⡀⢀⠠⠐⠈`.
    Dots,
    /// Printable 7-bit ASCII fallback: `|/-\`.
    Ascii,
}

impl SpinnerVariant {
    fn frames(self) -> &'static [&'static str] {
        match self {
            SpinnerVariant::Braille => &["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
            SpinnerVariant::Matrix => &["⣷", "⣯", "⣟", "⡿", "⢿", "⣻", "⣽", "⣾"],
            SpinnerVariant::Blocks => &[
                "▏", "▎", "▍", "▌", "▋", "▊", "▉", "█", "▉", "▊", "▋", "▌", "▍", "▎",
            ],
            SpinnerVariant::Dots => &["⠁", "⠂", "⠄", "⡀", "⢀", "⠠", "⠐", "⠈"],
            SpinnerVariant::Ascii => &["|", "/", "-", "\\"],
        }
    }
}

/// The size of a [`Spinner`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum SpinnerSize {
    /// Compact.
    Sm,
    /// Standard.
    #[default]
    Md,
    /// Prominent.
    Lg,
}

impl SpinnerSize {
    fn classes(self) -> &'static str {
        match self {
            SpinnerSize::Sm => "text-[11px]",
            SpinnerSize::Md => "text-xs",
            SpinnerSize::Lg => "text-sm",
        }
    }
}

/// Props for [`Spinner`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct SpinnerProps {
    /// The visible and spoken activity label.
    pub label: Prop<Option<SharedString>>,
    /// The spinner size.
    #[prop(default)]
    pub size: Prop<SpinnerSize>,
    /// The stepped glyph frame sequence.
    #[prop(default)]
    pub variant: Prop<SpinnerVariant>,
    /// Advances frames automatically on a stepped interval.
    #[prop(default = true)]
    pub animated: Prop<bool>,
}

/// A stepped Braille / matrix-dot activity indicator such as `[ ⠋ LOADING ]`.
#[component]
pub fn Spinner(props: SpinnerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let label = props.label;
    let tick = signal(0usize);
    effect(move || {
        if !props.animated.get() {
            return;
        }
        let task = set_interval(STEP_INTERVAL, move || {
            tick.update(|n| *n = n.wrapping_add(1));
        });
        cleanup(move || task.cancel());
    });

    view()
        .role(AccessibilityRole::Progressbar)
        .label(move || label.get().unwrap_or_else(|| SharedString::from("Loading")))
        .app_class(move || Some(cn([BASE, props.size.get().classes()])))
        .child(dynamic(move || {
            let frames = props.variant.get().frames();
            let glyph = frames[tick.get() % frames.len()];
            let frame_cls = if props.variant.get() == SpinnerVariant::Ascii {
                FRAME
            } else {
                FRAME_ACCENT
            };
            let content = label.get();
            view()
                .flex_row()
                .items_center()
                .gap_1()
                .child(text(glyph).app_class(Some(SharedString::from(frame_cls))))
                .child(dynamic(move || {
                    content
                        .as_ref()
                        .map(|val| text(val.to_uppercase()).into_element())
                }))
                .into_element()
        }))
}

impl SpinnerElement {
    /// `.size(SpinnerSize::Sm)`.
    pub fn sm(self) -> Self {
        self.size(SpinnerSize::Sm)
    }

    /// `.size(SpinnerSize::Lg)`.
    pub fn lg(self) -> Self {
        self.size(SpinnerSize::Lg)
    }

    /// `.variant(SpinnerVariant::Matrix)`.
    pub fn matrix(self) -> Self {
        self.variant(SpinnerVariant::Matrix)
    }

    /// `.variant(SpinnerVariant::Blocks)`.
    pub fn blocks(self) -> Self {
        self.variant(SpinnerVariant::Blocks)
    }

    /// `.variant(SpinnerVariant::Ascii)`.
    pub fn ascii(self) -> Self {
        self.variant(SpinnerVariant::Ascii)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Spinner>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown: Vec<String> = [SpinnerSize::Sm, SpinnerSize::Md, SpinnerSize::Lg]
            .into_iter()
            .flat_map(|size| {
                crate::cn::unknown_classes(&cn([BASE, FRAME, FRAME_ACCENT, size.classes()]))
            })
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }

    #[test]
    fn every_variant_has_frames() {
        for variant in [
            SpinnerVariant::Braille,
            SpinnerVariant::Matrix,
            SpinnerVariant::Blocks,
            SpinnerVariant::Dots,
            SpinnerVariant::Ascii,
        ] {
            assert!(!variant.frames().is_empty());
        }
    }
}
