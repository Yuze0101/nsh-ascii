//! Signature terminal compositions.

pub mod boot_sequence;
pub mod log_viewer;
pub mod process_table;
pub mod status_dashboard;
pub mod terminal_window;

use nsh_core::prelude::*;

pub use boot_sequence::{
    BootLine, BootSequence, BootSequenceElement, BootSequenceProps, BootState,
};
pub use log_viewer::{LogEntry, LogLevel, LogViewer, LogViewerElement, LogViewerProps};
pub use process_table::{
    ProcessRow, ProcessState, ProcessTable, ProcessTableElement, ProcessTableProps,
};
pub use status_dashboard::{
    DashboardMetric, DashboardTone, StatusDashboard, StatusDashboardElement, StatusDashboardProps,
};
pub use terminal_window::{TerminalWindow, TerminalWindowElement, TerminalWindowProps};

/// A terminal window with title and content.
pub fn terminal_window(title: impl Into<SharedString>) -> TerminalWindowElement {
    terminal_window::terminal_window().title(Some(title.into()))
}

/// A boot sequence.
pub fn boot_sequence(lines: Vec<BootLine>) -> BootSequenceElement {
    boot_sequence::boot_sequence().lines(lines)
}

/// A log viewer.
pub fn log_viewer(entries: Vec<LogEntry>) -> LogViewerElement {
    log_viewer::log_viewer().entries(entries)
}

/// A process table.
pub fn process_table(rows: Vec<ProcessRow>) -> ProcessTableElement {
    process_table::process_table().rows(rows)
}

/// A status dashboard.
pub fn status_dashboard(
    title: impl Into<SharedString>,
    metrics: Vec<DashboardMetric>,
) -> StatusDashboardElement {
    status_dashboard::status_dashboard()
        .title(Some(title.into()))
        .metrics(metrics)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    boot_sequence::register(registry);
    log_viewer::register(registry);
    process_table::register(registry);
    status_dashboard::register(registry);
    terminal_window::register(registry);
}
