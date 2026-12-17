//! The lattice types: afterglow rungs, waves and finite stepped runs.

use nsh_core::prelude::*;

use super::{BLINK_INTERVAL, LATTICE_TICK, motion_active};

/// How many ticks a pulse takes to cool back to rest.
pub(crate) const RELEASE_TICKS: u32 = 5;

/// Ticks a refusal ink wave and nudge take.
pub(crate) const REFUSAL_TICKS: u32 = 2;
pub(crate) const NUDGE_LEFT: &str = "-translate-x-0.5";
pub(crate) const NUDGE_RIGHT: &str = "translate-x-0.5";

/// The refusal nudge: one cell left, one cell right, then home.
pub(crate) const fn refusal_nudge(phase: u32) -> &'static str {
    match phase {
        0 => NUDGE_LEFT,
        1 => NUDGE_RIGHT,
        _ => "",
    }
}

/// One rung of the afterglow ladder.
///
/// A cell lands on [`Rung::Hot`] at once, holds [`Rung::Lit`] for two ticks,
/// [`Rung::Cool`] for two more and is back on [`Rung::Rest`] after five. The
/// accent is the wavefront: only `Hot` wears the primary fill.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum Rung {
    /// The tick of the change.
    Hot,
    /// The next two ticks: regular ink.
    Lit,
    /// The last two ticks: shade.
    Cool,
    /// Settled.
    Rest,
}

impl Rung {
    /// The rung of a cell that changed `age` ticks ago.
    pub(crate) const fn at(age: u32) -> Self {
        match age {
            0 => Rung::Hot,
            1..=2 => Rung::Lit,
            3..=4 => Rung::Cool,
            _ => Rung::Rest,
        }
    }

    /// The fill of a dot cell; `Rest` is the field's quiet dot.
    pub(crate) const fn cell(self) -> &'static str {
        match self {
            Rung::Hot => "bg-primary",
            Rung::Lit => "bg-foreground",
            Rung::Cool => "bg-muted-foreground",
            Rung::Rest => "bg-border",
        }
    }

    /// The surface fill of a row or readout cell.
    pub(crate) const fn surface(self) -> &'static str {
        match self {
            Rung::Hot => "bg-primary",
            Rung::Lit => "bg-foreground",
            Rung::Cool => "bg-muted",
            Rung::Rest => "",
        }
    }

    /// The ink that reads on [`Rung::surface`]; `Rest` keeps the surface's
    /// own text color.
    pub(crate) const fn ink(self) -> &'static str {
        match self {
            Rung::Hot => "text-primary-foreground",
            Rung::Lit => "text-background",
            Rung::Cool => "text-foreground",
            Rung::Rest => "",
        }
    }

    /// The afterglow outline for controls that keep their own fill.
    pub(crate) const fn outline(self) -> &'static str {
        match self {
            Rung::Hot => "outline outline-1 outline-primary",
            Rung::Lit => "outline outline-1 outline-foreground",
            Rung::Cool => "outline outline-1 outline-muted-foreground",
            Rung::Rest => "",
        }
    }
}

/// A finite run of lattice ticks.
///
/// `play` shows tick 0 at once (zero-tick attack), steps once per lattice
/// tick and ends on the resting frame at `ticks`. Under reduced motion only
/// the resting frame is delivered and no timer starts. Starting again
/// replaces the previous run.
#[derive(Clone, Copy)]
pub(crate) struct TickRun {
    task: Stored<Option<Spawned<()>>>,
    generation: Stored<u64>,
}

impl TickRun {
    /// A stopped run, owned by the current component.
    pub(crate) fn new() -> Self {
        Self {
            task: stored(None),
            generation: stored(0),
        }
    }

    /// Stops any running sequence.
    pub(crate) fn stop(&self) {
        self.generation.with(|value| *value = value.wrapping_add(1));
        let task = self.task.try_with(|slot| slot.take()).flatten();
        if let Some(task) = task {
            task.cancel();
        }
    }

