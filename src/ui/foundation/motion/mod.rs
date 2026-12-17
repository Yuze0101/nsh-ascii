//! The dot-field motion kernel: clocks, the afterglow ladder, wave
//! propagation, finite lattice runs and the reduced-motion guard.
//!
//! Motion in this library is hardware, not web: stepped frames and hard cuts
//! on one lattice tick. State lands at once and cools through a fixed rung
//! ladder; a change may propagate through cells as a wave whose delay is
//! `distance / speed`; nothing interpolates and nothing fades. The types
//! here make those rules the only way to build motion: a component picks a
//! [`Rung`], a [`Wave`] and a [`Speed`], plays finite sequences through a
//! [`TickRun`], and gets the clock, cleanup and reduced-motion resting frame
//! from this module.

mod lattice;

pub(crate) use lattice::{Blink, Glow, Printer, Receipt, Refusal, Rung, TickRun, Typer};

use std::time::Duration;

use nsh_core::prelude::*;

/// The lattice tick: cells change state only on this clock.
pub(crate) const LATTICE_TICK: Duration = Duration::from_millis(45);

/// The standard stepped busy cadence: two lattice ticks (~11 fps).
pub(crate) const FRAME_INTERVAL: Duration = Duration::from_millis(90);

/// An indeterminate scan pass: two lattice ticks.
pub(crate) const SCAN_INTERVAL: Duration = Duration::from_millis(90);

/// A travelling waveform: three lattice ticks (~7 fps).
pub(crate) const WAVE_INTERVAL: Duration = Duration::from_millis(135);

/// The hard-cut cursor and running-state blink half-period: twelve ticks.
pub(crate) const BLINK_INTERVAL: Duration = Duration::from_millis(540);

/// A hard-cut blink expressed in lattice ticks.
pub(crate) const BLINK_TICKS: u32 = 12;

/// Standby heartbeat: lit period, thirty-one ticks.
#[allow(
    dead_code,
    reason = "documented clock mirrored by the gallery Motion lab"
)]
pub(crate) const IDLE_ON_INTERVAL: Duration = Duration::from_millis(1395);

/// Standby heartbeat: unlit period, forty-seven ticks.
#[allow(
    dead_code,
    reason = "documented clock mirrored by the gallery Motion lab"
)]
pub(crate) const IDLE_OFF_INTERVAL: Duration = Duration::from_millis(2115);

/// Whether frame-driven motion may advance in the current environment.
///
/// Reduced motion freezes every indicator and every finite run on its
/// resting frame instead of spawning a timer.
pub(crate) fn motion_active(animated: bool) -> bool {
    animated && !reduce_motion()
}

#[cfg(test)]
mod tests {
    use super::*;
    use lattice::RELEASE_TICKS;

    #[test]
    fn every_clock_is_whole_lattice_ticks() {
        let tick = LATTICE_TICK.as_millis();
        for clock in [
            FRAME_INTERVAL,
            SCAN_INTERVAL,
            WAVE_INTERVAL,
            BLINK_INTERVAL,
            IDLE_ON_INTERVAL,
            IDLE_OFF_INTERVAL,
        ] {
            assert_eq!(
                clock.as_millis() % tick,
                0,
                "clock {clock:?} is not a whole number of {LATTICE_TICK:?} ticks"
            );
        }
    }

    #[test]
    fn clocks_stay_on_the_stepped_contract() {
        for frame in [FRAME_INTERVAL, SCAN_INTERVAL, WAVE_INTERVAL] {
            assert!(
                frame >= Duration::from_millis(80) && frame <= Duration::from_millis(140),
                "loop clock {frame:?} is outside the 7-12 fps band"
            );
        }
        assert!(BLINK_INTERVAL >= Duration::from_millis(480));
        assert!(IDLE_ON_INTERVAL > BLINK_INTERVAL);
        assert!(IDLE_OFF_INTERVAL > IDLE_ON_INTERVAL);
    }

    #[test]
    fn release_and_feedback_fit_the_motion_budget() {
        let release = LATTICE_TICK * RELEASE_TICKS;
        assert!(
            release <= Duration::from_millis(400),
            "afterglow release {release:?} exceeds the page-level budget"
        );
        assert!(
            LATTICE_TICK <= Duration::from_millis(200),
            "a one-tick feedback wave must land inside 200 ms"
        );
    }

    #[test]
    fn component_sources_use_lattice_clock_not_tailwind_animation() {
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
            "data-dragging:opacity",
        ];
        for path in files {
            if path.components().any(|part| part.as_os_str() == "motion") {
                continue;
            }
            let source = std::fs::read_to_string(&path)
                .unwrap_or_else(|error| panic!("cannot read {}: {error}", path.display()));
            // Toasts delegate their entrance/exit to nsh_base's platform
            // transition contract; its swipe-follow class is transition-none.
            let platform_toast = path
                .file_name()
                .is_some_and(|name| name == "toast.rs" || name == "toaster.rs");
            for token in forbidden {
                if platform_toast && token == "transition-none" {
                    continue;
                }
                assert!(
                    !source.contains(token),
                    "{} still uses `{token}`; use a stepped lattice clock instead",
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
