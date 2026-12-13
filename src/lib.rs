//! Dot-pixel and ASCII-art components for [NSH](https://nsh.dev).
//!
//! The crate is one Rust `nshm`: Rust apps call its constructors and TSX
//! apps import the same components after installing the package.
//!
//! ```ignore
//! use nsh_ascii as ui;
//!
//! #[component]
//! fn Toolbar() -> impl IntoElement {
//!     view()
//!         .flex_row()
//!         .gap_3()
//!         .child(ui::button("Run").on_press(|| run()))
//!         .child(ui::button("Stop").outline().destructive())
//! }
//! ```

mod cn;
pub mod theme;
mod ui;

pub use nsh_base::plot::Curve;
pub use nsh_base::{SelectItem, SliderValue};
pub use ui::actions::*;
pub use ui::alert::{
    Alert, AlertDescription, AlertDescriptionProps, AlertElement, AlertProps, AlertTitle,
    AlertTitleProps, AlertTone,
};
pub use ui::badge::{Badge, BadgeElement, BadgeProps, BadgeVariant};
pub use ui::button::{
    Button, ButtonElement, ButtonEvent, ButtonProps, ButtonSize, ButtonVariant, IconButton,
    IconButtonElement, IconButtonEvent, IconButtonProps, IconButtonSize, IconButtonVariant,
    RoundButton, RoundButtonElement, RoundButtonEvent, RoundButtonProps, RoundButtonVariant,
};
pub use ui::calendar::*;
pub use ui::chat::core::*;
pub use ui::chat::thread::*;
pub use ui::checkbox::{Checkbox, CheckboxElement, CheckboxEvent, CheckboxProps};
pub use ui::data_viz::*;
pub use ui::display::*;
pub use ui::document::*;
pub use ui::emoji_picker::*;
pub use ui::forms_ext::*;
pub use ui::foundation::*;
pub use ui::frame::{AsciiFrame, AsciiFrameElement, AsciiFrameProps, AsciiFrameTone};
pub use ui::input::{Input, InputAutoFill, InputElement, InputEvent, InputProps};
pub use ui::kbd::{Kbd, KbdElement, KbdGroup, KbdGroupElement, KbdGroupProps, KbdProps};
pub use ui::layout_adv::*;
pub use ui::link::*;
pub use ui::menus::context_menu::ContextMenuEvent;
pub use ui::menus::*;
pub use ui::navigation::*;
pub use ui::overlays::modal::*;
pub use ui::overlays::popup::*;
pub use ui::pressable::*;
pub use ui::progress::{
    AsciiMeter, AsciiMeterElement, AsciiMeterProps, Progress, ProgressElement, ProgressProps,
};
pub use ui::recipes::*;
pub use ui::separator::{Separator, SeparatorElement, SeparatorOrientation, SeparatorProps};
pub use ui::status::{StatusLine, StatusLineElement, StatusLineProps, StatusTone};
pub use ui::workspace::*;

use nsh_core::prelude::*;

/// A button with a visible label.
pub fn button(label: impl Into<SharedString>) -> ButtonElement {
    ui::button::button().label(Some(label.into()))
}

/// A bracketed label.
pub fn badge(label: impl Into<SharedString>) -> BadgeElement {
    ui::badge::badge().label(Some(label.into()))
}

/// A frame with a terminal-style header.
pub fn ascii_frame(title: impl Into<SharedString>) -> AsciiFrameElement {
    ui::frame::ascii_frame().title(Some(title.into()))
}

/// An alert with a title.
pub fn alert(title: impl Into<SharedString>) -> AlertElement {
    ui::alert::alert().title(Some(title.into()))
}

/// A key cap.
pub fn kbd(label: impl Into<SharedString>) -> KbdElement {
    ui::kbd::kbd().label(Some(label.into()))
}

/// A progress bar.
pub fn progress(value: f32) -> ProgressElement {
    ui::progress::progress().value(value)
}

/// A text progress meter.
pub fn ascii_meter(value: f32) -> AsciiMeterElement {
    ui::progress::ascii_meter().value(value)
}

/// A status row.
pub fn status_line(
    label: impl Into<SharedString>,
    value: impl Into<SharedString>,
) -> StatusLineElement {
    ui::status::status_line()
        .label(Some(label.into()))
        .value(Some(value.into()))
}

/// Registers the components exported to TSX as `nsh-ascii`.
#[native_module("nsh-ascii")]
fn native(registry: &mut Registry) {
    ui::register(registry);
    theme::register(registry);
}