    /// Plays frames `0..=ticks`.
    pub(crate) fn play(&self, animated: bool, ticks: u32, step: impl Fn(u32) + 'static) {
        self.stop();
        if !motion_active(animated) {
            step(ticks);
            return;
        }
        step(0);
        if ticks == 0 {
            return;
        }
        let current = self.generation.get();
        let state = *self;
        let elapsed = stored(0u32);
        let step = std::rc::Rc::new(step);
        let task = set_interval(LATTICE_TICK, move || {
            if state.generation.get() != current {
                return;
            }
            let next = elapsed.get() + 1;
            elapsed.replace(next);
            step(next.min(ticks));
            if next >= ticks {
                let task = state.task.try_with(|slot| slot.take()).flatten();
                if let Some(task) = task {
                    task.cancel();
                }
            }
        });
        self.task.with(|slot| *slot = Some(task));
    }
}

/// An afterglow pulse on the shared ladder: instant on, five-tick delayed
/// off, settled under reduced motion.
#[derive(Clone, Copy)]
pub(crate) struct Glow {
    age: Signal<u32>,
    run: TickRun,
}

impl Glow {
    /// A settled glow.
    pub(crate) fn new() -> Self {
        Self {
            age: signal(RELEASE_TICKS),
            run: TickRun::new(),
        }
    }

    /// Starts the ladder at `Hot`. Reduced motion or `animated = false`
    /// leaves the cell settled.
    pub(crate) fn pulse(&self, animated: bool) {
        let age = self.age;
        self.run
            .play(animated, RELEASE_TICKS, move |elapsed| age.set(elapsed));
    }

    /// The current rung; reading it subscribes the caller.
    pub(crate) fn rung(&self) -> Rung {
        Rung::at(self.age.get())
    }
}

/// A hard-cut blink on the slow clock.
///
/// While armed it alternates lit/unlit every [`BLINK_INTERVAL`]; disarmed or
/// under reduced motion it holds lit, so a marker never disappears.
#[derive(Clone, Copy)]
pub(crate) struct Blink {
    lit: Signal<bool>,
    task: Stored<Option<Spawned<()>>>,
    armed: Stored<bool>,
}

impl Blink {
    /// A steady, lit blink.
    pub(crate) fn new() -> Self {
        Self {
            lit: signal(true),
            task: stored(None),
            armed: stored(false),
        }
    }

    /// Whether the current frame is lit; reading it subscribes the caller.
    pub(crate) fn lit(&self) -> bool {
        self.lit.get()
    }

    /// Arms or disarms the slow hard-cut.
    pub(crate) fn arm(&self, armed: bool, animated: bool) {
        let active = armed && motion_active(animated);
        let was = self.armed.replace(active);
        if active == was {
            return;
        }
        let previous = self.task.try_with(|slot| slot.take()).flatten();
        if let Some(task) = previous {
            task.cancel();
        }
        self.lit.set(true);
        if active {
            let lit = self.lit;
            let task = set_interval(BLINK_INTERVAL, move || {
                lit.update(|value| *value = !*value);
            });
            self.task.try_with(|slot| *slot = Some(task));
        }
    }
}

/// A two-tick refusal: a border ink wave and a one-cell left/right nudge.
///
/// `watch` starts the sequence when an invalid flag turns true; the field
/// itself stays still again after two ticks and never moves under reduced
/// motion.
#[derive(Clone, Copy)]
pub(crate) struct Refusal {
    phase: Signal<u32>,
    run: TickRun,
}

impl Refusal {
    /// A settled refusal.
    pub(crate) fn new() -> Self {
        Self {
            phase: signal(REFUSAL_TICKS),
            run: TickRun::new(),
        }
    }

    /// Watches an invalid flag and pulses on false→true.
    pub(crate) fn watch(&self, invalid: impl Fn() -> bool + Copy + 'static) {
        let initial = untracked(|| invalid());
        let last = stored(initial);
        let state = *self;
        effect(move || {
            let now = invalid();
            let was = last.replace(now);
            if now && !was {
                state
                    .run
                    .play(motion_active(true), REFUSAL_TICKS, move |elapsed| {
                        state.phase.set(elapsed)
                    });
            } else if !now {
                state.run.stop();
                state.phase.set(REFUSAL_TICKS);
            }
        });
    }

    /// Whether the border is still in its hot accent frames.
    pub(crate) fn heating(&self) -> bool {
        self.phase.get() < REFUSAL_TICKS
    }

