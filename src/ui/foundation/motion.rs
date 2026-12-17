//! The shared motion clocks and the reduced-motion guard.
//!
//! Motion in this library is hardware, not web: stepped frames and hard cuts
//! on a small set of fixed clocks. State keys land at once; busy and live
//! surfaces advance on a frame clock; cursors blink on a slower clock; idle
//! indicators breathe on a slow heartbeat. Nothing interpolates.

use std::time::Duration;

use nsh_core::prelude::*;

/// The standard stepped frame clock, about 11 frames per second.
pub(crate) const FRAME_INTERVAL: Duration = Duration::from_millis(90);

/// A slower scan pass across a panel or meter, about 10 frames per second.
pub(crate) const SCAN_INTERVAL: Duration = Duration::from_millis(100);

/// The travelling wave cadence, about 8 frames per second.
pub(crate) const WAVE_INTERVAL: Duration = Duration::from_millis(120);

/// The hard-cut cursor and running-state blink half-period.
pub(crate) const BLINK_INTERVAL: Duration = Duration::from_millis(530);

/// Standby heartbeat: lit period.
#[allow(
    dead_code,
    reason = "documented clock mirrored by the gallery Motion lab"
)]
pub(crate) const IDLE_ON_INTERVAL: Duration = Duration::from_millis(1400);

/// Standby heartbeat: unlit period.
#[allow(
    dead_code,
    reason = "documented clock mirrored by the gallery Motion lab"
)]
pub(crate) const IDLE_OFF_INTERVAL: Duration = Duration::from_millis(2100);

/// Whether frame-driven motion may advance in the current environment.
///
/// Reduced motion freezes every indicator on its resting frame instead of
/// spawning a timer.
pub(crate) fn motion_active(animated: bool) -> bool {
    animated && !reduce_motion()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clocks_stay_on_the_stepped_contract() {
        for frame in [FRAME_INTERVAL, SCAN_INTERVAL, WAVE_INTERVAL] {
            assert!(
                frame >= Duration::from_millis(80) && frame <= Duration::from_millis(125),
                "frame clock {frame:?} is outside the 8-12 fps band"
            );
        }
        assert!(BLINK_INTERVAL >= Duration::from_millis(480));
        assert!(IDLE_ON_INTERVAL > BLINK_INTERVAL);
        assert!(IDLE_OFF_INTERVAL > IDLE_ON_INTERVAL);
    }

    #[test]
    fn component_sources_use_frame_clocks_not_tailwind_animation() {
        let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src/ui");
        let mut files = Vec::new();
        collect_rust_files(&root, &mut files);
        let forbidden = [
            concat!("animate", "-pulse"),
            concat!("animate", "-spin"),
            concat!("animate", "-bounce"),
            concat!("animate", "-ping"),
            concat!("transition", "-colors"),
            concat!("transition", "-transform"),
            concat!("transition", "-opacity"),
            concat!("transition", "-all"),
            concat!("transition", "-none"),
            concat!("motion", "-reduce:"),
            concat!("duration", "-150"),
            concat!("ease", "-out"),
            concat!("ease", "-in"),
        ];
        for path in files {
            if path.file_name().is_some_and(|name| name == "motion.rs") {
                continue;
            }
            let source = std::fs::read_to_string(&path)
                .unwrap_or_else(|error| panic!("cannot read {}: {error}", path.display()));
            for token in forbidden {
                assert!(
                    !source.contains(token),
                    "{} still uses `{token}`; use a stepped frame clock instead",
                    path.display()
                );
            }
        }
    }

    fn collect_rust_files(dir: &std::path::Path, out: &mut Vec<std::path::PathBuf>) {
        let entries = std::fs::read_dir(dir)
            .unwrap_or_else(|error| panic!("cannot read {}: {error}", dir.display()));
        for entry in entries {
            let path = entry.expect("directory entry").path();
            if path.is_dir() {
                collect_rust_files(&path, out);
            } else if path.extension().is_some_and(|ext| ext == "rs") {
                out.push(path);
            }
        }
    }
}
