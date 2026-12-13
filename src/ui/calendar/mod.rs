//! Calendar and date selection.

pub mod date_picker;
pub mod view;

#[cfg(test)]
use nsh_core::prelude::*;

pub use date_picker::{DatePicker, DatePickerElement, DatePickerEvent, DatePickerProps};
pub use nsh_base::{CalendarValue, Date, Matcher};
pub use nsh_base::{DatePickerValue, DateRangePreset, DateTime, OpenChangeReason, PickedDate};
pub use view::{
    Calendar, CalendarCaptionLayout, CalendarElement, CalendarEvent, CalendarMode, CalendarProps,
};

/// A calendar selecting one initial date.
pub fn calendar(default_selected: Date) -> CalendarElement {
    view::calendar().default_selected(default_selected)
}

/// An empty ASCII date picker.
pub fn date_picker() -> DatePickerElement {
    date_picker::date_picker()
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    date_picker::register(registry);
    view::register(registry);
}