    /// The one-cell nudge for the current frame, or empty when home.
    pub(crate) fn nudge(&self) -> &'static str {
        refusal_nudge(self.phase.get())
    }
}

/// A one-shot confirmation state, such as a copied receipt.
///
/// `hold` lands lit at once and, while motion is active, clears after the
/// given lattice ticks. Under reduced motion the receipt stays lit with no
/// timer. Holding again replaces the previous countdown.
#[derive(Clone, Copy)]
pub(crate) struct Receipt {
    lit: Signal<bool>,
    task: Stored<Option<Spawned<()>>>,
}

impl Receipt {
    /// A cleared receipt.
    pub(crate) fn new() -> Self {
        Self {
            lit: signal(false),
            task: stored(None),
        }
    }

    /// Whether the receipt is showing; reading it subscribes the caller.
    pub(crate) fn lit(&self) -> bool {
        self.lit.get()
    }

    /// Shows the receipt for `ticks`.
    pub(crate) fn hold(&self, animated: bool, ticks: u32) {
        let previous = self.task.try_with(|slot| slot.take()).flatten();
        if let Some(task) = previous {
            task.cancel();
        }
        self.lit.set(true);
        if !motion_active(animated) || ticks == 0 {
            return;
        }
        let lit = self.lit;
        let task = set_timeout(LATTICE_TICK * ticks, move || lit.set(false));
        self.task.try_with(|slot| *slot = Some(task));
    }
}

/// Characters a typed readout advances per lattice tick.
pub(crate) const TYPE_CHARS_PER_TICK: u32 = 3;

/// A fixed-size row printer: one row lands on the first frame, one more per
/// lattice tick, with the slow hard-cut cursor armed until the last tick.
/// Reduced motion prints every row at once and starts no timer.
#[derive(Clone, Copy)]
pub(crate) struct Printer {
    printed: Signal<u32>,
    active: Signal<bool>,
    total: Stored<u32>,
    run: TickRun,
    blink: Blink,
}

impl Printer {
    /// A printer with nothing printed yet.
    pub(crate) fn new() -> Self {
        Self {
            printed: signal(0),
            active: signal(false),
            total: stored(0),
            run: TickRun::new(),
            blink: Blink::new(),
        }
    }

    /// Prints `total` rows, one per tick; calling again replaces the run.
    pub(crate) fn print(&self, total: u32, animated: bool) {
        self.run.stop();
        self.blink.arm(false, animated);
        self.total.replace(total);
        if total == 0 {
            self.printed.set(0);
            self.active.set(false);
            return;
        }
        let printed = self.printed;
        let active = self.active;
        let blink = self.blink;
        self.run.play(animated, total, move |elapsed| {
            printed.set((elapsed + 1).min(total));
            let running = elapsed < total;
            active.set(running);
            blink.arm(running, animated);
        });
    }

    /// How many rows are visible now; reading it subscribes the caller.
    pub(crate) fn printed(&self) -> u32 {
        self.printed.get()
    }

    /// Whether the hard-cut block cursor is lit right now.
    pub(crate) fn cursor(&self) -> bool {
        self.active.get() && self.blink.lit()
    }

    /// Snaps to the fully printed, inactive rest state.
    pub(crate) fn settle(&self) {
        self.run.stop();
        self.blink.arm(false, false);
        self.printed.set(self.total.get());
        self.active.set(false);
    }
}

/// A typed readout printer: `TYPE_CHARS_PER_TICK` characters per lattice
/// tick behind the slow hard-cut cursor. Reduced motion shows the whole
/// string and starts no timer.
#[derive(Clone, Copy)]
pub(crate) struct Typer {
    shown: Signal<u32>,
    active: Signal<bool>,
    total: Stored<u32>,
    run: TickRun,
    blink: Blink,
}

impl Typer {
    /// A typer resting at zero characters.
    pub(crate) fn new() -> Self {
        Self {
            shown: signal(0),
            active: signal(false),
            total: stored(0),
            run: TickRun::new(),
            blink: Blink::new(),
        }
    }

