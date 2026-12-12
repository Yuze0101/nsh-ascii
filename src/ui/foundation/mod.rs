//! Pixel and ASCII foundation primitives.

pub mod ascii_rule;
pub mod cursor;
pub mod dither_surface;
pub mod glyph_icon;
pub mod pixel_grid;

use nsh_core::prelude::*;

pub use ascii_rule::{AsciiRule, AsciiRuleElement, AsciiRuleOrientation, AsciiRuleProps};
pub use cursor::{Cursor, CursorElement, CursorMode, CursorProps};
pub use dither_surface::{
    DitherPattern, DitherSurface, DitherSurfaceElement, DitherSurfaceProps, DitherTone,
};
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

/// A terminal cursor.
pub fn cursor() -> CursorElement {
    cursor::cursor()
}

/// A glyph icon.
pub fn glyph_icon(name: GlyphName) -> GlyphIconElement {
    glyph_icon::glyph_icon().name(name)
}

pub(crate) fn register(registry: &mut Registry) {
    ascii_rule::register(registry);
    cursor::register(registry);
    dither_surface::register(registry);
    glyph_icon::register(registry);
    pixel_grid::register(registry);
}
