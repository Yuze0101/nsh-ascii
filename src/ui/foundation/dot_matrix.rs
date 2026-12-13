//! A character-grid dot matrix with ordered dithering.

use nsh_core::prelude::*;

const BASE: &str = "inline-flex flex-col border-2 border-border bg-background p-2 \
    font-mono text-[9px] leading-none text-foreground";
const ROW: &str = "flex flex-row";
const CELL: &str = "w-[6px] text-center";

/// The printable-ASCII ramp a [`DotMatrix`] maps its depth values to.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum DotRamp {
    /// A four-step block ramp.
    #[default]
    Dots,
    /// A ten-step ASCII tone ramp.
    Ascii,
    /// A three-step block ramp.
    Block,
}

impl DotRamp {
    fn glyphs(self) -> &'static [u8] {
        match self {
            DotRamp::Dots => b" .:+*",
            DotRamp::Ascii => b" .:-=+*#%@",
            DotRamp::Block => b" .#",
        }
    }
}

/// Props for [`DotMatrix`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct DotMatrixProps {
    /// Columns of cells.
    #[prop(default = 24)]
    pub columns: Prop<u32>,
    /// Rows of cells.
    #[prop(default = 10)]
    pub rows: Prop<u32>,
    /// One depth per cell, row-major, from 0 (empty) to 1 (solid). Missing
    /// cells read as 0.
    pub values: Prop<Vec<f32>>,
    /// The glyph ramp.
    #[prop(default)]
    pub ramp: Prop<DotRamp>,
    /// Applies a 4x4 Bayer threshold before the ramp: tone becomes a stipple
    /// of the ramp's glyphs.
    #[prop(default = true)]
    pub dither: Prop<bool>,
    /// Hides the matrix from assistive technology.
    #[prop(default = true)]
    pub decorative: Prop<bool>,
    /// Spoken label when not decorative.
    pub accessibility_label: Prop<Option<SharedString>>,
}

/// The 4x4 Bayer threshold, from 0 to 1.
const BAYER: [[f32; 4]; 4] = [
    [0.0, 8.0, 2.0, 10.0],
    [12.0, 4.0, 14.0, 6.0],
    [3.0, 11.0, 1.0, 9.0],
    [15.0, 7.0, 13.0, 5.0],
];

/// The glyph a depth maps to, at a cell.
fn cell_glyph(value: f32, ramp: DotRamp, dither: bool, x: usize, y: usize) -> char {
    let glyphs = ramp.glyphs();
    let last = glyphs.len() - 1;
    let value = value.clamp(0.0, 1.0);
    if !dither {
        return glyphs[(value * last as f32).round() as usize] as char;
    }
    let threshold = (BAYER[y % 4][x % 4] + 0.5) / 16.0;
    let scaled = value * last as f32;
    let floor = scaled.floor() as usize;
    let fract = scaled - floor as f32;
    let index = if fract > threshold { floor + 1 } else { floor };
    glyphs[index.min(last)] as char
}

/// A character-grid dot matrix: depth values in, printable ASCII out.
#[component]
pub fn DotMatrix(props: DotMatrixProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    view()
        .accessibility_elements_hidden(move || props.decorative.get())
        .label(move || props.accessibility_label.get().unwrap_or_default())
        .app_class(Some(SharedString::from(BASE)))
        .child(dynamic(move || {
            let columns = props.columns.get().clamp(1, 80) as usize;
            let rows = props.rows.get().clamp(1, 40) as usize;
            let values = props.values.get();
            let ramp = props.ramp.get();
            let dither = props.dither.get();
            let mut matrix = view().flex_col();
            for y in 0..rows {
                let mut row = view().app_class(Some(SharedString::from(ROW)));
                for x in 0..columns {
                    let value = values.get(y * columns + x).copied().unwrap_or_default();
                    row = row.child(
                        text(cell_glyph(value, ramp, dither, x, y).to_string())
                            .app_class(Some(SharedString::from(CELL))),
                    );
                }
                matrix = matrix.child(row);
            }
            matrix.into_element()
        }))
}

impl DotMatrixElement {
    /// `.ramp(DotRamp::Ascii)`.
    pub fn ascii(self) -> Self {
        self.ramp(DotRamp::Ascii)
    }

    /// `.dither(false)`.
    pub fn plain(self) -> Self {
        self.dither(false)
    }
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<DotMatrix>();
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

    #[test]
    fn dithering_keeps_every_glyph_printable_ascii() {
        for ramp in [DotRamp::Dots, DotRamp::Ascii, DotRamp::Block] {
            for step in 0..=10 {
                let value = step as f32 / 10.0;
                for y in 0..4 {
                    for x in 0..4 {
                        let glyph = cell_glyph(value, ramp, true, x, y);
                        assert!(
                            (' '..='~').contains(&glyph),
                            "not printable ASCII: {glyph:?}"
                        );
                    }
                }
            }
        }
    }
}