    /// Types a string of `len` characters; calling again replaces the run.
    pub(crate) fn type_text(&self, len: u32, animated: bool) {
        self.run.stop();
        self.blink.arm(false, animated);
        self.total.replace(len);
        let ticks = len.div_ceil(TYPE_CHARS_PER_TICK);
        let shown = self.shown;
        let active = self.active;
        let blink = self.blink;
        self.run.play(animated, ticks, move |elapsed| {
            shown.set((elapsed * TYPE_CHARS_PER_TICK).min(len));
            let running = elapsed < ticks;
            active.set(running);
            blink.arm(running, animated);
        });
    }

    /// How many characters are visible now; reading it subscribes.
    pub(crate) fn shown(&self) -> u32 {
        self.shown.get()
    }

    /// Whether typing is still under way; reading it subscribes.
    pub(crate) fn typing(&self) -> bool {
        self.active.get()
    }

    /// Shows the whole string at once, inactive.
    pub(crate) fn settle(&self) {
        self.run.stop();
        self.blink.arm(false, false);
        self.shown.set(self.total.get());
        self.active.set(false);
    }
}

/// A cell on a dot field, in whole columns and rows from its top-left.
#[allow(dead_code, reason = "the wave propagation kernel for dot-field motion")]
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub(crate) struct Cell {
    /// Column index.
    pub x: u32,
    /// Row index.
    pub y: u32,
}

#[allow(dead_code, reason = "the wave propagation kernel for dot-field motion")]
impl Cell {
    /// Cell `(x, y)`.
    pub(crate) const fn new(x: u32, y: u32) -> Self {
        Self { x, y }
    }
}

/// Wave speed in cells per lattice tick.
#[allow(dead_code, reason = "the wave propagation kernel for dot-field motion")]
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub(crate) enum Speed {
    /// One cell per tick.
    One,
    /// Two cells per tick.
    Two,
    /// Three cells per tick.
    #[default]
    Three,
    /// Four cells per tick.
    Four,
}

#[allow(dead_code, reason = "the wave propagation kernel for dot-field motion")]
impl Speed {
    /// Cells crossed per tick.
    pub(crate) const fn cells(self) -> u32 {
        match self {
            Speed::One => 1,
            Speed::Two => 2,
            Speed::Three => 3,
            Speed::Four => 4,
        }
    }
}

/// A wave launched from an origin on tick `born`, moving at `speed`.
///
/// The delay to a cell is Chebyshev distance divided by speed; a cell shows
/// the ladder rung of `tick - born - delay`. Instant on, delayed off.
#[allow(dead_code, reason = "the wave propagation kernel for dot-field motion")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) struct Wave {
    /// Where the wave starts.
    pub origin: Cell,
    /// The tick the origin lit.
    pub born: u32,
    /// Cells crossed per tick.
    pub speed: Speed,
}

#[allow(dead_code, reason = "the wave propagation kernel for dot-field motion")]
impl Wave {
    /// A wave from `origin` on tick `born`.
    pub(crate) const fn new(origin: Cell, born: u32, speed: Speed) -> Self {
        Self {
            origin,
            born,
            speed,
        }
    }

    /// Ticks after `born` before the front reaches `cell`.
    pub(crate) const fn delay(&self, cell: Cell) -> u32 {
        let dx = self.origin.x.abs_diff(cell.x);
        let dy = self.origin.y.abs_diff(cell.y);
        let distance = if dx > dy { dx } else { dy };
        distance / self.speed.cells()
    }

    /// Ticks since the wave reached `cell`, or `None` if it has not yet.
    pub(crate) const fn age(&self, tick: u32, cell: Cell) -> Option<u32> {
        let arrived = self.born + self.delay(cell);
        if tick < arrived {
            None
        } else {
            Some(tick - arrived)
        }
    }

    /// Ticks until a wave of this speed crosses `extent` cells and plays out
    /// `tail` ticks of afterglow.
    pub(crate) const fn life(&self, extent: u32, tail: u32) -> u32 {
        extent.div_ceil(self.speed.cells()) + tail
    }

    /// Whether `tick` is past the wave's life.
    pub(crate) const fn expired(&self, tick: u32, extent: u32, tail: u32) -> bool {
        tick.saturating_sub(self.born) >= self.life(extent, tail)
    }
}

