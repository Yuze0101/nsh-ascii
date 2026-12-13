//! Pixel and ASCII foundation primitives.

pub mod ascii_rule;
pub mod cursor;
pub mod dither_surface;
pub mod dot_matrix;
pub mod glyph_icon;
pub mod pixel_grid;

use nsh_core::prelude::*;

pub use ascii_rule::{AsciiRule, AsciiRuleElement, AsciiRuleOrientation, AsciiRuleProps};
pub use cursor::{Cursor, CursorElement, CursorMode, CursorProps};
pub use dither_surface::{
    DitherPattern, DitherSurface, DitherSurfaceElement, DitherSurfaceProps, DitherTone,
};
pub use dot_matrix::{DotMatrix, DotMatrixElement, DotMatrixProps, DotRamp};
pub use glyph_icon::{
    GlyphIcon, GlyphIconElement, GlyphIconProps, GlyphName, GlyphSize, GlyphTone,
};
pub use pixel_grid::{PixelGrid, PixelGridElement, PixelGridProps};

/// An unlabeled ASCII rule.
pub fn ascii_rule() -> AsciiRuleElement {
    ascii_rule::ascii_rule()
}

/// A labeled ASCII rule.
pub fn ascii_rule_label(label: impl Into<SharedString>) -> AsciiRuleElement {
    ascii_rule::ascii_rule().label(Some(label.into()))
}

/// A default decorative pixel grid.
pub fn pixel_grid() -> PixelGridElement {
    pixel_grid::pixel_grid()
}

/// A default dither surface.
pub fn dither_surface() -> DitherSurfaceElement {
    dither_surface::dither_surface()
}

/// A character-grid dot matrix.
pub fn dot_matrix(values: Vec<f32>) -> DotMatrixElement {
    dot_matrix::dot_matrix().values(values)
}

/// A terminal cursor.
pub fn cursor() -> CursorElement {
    cursor::cursor()
}

/// A glyph icon.
pub fn glyph_icon(name: GlyphName) -> GlyphIconElement {
    glyph_icon::glyph_icon().name(name)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    ascii_rule::register(registry);
    cursor::register(registry);
    dither_surface::register(registry);
    dot_matrix::register(registry);
    glyph_icon::register(registry);
    pixel_grid::register(registry);
}
