//! Teletype printing helpers: a shared line counter and layout-preserving
//! printed text.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::motion::{Printer, Typer};

/// The print state shared by a dialog or menu panel.
///
/// Parts that print allocate a line slot in JSX order while the panel is
/// being built; `arm` then starts the single row printer once the panel has
/// mounted. Everything holds its final layout from the first frame.
#[derive(Clone, Copy)]
pub(crate) struct PrintContext {
    printer: Printer,
    total: Signal<u32>,
}

impl PrintContext {
    /// A fresh print context for one opening.
    pub(crate) fn new() -> Self {
        Self {
            printer: Printer::new(),
            total: signal(0),
        }
    }

    /// Allocates the next line index, in mount order.
    pub(crate) fn slot(&self) -> u32 {
        let mut slot = 0;
        self.total.update(|next| {
            slot = *next;
            *next += 1;
        });
        slot
    }

    /// Prints once the panel's slots are known; later registrations restart
    /// with the fuller count so no row stays hidden.
    pub(crate) fn arm(&self) {
        let printer = self.printer;
        let total = self.total;
        effect(move || {
            let count = total.get();
            if count > 0 {
                printer.print(count, true);
            }
        });
    }

    /// Whether line `slot` has been printed; reading subscribes.
    pub(crate) fn printed(&self, slot: u32) -> bool {
        slot < self.printer.printed()
    }

    /// Whether the active row's hard-cut cursor is lit; reading subscribes.
    pub(crate) fn cursor_at(&self, slot: u32) -> bool {
        self.printer.cursor() && self.printer.printed() == slot + 1
    }

    /// The hidden class for a slot that has not printed yet. Hidden content
    /// keeps its space, so the panel never resizes.
    pub(crate) fn hidden(&self, slot: u32) -> &'static str {
        if self.printed(slot) { "" } else { "invisible" }
    }
}

/// A one-character cursor slot: a block while the cursor is lit, a space
/// otherwise, so a line never changes width when the cursor blinks.
pub(crate) fn print_cursor(ctx: PrintContext, slot: u32, class: &'static str) -> Text {
    text(move || SharedString::from(if ctx.cursor_at(slot) { "█" } else { " " }))
        .app_class(Some(cn([class, "text-primary"])))
}

/// A printed list row: the row's content keeps its layout while hidden until
/// `slot` prints, and a fixed-width cursor cell trails it. Used by select and
/// menu rows so the popup never resizes while rows appear.
pub(crate) fn printed_row(
    printer: Printer,
    slot: u32,
    content: AnyElement,
    cursor_class: &'static str,
) -> AnyElement {
    view()
        .app_class(Some(SharedString::from("flex flex-row items-center gap-1")))
        .child(
            view()
                .app_class(move || {
                    Some(SharedString::from(if printer.printed() > slot {
                        ""
                    } else {
                        "invisible"
                    }))
                })
                .child(content),
        )
        .child(
            text(move || {
                SharedString::from(if printer.cursor() && printer.printed() == slot + 1 {
                    "█"
                } else {
                    " "
                })
            })
            .app_class(Some(cn([cursor_class, "text-primary"]))),
        )
        .into_element()
}

/// Layout-preserving typed text driven by a [`Typer`].
///
/// The full string is always laid out: typed characters are ink, the print
/// head is a reverse-video cell, and untyped characters are hidden in place.
/// Reduced motion shows the whole string immediately.
pub(crate) fn typed_text(
    value: impl Fn() -> SharedString + 'static,
    typer: Typer,
    class: impl Fn() -> SharedString + 'static,
) -> AnyElement {
    dynamic(move || {
        let raw = value();
        let shown = typer.shown();
        let typing = typer.typing();
        let mut root = text("");
        root = root.app_class(Some(class()));
        for (index, ch) in raw.chars().enumerate() {
            let index = index as u32;
            let mut part = text(SharedString::from(ch.to_string()));
            if typing && index == shown {
                part = part.app_class(Some(SharedString::from(
                    "bg-primary text-primary-foreground",
                )));
            } else if typing && index > shown {
                part = part.app_class(Some(SharedString::from("invisible")));
            }
            root = root.child(part);
        }
        root.into_element()
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = cn([
            "invisible",
            "bg-primary",
            "text-primary-foreground",
            "text-primary",
            "font-mono text-xs font-bold",
            "flex flex-row items-center gap-1",
            "flex w-full flex-row items-center gap-1",
        ]);
        let unknown = crate::cn::unknown_classes(all.as_ref());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