/// The freshest age among `waves` reaching `cell` on `tick`.
#[allow(dead_code, reason = "the wave propagation kernel for dot-field motion")]
pub(crate) fn freshest_age(waves: &[Wave], tick: u32, cell: Cell) -> Option<u32> {
    waves.iter().filter_map(|wave| wave.age(tick, cell)).min()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn afterglow_cools_over_five_ticks() {
        let rungs: Vec<Rung> = (0..=RELEASE_TICKS).map(Rung::at).collect();
        assert_eq!(
            rungs,
            vec![
                Rung::Hot,
                Rung::Lit,
                Rung::Lit,
                Rung::Cool,
                Rung::Cool,
                Rung::Rest,
            ]
        );
        assert_eq!(Rung::at(u32::MAX), Rung::Rest);
    }

    #[test]
    fn every_rung_class_is_known_to_nsh() {
        let mut classes = String::new();
        for rung in [Rung::Hot, Rung::Lit, Rung::Cool, Rung::Rest] {
            classes.push_str(rung.cell());
            classes.push(' ');
            classes.push_str(rung.surface());
            classes.push(' ');
            classes.push_str(rung.ink());
            classes.push(' ');
            classes.push_str(rung.outline());
            classes.push(' ');
        }
        classes.push_str(NUDGE_LEFT);
        classes.push(' ');
        classes.push_str(NUDGE_RIGHT);
        let unknown = crate::cn::unknown_classes(&classes);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }

    #[test]
    fn typing_advances_three_characters_per_tick() {
        assert_eq!(TYPE_CHARS_PER_TICK, 3);
        assert_eq!(5_u32.div_ceil(TYPE_CHARS_PER_TICK), 2);
        assert_eq!(6_u32.div_ceil(TYPE_CHARS_PER_TICK), 2);
        assert_eq!(1_u32.div_ceil(TYPE_CHARS_PER_TICK), 1);
    }

    #[test]
    fn refusal_nudges_left_then_right_then_home() {
        assert_eq!(refusal_nudge(0), NUDGE_LEFT);
        assert_eq!(refusal_nudge(1), NUDGE_RIGHT);
        assert_eq!(refusal_nudge(2), "");
    }

    #[test]
    fn wave_delay_is_chebyshev_distance_over_speed() {
        let wave = Wave::new(Cell::new(2, 2), 10, Speed::Two);
        assert_eq!(wave.age(10, Cell::new(2, 2)), Some(0));
        assert_eq!(wave.age(10, Cell::new(4, 4)), None);
        assert_eq!(wave.age(11, Cell::new(4, 4)), Some(0));
        assert_eq!(wave.age(10, Cell::new(6, 2)), None);
        assert_eq!(wave.age(12, Cell::new(6, 2)), Some(0));
        assert_eq!(wave.age(14, Cell::new(6, 2)), Some(2));
    }

    #[test]
    fn wave_front_is_instant_on_and_cools_with_age() {
        let wave = Wave::new(Cell::new(0, 0), 0, Speed::One);
        for distance in 0..=8u32 {
            let cell = Cell::new(distance, 0);
            let age = wave.age(distance, cell).expect("front reached on time");
            assert_eq!(age, 0, "front must be hot on arrival");
            assert_eq!(Rung::at(age), Rung::Hot);
            assert_eq!(
                wave.age(distance + RELEASE_TICKS, cell),
                Some(RELEASE_TICKS)
            );
            assert_eq!(Rung::at(RELEASE_TICKS), Rung::Rest);
        }
    }

    #[test]
    fn waves_expire_after_crossing_the_field() {
        let wave = Wave::new(Cell::new(0, 0), 3, Speed::Two);
        let extent = 9;
        let tail = 1 + RELEASE_TICKS;
        let life = wave.life(extent, tail);
        assert_eq!(life, 5 + tail);
        assert!(!wave.expired(3 + life - 1, extent, tail));
        assert!(wave.expired(3 + life, extent, tail));
    }

    #[test]
    fn freshest_wave_wins() {
        let old = Wave::new(Cell::new(0, 0), 0, Speed::One);
        let fresh = Wave::new(Cell::new(4, 0), 2, Speed::One);
        let cell = Cell::new(4, 0);
        assert_eq!(freshest_age(&[old, fresh], 3, cell), Some(1));
        assert_eq!(freshest_age(&[], 3, cell), None);
    }
}
