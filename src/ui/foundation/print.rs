//! Teletype printing helpers: a shared line counter and layout-preserving
//! printed text.

use nsh_core::prelude::*;

use crate::cn::cn;
use crate::ui::foundation::motion::{Printer, TickRun, Typer};

/// The row height the body scan advances per lattice tick.
const BODY_ROW_HEIGHT: f32 = 24.0;

/// A dialog or panel body that scans in row by row.
///
/// The full content is laid out from the first frame; an opaque veil covers
/// it from the bottom and recedes one row per lattice tick, its top edge
/// carrying a primary scan line. The panel's size never changes. Reduced
/// motion removes the veil immediately and starts no timer.
pub(crate) fn printed_body(content: Prop<Children>, veil: &'static str) -> AnyElement {
    let height = signal(None::<f32>);
    let remaining = signal(0.0_f32);
    let run = TickRun::new();
    let started = stored(false);
    cleanup(move || run.stop());
    view()
        .app_class(Some(SharedString::from(
            "relative flex w-full flex-col gap-4",
        )))
        .on_layout(move |bounds: &Bounds<Points>| {
            let total = bounds.size.height.0;
            if total <= 0.0 || started.replace(true) {
                return;
            }
            height.set(Some(total));
            if reduce_motion() {
                remaining.set(0.0);
                return;
            }
            let rows = ((total / BODY_ROW_HEIGHT).ceil() as u32).max(1);
            remaining.set(total);
            run.play(true, rows, move |elapsed| {
                let left = (total - elapsed as f32 * BODY_ROW_HEIGHT).max(0.0);
                remaining.set(left);
            });
        })
        .child(content)
        .child(dynamic(move || {
            if reduce_motion() {
                return None;
            }
            let Some(total) = height.get() else {
                return Some(
                    view()
                        .accessibility_elements_hidden(true)
                        .app_class(Some(cn(["pointer-events-none absolute inset-0", veil])))
                        .into_element(),
                );
            };
            let left = remaining.get().min(total);
            if left <= 0.0 {
                return None;
            }
            Some(
                view()
                    .accessibility_elements_hidden(true)
                    .app_class(Some(cn([
                        "pointer-events-none absolute bottom-0 left-0 right-0",
                        veil,
                    ])))
                    .h(px(left))
                    .child(view().app_class(Some(SharedString::from(
                        "absolute left-0 right-0 top-0 h-[2px] bg-primary",
                    ))))
                    .into_element(),
            )
        }))
        .into_element()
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
            "relative flex w-full flex-col gap-4",
            "pointer-events-none absolute inset-0",
            "pointer-events-none absolute bottom-0 left-0 right-0",
            "bg-popover",
            "bg-card",
            "absolute left-0 right-0 top-0 h-[2px] bg-primary",
        ]);
        let unknown = crate::cn::unknown_classes(all.as_ref());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
