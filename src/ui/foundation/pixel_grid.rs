//! A decorative fixed-cell pixel grid.

use nsh_core::prelude::*;

const BASE: &str = "flex flex-col gap-1 border-2 border-border bg-background p-3 \
    font-mono text-xs leading-none text-muted-foreground";
const ROW: &str = "flex flex-row gap-2";
const CELL: &str = "w-3 text-center";

/// Props for [`PixelGrid`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct PixelGridProps {
    /// Column count.
    #[prop(default = 8)]
    pub columns: Prop<u32>,
    /// Row count.
    #[prop(default = 4)]
    pub rows: Prop<u32>,
    /// One cell glyph.
    pub glyph: Prop<Option<SharedString>>,
    /// Content placed below the decorative grid.
    pub children: Prop<Children>,
}

/// A printable-ASCII dot grid.
#[component]
pub fn PixelGrid(props: PixelGridProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .app_class(Some(SharedString::from(BASE)))
        .child(
            view()
                .accessibility_elements_hidden(true)
                .flex_col()
                .gap_1()
                .child(dynamic(move || {
                    let columns = props.columns.get().clamp(1, 32);
                    let rows = props.rows.get().clamp(1, 24);
                    let glyph = props.glyph.get().unwrap_or_else(|| SharedString::from("."));
                    let mut grid = view().flex_col().gap_1();
                    for _ in 0..rows {
                        let mut row = view().app_class(Some(SharedString::from(ROW)));
                        for _ in 0..columns {
                            row = row.child(
                                text(glyph.clone()).app_class(Some(SharedString::from(CELL))),
                            );
                        }
                        grid = grid.child(row);
                    }
                    grid.into_element()
                })),
        )
        .child(props.children)
}

impl PixelGridElement {
    /// `.glyph("#")`.
    pub fn with_glyph(self, glyph: impl Into<SharedString>) -> Self {
        self.glyph(Some(glyph.into()))
    }
}

pub(crate) fn register(registry: &mut Registry) {
    registry.register::<PixelGrid>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!("{BASE} {ROW} {CELL}");
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
