//! The terminal (Cell-grid) dialect helpers shared by the components.
//!
//! The terminal backend draws the same Rust component tree on a grid of
//! character Cells. Pixel sizes, font metrics, opacity, rings and transforms
//! are not part of that surface, so components that draw physical LED dots
//! switch to a character-cell encoding here (Braille 2x4, block and box
//! drawing). The semantic model, props, events and `nsh/base` behavior stay
//! the same across both dialects.

use nsh_core::prelude::*;

/// Whether the app is drawing in the terminal idiom.
pub fn is_terminal() -> bool {
    nsh_base::terminal::is_terminal()
}

/// One Cell's height in points, as the terminal's text engine measures a
/// glyph. Views in the terminal idiom are laid out on whole Cells.
pub(crate) fn cell_height() -> f32 {
    text_metrics("", "0").height.0.max(1.0)
}

/// Encodes a 5x5 LED dot mask into two rows of three Braille characters
/// (top rows 0-3, then row 4 in the first dot row of the bottom line).
pub(crate) fn braille_5x5(mask: u32) -> [String; 2] {
    const BRAILLE_BITS: [[u32; 2]; 4] = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];
    let mut top = String::with_capacity(3);
    let mut bottom = String::with_capacity(3);
    for cx in 0..3 {
        let mut top_mask = 0u32;
        let mut bottom_mask = 0u32;
        for dx in 0..2 {
            let x = cx * 2 + dx;
            if x >= 5 {
                continue;
            }
            for (dy, bit_row) in BRAILLE_BITS.iter().enumerate() {
                if mask & (1u32 << (dy * 5 + x)) != 0 {
                    top_mask |= bit_row[dx];
                }
                let y = 4 + dy;
                if y < 5 && mask & (1u32 << (y * 5 + x)) != 0 {
                    bottom_mask |= bit_row[dx];
                }
            }
        }
        top.push(char::from_u32(0x2800 | top_mask).unwrap_or('⠀'));
        bottom.push(char::from_u32(0x2800 | bottom_mask).unwrap_or('⠀'));
    }
    [top, bottom]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_empty_mask_is_blank_braille() {
        assert_eq!(braille_5x5(0), ["⠀⠀⠀".to_string(), "⠀⠀⠀".to_string()]);
    }

    #[test]
    fn dots_land_on_their_braille_cells() {
        // Center dot (x=2, y=2) is left column, dot row 2: U+2804.
        let [top, bottom] = braille_5x5(1 << (2 * 5 + 2));
        assert_eq!(top, "⠀⠄⠀");
        assert_eq!(bottom, "⠀⠀⠀");
        // Bottom-left dot (x=0, y=4) is the first dot of the second row.
        let [top, bottom] = braille_5x5(1 << (4 * 5));
        assert_eq!(top, "⠀⠀⠀");
        assert_eq!(bottom, "⠁⠀⠀");
    }

    #[test]
    fn every_dot_of_the_corner_mask_lands_in_its_own_dot() {
        let [top, bottom] = braille_5x5(1 | (1 << 4) | (1 << 20) | (1 << 24));
        assert_eq!(top.chars().count(), 3);
        assert_eq!(bottom.chars().count(), 3);
        assert_ne!(top, "⠀⠀⠀");
        assert_ne!(bottom, "⠀⠀⠀");
    }
}
