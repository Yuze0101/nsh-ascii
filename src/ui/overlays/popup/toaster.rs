//! Imperative ASCII toasts backed by a global [`nsh_base::ToastManager`].
//!
//! [`Toaster`] is the presentation layer: one per page, placed at a corner,
//! showing the newest toasts up to `visible_toasts`. Its interval advances
//! the manager's lifecycle, pausing timeouts while the stack is expanded.
//! [`show_toast`] and the flat native module functions write to the same
//! store from Rust or TSX.

use std::{
    cell::{Cell, RefCell},
    collections::VecDeque,
    fmt,
    rc::Rc,
    time::Duration,
};

use nsh_base::{
    ToastAdvance, ToastManager, ToastMotion, ToastOptions, ToastStackState, ToastTransitionStatus,
};
use nsh_core::prelude::*;
use nsh_core::time::{Instant, now};

use super::toast::{ToastPlacement, ToastTone};
use crate::cn::cn;
use crate::ui::foundation::motion::{LATTICE_TICK, Rung};
use crate::ui::foundation::pixel_icon::{PixelIconSize, PixelIconTone, pixel_icon_inline};

/// A toast's id.
pub type ToastId = u64;

/// How long a toast shows unless it says otherwise.
pub const DEFAULT_TOAST_DURATION: Duration = Duration::from_millis(4000);

/// A toast's lifetime clock: how long it lasts and how much is left.
#[derive(Clone, Copy, Debug, PartialEq)]
struct ReceiptClock {
    total: Duration,
    remaining: Duration,
}

type ShownToast = (
    ToastId,
    ToastRecord,
    ToastTransitionStatus,
    Option<ReceiptClock>,
);

const TICK: Duration = LATTICE_TICK;
const RECEIPT_CELLS: usize = 16;
/// Toasts arrive at once, are cut away at once, and count their lifetime
/// down in cells on the lattice clock; the stack keeps only its geometry
/// tokens.
fn receipt_motion() -> ToastMotion {
    ToastMotion {
        duration: Duration::ZERO,
        exit_duration: Duration::ZERO,
        ..ToastMotion::sonner()
    }
}
const MAX_DURATION_MS: f64 = 86_400_000.0;

const TOASTER: &str = "fixed z-50 flex w-80 flex-col gap-2";
const TOAST: &str = "flex w-full flex-row items-start gap-2 border border-border bg-popover p-3 \
    font-mono text-popover-foreground";
const CONTENT: &str = "flex min-w-0 flex-1 flex-col gap-1";
const TITLE: &str = "font-mono text-xs font-bold";
const DESCRIPTION: &str = "text-xs leading-relaxed text-muted-foreground";
const ACTIONS: &str = "ml-auto flex shrink-0 flex-row items-center gap-2";
const ACTION: &str = "cursor-pointer border border-foreground bg-foreground px-2 py-1 \
    font-mono text-[11px] font-bold text-background \
    hover:border-primary hover:bg-primary hover:text-primary-foreground";
const CLOSE: &str = "shrink-0 cursor-pointer font-mono text-xs font-bold \
    text-muted-foreground hover:text-foreground";
const RECEIPT_BAR: &str = "flex w-full flex-row gap-[2px] pt-1";
const RECEIPT_CELL: &str = "h-1 min-w-0 flex-1";

#[derive(Clone)]
struct ToastAction {
    label: SharedString,
    identity: Rc<()>,
    run: ToastActionRun,
}

#[derive(Clone)]
enum ToastActionRun {
    Rust(Rc<dyn Fn()>),
    Js(Callback),
}

enum ToastCommand {
    Show(ToastId, ToastRecord, Option<Duration>),
    Update(ToastId, ToastRecord, Option<Duration>),
    Dismiss(ToastId),
    DismissAll,
}

thread_local! {
    /// TSX module calls run in the JS call, outside the reactive runtime.
    /// They queue commands here; the mounted toaster applies them on its
    /// next tick, under the component runtime.
    static PENDING: RefCell<VecDeque<ToastCommand>> = const { RefCell::new(VecDeque::new()) };
    static PENDING_ID: Cell<ToastId> = const { Cell::new(0) };
}

impl ToastAction {
    fn run(&self) {
        match &self.run {
            ToastActionRun::Rust(action) => action(),
            ToastActionRun::Js(action) => action.post(()),
        }
    }
}

impl fmt::Debug for ToastAction {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("ToastAction")
            .field("label", &self.label)
            .finish_non_exhaustive()
    }
}

impl PartialEq for ToastAction {
    fn eq(&self, other: &Self) -> bool {
        self.label == other.label && Rc::ptr_eq(&self.identity, &other.identity)
    }
}

#[derive(Clone, Debug, PartialEq)]
struct ToastRecord {
    title: SharedString,
    description: Option<SharedString>,
    tone: ToastTone,
    action: Option<ToastAction>,
}

impl ToastRecord {
    fn new(title: impl Into<SharedString>) -> Self {
        Self {
            title: title.into(),
            description: None,
            tone: ToastTone::Default,
            action: None,
        }
    }
}

/// The manager and the next id behind the global store. Kept separate from
/// the reactive wrapper so its lifecycle is testable without an engine.
#[derive(Clone)]
struct ToastStore {
    manager: ToastManager<ToastId, ToastRecord>,
    next_id: ToastId,
    receipts: Vec<(ToastId, ReceiptClock)>,
    advanced_at: Option<Instant>,
}

impl Default for ToastStore {
    fn default() -> Self {
        Self {
            manager: ToastManager::new(receipt_motion()),
            next_id: 0,
            receipts: Vec::new(),
            advanced_at: None,
        }
    }
}

impl ToastStore {
    #[cfg(test)]
    fn len(&self) -> usize {
        self.manager.len()
    }

    #[cfg(test)]
    fn is_empty(&self) -> bool {
        self.manager.is_empty()
    }

    fn show(&mut self, record: ToastRecord, timeout: Option<Duration>, at: Instant) -> ToastId {
        self.next_id += 1;
        let id = self.next_id;
        self.push(id, record, timeout, at);
        id
    }

    fn push(
        &mut self,
        id: ToastId,
        record: ToastRecord,
        timeout: Option<Duration>,
        at: Instant,
    ) -> Option<ToastRecord> {
        self.receipts.retain(|(receipt_id, _)| *receipt_id != id);
        if let Some(total) = timeout.filter(|total| !total.is_zero()) {
            self.receipts.push((
                id,
                ReceiptClock {
                    total,
                    remaining: total,
                },
            ));
        }
        self.manager
            .push(id, record, ToastOptions::timeout(timeout), at)
    }

    fn replace(
        &mut self,
        id: ToastId,
        record: ToastRecord,
        timeout: Option<Duration>,
        at: Instant,
    ) -> bool {
        if self.manager.get(&id).is_none() {
            return false;
        }
        self.push(id, record, timeout, at);
        true
    }

    fn dismiss(&mut self, id: ToastId, at: Instant) -> bool {
        self.manager.dismiss(&id, at)
    }

    fn dismiss_all(&mut self, at: Instant) -> Vec<ToastId> {
        self.manager.dismiss_all(at)
    }

    fn advance(&mut self, at: Instant, paused: bool) -> ToastAdvance<ToastId, ToastRecord> {
        let delta = self
            .advanced_at
            .map_or(Duration::ZERO, |last| at.saturating_duration_since(last));
        self.advanced_at = Some(at);
        let present: Vec<ToastId> = self
            .manager
            .iter()
            .filter(|(_, _, status)| *status == ToastTransitionStatus::Present)
            .map(|(id, _, _)| *id)
            .collect();
        let mut result = self.manager.advance(at, paused);
        let mut receipt_changed = false;
        if !paused {
            for (id, clock) in &mut self.receipts {
                if present.contains(id) {
                    let remaining = clock.remaining.saturating_sub(delta);
                    if remaining != clock.remaining {
                        clock.remaining = remaining;
                        receipt_changed = true;
                    }
                }
            }
        }
        let alive: Vec<ToastId> = self.manager.iter().map(|(id, _, _)| *id).collect();
        let before = self.receipts.len();
        self.receipts.retain(|(id, _)| alive.contains(id));
        if receipt_changed || self.receipts.len() != before {
            result.changed = true;
        }
        result
    }

    fn visible(&self, limit: usize) -> Vec<ShownToast> {
        self.manager
            .visible(limit)
            .map(|(id, record, status)| {
                let receipt = self
                    .receipts
                    .iter()
                    .find(|(receipt_id, _)| receipt_id == id)
                    .map(|(_, clock)| *clock);
                (*id, record.clone(), status, receipt)
            })
            .collect()
    }
}

/// The page's global toast state and the version the toaster observes.
#[derive(Clone, Default)]
struct GlobalToastStore {
    state: Rc<RefCell<Option<ToastStore>>>,
    version: u64,
}

fn global_store() -> Signal<GlobalToastStore> {
    global::<GlobalToastStore>()
}

fn edit<R>(f: impl FnOnce(&mut ToastStore) -> R) -> R {
    let store = global_store();
    let result = store.with_untracked(|store| {
        f(store
            .state
            .borrow_mut()
            .get_or_insert_with(ToastStore::default))
    });
    store.update(|store| store.version += 1);
    result
}

fn visible(limit: usize) -> Vec<ShownToast> {
    let store = global_store();
    store.with(|store| {
        store
            .state
            .borrow()
            .as_ref()
            .map(|state| state.visible(limit))
            .unwrap_or_default()
    })
}

fn show_record(record: ToastRecord, timeout: Option<Duration>) -> ToastId {
    edit(|store| store.show(record, timeout, now()))
}

fn update_record(id: ToastId, record: ToastRecord, timeout: Option<Duration>) -> bool {
    edit(|store| store.replace(id, record, timeout, now()))
}

fn dismiss_store(id: ToastId) -> bool {
    edit(|store| store.dismiss(id, now()))
}

fn dismiss_all_store() -> usize {
    edit(|store| store.dismiss_all(now()).len())
}

fn next_pending_id() -> ToastId {
    PENDING_ID.with(|next| {
        let id = next.get() + 1;
        next.set(id);
        id
    })
}

fn enqueue(command: ToastCommand) {
    PENDING.with(|pending| pending.borrow_mut().push_back(command));
}

/// Applies the commands TSX queued; whether any ran.
fn drain_pending() -> bool {
    let commands = PENDING.with(|pending| pending.borrow_mut().drain(..).collect::<Vec<_>>());
    if commands.is_empty() {
        return false;
    }
    edit(|store| {
        let at = now();
        for command in commands {
            match command {
                ToastCommand::Show(id, record, timeout) => {
                    store.next_id = store.next_id.max(id);
                    store.push(id, record, timeout, at);
                }
                ToastCommand::Update(id, record, timeout) => {
                    store.replace(id, record, timeout, at);
                }
                ToastCommand::Dismiss(id) => {
                    store.dismiss(id, at);
                }
                ToastCommand::DismissAll => {
                    store.dismiss_all(at);
                }
            }
        }
    });
    true
}

enum RequestMode {
    Show,
    Update(ToastId),
}

/// A toast to show or update, finished with [`ToastRequest::show`].
#[must_use = "a toast shows with .show()"]
pub struct ToastRequest {
    mode: RequestMode,
    record: ToastRecord,
    timeout: Option<Duration>,
}

impl ToastRequest {
    fn show_request(title: impl Into<SharedString>) -> Self {
        Self {
            mode: RequestMode::Show,
            record: ToastRecord::new(title),
            timeout: Some(DEFAULT_TOAST_DURATION),
        }
    }

    fn update_request(id: ToastId, title: impl Into<SharedString>) -> Self {
        Self {
            mode: RequestMode::Update(id),
            record: ToastRecord::new(title),
            timeout: Some(DEFAULT_TOAST_DURATION),
        }
    }

    /// The detail line under the title.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.record.description = Some(description.into());
        self
    }

    /// The semantic tone and its ASCII mark.
    pub fn tone(mut self, tone: ToastTone) -> Self {
        self.record.tone = tone;
        self
    }

    /// How long it shows (default four seconds).
    pub fn duration(mut self, duration: Duration) -> Self {
        self.timeout = Some(duration);
        self
    }

    /// Keeps it until it is dismissed or replaced.
    pub fn persistent(mut self) -> Self {
        self.timeout = None;
        self
    }

    /// An action button: pressing it runs `on_press`, then dismisses it.
    pub fn action(mut self, label: impl Into<SharedString>, on_press: impl Fn() + 'static) -> Self {
        self.record.action = Some(ToastAction {
            label: label.into(),
            identity: Rc::new(()),
            run: ToastActionRun::Rust(Rc::new(on_press)),
        });
        self
    }

    /// Shows or updates it; its id, or why an update found no toast.
    pub fn show(self) -> Result<ToastId, String> {
        match self.mode {
            RequestMode::Show => Ok(show_record(self.record, self.timeout)),
            RequestMode::Update(id) => {
                if update_record(id, self.record, self.timeout) {
                    Ok(id)
                } else {
                    Err(format!("toast {id} is not shown"))
                }
            }
        }
    }
}

/// A toast titled `title`, shown in the page's [`Toaster`].
pub fn show_toast(title: impl Into<SharedString>) -> ToastRequest {
    ToastRequest::show_request(title)
}

/// Replaces the content of toast `id`: fields left out are cleared and its
/// enter and timeout restart.
pub fn update_toast(id: ToastId, title: impl Into<SharedString>) -> ToastRequest {
    ToastRequest::update_request(id, title)
}

/// Starts closing the toast `id`; whether it was mounted.
pub fn dismiss_toast(id: ToastId) -> bool {
    dismiss_store(id)
}

/// Starts closing every toast; how many were mounted.
pub fn dismiss_all_toasts() -> usize {
    dismiss_all_store()
}

fn timeout_from_js(duration: Option<f64>) -> Result<Option<Duration>, String> {
    match duration {
        None => Ok(Some(DEFAULT_TOAST_DURATION)),
        Some(ms) => {
            if !ms.is_finite() || ms < 0.0 {
                return Err("duration is a finite, non-negative number of milliseconds".to_owned());
            }
            if ms > MAX_DURATION_MS {
                return Err("duration is at most 86400000 milliseconds".to_owned());
            }
            if ms == 0.0 {
                Ok(None)
            } else {
                Ok(Some(Duration::from_millis(ms.round() as u64)))
            }
        }
    }
}

fn action_from_js(
    label: Option<String>,
    on_press: Option<Callback>,
) -> Result<Option<ToastAction>, String> {
    match (label, on_press) {
        (None, None) => Ok(None),
        (Some(label), Some(on_press)) if !label.trim().is_empty() => Ok(Some(ToastAction {
            label: SharedString::from(label),
            identity: Rc::new(()),
            run: ToastActionRun::Js(on_press),
        })),
        (Some(_), Some(_)) => Err("actionLabel is empty".to_owned()),
        _ => Err("actionLabel and onAction are given together".to_owned()),
    }
}

fn non_empty_title(title: String) -> Result<String, String> {
    if title.trim().is_empty() {
        Err("title is empty".to_owned())
    } else {
        Ok(title)
    }
}

fn description_from_js(description: Option<String>) -> Option<SharedString> {
    description
        .filter(|description| !description.is_empty())
        .map(SharedString::from)
}

/// The Rust and TSX functions of the imperative toast store.
#[module]
pub(crate) struct ToastApi;

#[module(flat)]
impl ToastApi {
    /// Shows a toast in the page's `Toaster` and returns its id.
    /// `duration` is milliseconds (four seconds when omitted; 0 stays until
    /// dismissed). `actionLabel` and `onAction` are given together; the
    /// action is posted and the toast is dismissed.
    pub fn show_toast(
        title: String,
        description: Option<String>,
        tone: Option<ToastTone>,
        duration: Option<f64>,
        action_label: Option<String>,
        on_action: Option<Callback>,
    ) -> Result<ToastId, String> {
        let id = next_pending_id();
        let mut record = ToastRecord::new(non_empty_title(title)?);
        record.description = description_from_js(description);
        record.tone = tone.unwrap_or_default();
        record.action = action_from_js(action_label, on_action)?;
        let timeout = timeout_from_js(duration)?;
        enqueue(ToastCommand::Show(id, record, timeout));
        Ok(id)
    }

    /// Replaces the toast `id` with `title` and the given content, at the
    /// same id, restarting its enter and timeout. Fields left out are
    /// cleared (the tone returns to `"default"`); the action arguments are
    /// given together.
    pub fn update_toast(
        id: ToastId,
        title: String,
        description: Option<String>,
        tone: Option<ToastTone>,
        duration: Option<f64>,
        action_label: Option<String>,
        on_action: Option<Callback>,
    ) -> Result<ToastId, String> {
        let mut record = ToastRecord::new(non_empty_title(title)?);
        record.description = description_from_js(description);
        record.tone = tone.unwrap_or_default();
        record.action = action_from_js(action_label, on_action)?;
        let timeout = timeout_from_js(duration)?;
        enqueue(ToastCommand::Update(id, record, timeout));
        Ok(id)
    }

    /// Starts closing the toast `id`.
    pub fn dismiss_toast(id: ToastId) {
        enqueue(ToastCommand::Dismiss(id));
    }

    /// Starts closing every toast.
    pub fn dismiss_all_toasts() {
        enqueue(ToastCommand::DismissAll);
    }
}

/// Props for [`Toaster`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ToasterProps {
    /// The corner the stack sits in.
    #[prop(default)]
    pub position: Prop<ToastPlacement>,
    /// How many active toasts show at once.
    #[prop(default = 3)]
    pub visible_toasts: Prop<u32>,
}

/// The page's toaster: put one in the page, then call [`show_toast`] or
/// `showToast` from anywhere.
#[component]
pub fn Toaster(props: ToasterProps) -> impl IntoElement {
    let store = global_store();
    let state = ToastStackState::new();
    let position = props.position;
    let shown = computed(move || {
        let limit = (props.visible_toasts.get() as usize).max(1);
        visible(limit)
    });
    effect(move || {
        let task = set_interval(TICK, move || {
            drain_pending();
            let paused = untracked(|| state.is_expanded());
            let changed = store.with_untracked(|store| {
                store
                    .state
                    .borrow_mut()
                    .as_mut()
                    .is_some_and(|state| state.advance(now(), paused).changed)
            });
            if changed {
                store.update(|store| store.version += 1);
            }
        });
        cleanup(move || task.cancel());
    });
    let newest = move || {
        untracked(|| shown.get())
            .iter()
            .rev()
            .find(|(_, _, status, _)| *status != ToastTransitionStatus::Ending)
            .map(|(id, _, _, _)| *id)
    };
    view()
        .app_class(move || Some(cn([TOASTER, position.get().classes()])))
        .child(
            nsh_base::toast_stack()
                .motion(receipt_motion())
                .placement(move || position.get().anchor())
                .state(state)
                .app_class(Some(SharedString::from("w-full")))
                .on_cancel(move || {
                    if let Some(id) = newest() {
                        dismiss_store(id);
                    }
                })
                .child(each(
                    move || shown.get(),
                    |(id, _, _, _)| *id,
                    move |item, _| toast_item(item),
                )),
        )
}

fn toast_item(item: ReadSignal<ShownToast>) -> impl IntoElement {
    let id = item.get_untracked().0;
    let shown = move || item.get().1;
    nsh_base::toast()
        .transition_status(move || item.get().2)
        .accessibility_label(move || {
            let shown = shown();
            Some(match shown.description {
                Some(description) => {
                    SharedString::from(format!("{}. {}", shown.title, description))
                }
                None => shown.title,
            })
        })
        .on_dismiss_request(move || {
            dismiss_store(id);
        })
        .app_class(move || Some(cn([TOAST, shown().tone.classes()])))
        .child(dynamic(move || {
            let (icon_name, icon_tone) = shown().tone.icon();
            pixel_icon_inline(icon_name, PixelIconSize::Sm, icon_tone)
        }))
        .child(
            view()
                .app_class(Some(SharedString::from(CONTENT)))
                .child(text(move || shown().title).app_class(Some(SharedString::from(TITLE))))
                .child(dynamic(move || {
                    shown().description.map(|description| {
                        text(description)
                            .app_class(Some(SharedString::from(DESCRIPTION)))
                            .into_element()
                    })
                }))
                .child(dynamic(move || {
                    let clock = item.get().3?;
                    let total = clock.total.as_millis().max(1);
                    let cells = (clock.remaining.as_millis() * RECEIPT_CELLS as u128)
                        .div_ceil(total)
                        .min(RECEIPT_CELLS as u128) as usize;
                    let mut bar = view()
                        .accessibility_elements_hidden(true)
                        .app_class(Some(SharedString::from(RECEIPT_BAR)));
                    for index in 0..RECEIPT_CELLS {
                        let fill = if index < cells {
                            Rung::Lit.cell()
                        } else {
                            Rung::Rest.cell()
                        };
                        bar = bar.child(view().app_class(Some(cn([RECEIPT_CELL, fill]))));
                    }
                    Some(bar.into_element())
                })),
        )
        .child(
            view()
                .app_class(Some(SharedString::from(ACTIONS)))
                .child(dynamic(move || {
                    shown().action.map(|action| {
                        let label = action_label(&action);
                        view()
                            .role(AccessibilityRole::Button)
                            .label(label.clone())
                            .app_class(Some(SharedString::from(ACTION)))
                            .on_press(move || {
                                action.run();
                                dismiss_store(id);
                            })
                            .child(text(label))
                            .into_element()
                    })
                }))
                .child(
                    view()
                        .role(AccessibilityRole::Button)
                        .label("Dismiss notification")
                        .app_class(Some(SharedString::from(CLOSE)))
                        .on_press(move || {
                            dismiss_store(id);
                        })
                        .child(pixel_icon_inline(
                            "close",
                            PixelIconSize::Xs,
                            PixelIconTone::Muted,
                        )),
                ),
        )
}

fn action_label(action: &ToastAction) -> SharedString {
    action.label.clone()
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<Toaster>().module::<ToastApi>();
}

#[cfg(test)]
fn all_classes() -> String {
    let mut classes = [
        TOASTER,
        TOAST,
        CONTENT,
        TITLE,
        DESCRIPTION,
        ACTIONS,
        ACTION,
        CLOSE,
        RECEIPT_BAR,
        RECEIPT_CELL,
        "w-full",
    ]
    .join(" ");
    classes.push(' ');
    classes.push_str(Rung::Lit.cell());
    classes.push(' ');
    classes.push_str(Rung::Rest.cell());
    for tone in [
        ToastTone::Default,
        ToastTone::Success,
        ToastTone::Info,
        ToastTone::Warning,
        ToastTone::Danger,
    ] {
        classes.push(' ');
        classes.push_str(tone.classes());
    }
    for position in [
        ToastPlacement::TopLeft,
        ToastPlacement::TopCenter,
        ToastPlacement::TopRight,
        ToastPlacement::BottomLeft,
        ToastPlacement::BottomCenter,
        ToastPlacement::BottomRight,
    ] {
        classes.push(' ');
        classes.push_str(position.classes());
    }
    classes
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record(title: &'static str) -> ToastRecord {
        ToastRecord::new(title)
    }

    #[test]
    fn global_store_pushes_replaces_limits_and_dismisses_all() {
        let start = Instant::now();
        let mut store = ToastStore::default();
        let first = store.show(record("first"), None, start);
        let second = store.show(record("second"), None, start);
        let third = store.show(record("third"), None, start);
        assert_eq!(store.len(), 3);
        assert_eq!(
            store
                .visible(2)
                .iter()
                .map(|(id, ..)| *id)
                .collect::<Vec<_>>(),
            vec![second, third]
        );
        let old = store.push(first, record("replaced"), None, start);
        assert_eq!(old.unwrap().title, "first");
        assert_eq!(
            store
                .visible(3)
                .iter()
                .map(|(id, ..)| *id)
                .collect::<Vec<_>>(),
            vec![second, third, first]
        );
        assert_eq!(store.dismiss_all(start), vec![second, third, first]);
        assert_eq!(store.len(), 3);
    }

    #[test]
    fn global_store_dismisses_through_exit_and_updates_only_mounted_toasts() {
        let motion = ToastMotion::sonner();
        let start = Instant::now();
        let mut store = ToastStore::default();
        let id = store.show(record("one"), None, start);
        let mut changed = store.dismiss(id, start);
        assert!(changed);
        changed = store.dismiss(id, start);
        assert!(!changed);
        let removed = store.advance(start + motion.exit_duration, false);
        assert_eq!(removed.removed.len(), 1);
        assert!(store.is_empty());
        assert!(!store.replace(id, record("late"), None, start));
    }

    #[test]
    fn global_store_timeout_pauses_and_removal_is_immediate() {
        let timeout = Duration::from_secs(1);
        let start = Instant::now();
        let mut store = ToastStore::default();
        store.show(record("timed"), Some(timeout), start);

        let presented = store.advance(start, false);
        assert_eq!(presented.presented.len(), 1);
        let paused_at = start + Duration::from_secs(2);
        let paused = store.advance(paused_at, true);
        assert!(!paused.changed);

        let ending = store.advance(paused_at + timeout, false);
        assert_eq!(ending.ending.len(), 1);
        assert_eq!(ending.removed.len(), 1);
        assert!(store.is_empty());
    }

    #[test]
    fn toast_receipt_counts_its_lifetime_down_in_cells() {
        let timeout = Duration::from_secs(1);
        let start = Instant::now();
        let mut store = ToastStore::default();
        store.show(record("timed"), Some(timeout), start);
        store.advance(start, false);
        store.advance(start + Duration::from_millis(250), false);
        let shown = store.visible(3);
        let receipt = shown[0].3.expect("timed toast has a receipt");
        assert_eq!(receipt.total, timeout);
        assert_eq!(receipt.remaining, Duration::from_millis(750));
        let running = store.advance(start + Duration::from_millis(500), false);
        assert!(running.changed);
        assert_eq!(
            store.visible(3)[0].3.unwrap().remaining,
            Duration::from_millis(500)
        );
    }

    #[test]
    fn registry_exports_toaster_and_flat_toast_functions() {
        let mut registry = Registry::ui_set("nsh-ascii");
        register(&mut registry);
        assert!(registry.specs().iter().any(|spec| spec.export == "Toaster"));
        let module = registry
            .module_specs()
            .into_iter()
            .find(|module| module.name == "ToastApi")
            .expect("the toast module is registered");
        assert!(module.flat);
        let names: Vec<_> = module
            .functions
            .iter()
            .map(|function| function.name)
            .collect();
        assert_eq!(
            names,
            [
                "showToast",
                "updateToast",
                "dismissToast",
                "dismissAllToasts"
            ]
        );
        let params: Vec<_> = module.functions[0]
            .params
            .iter()
            .map(|(name, _, _)| *name)
            .collect();
        assert_eq!(
            params,
            [
                "title",
                "description",
                "tone",
                "duration",
                "actionLabel",
                "onAction"
            ]
        );
        if nsh_core::element::DECLARATIONS {
            let declarations = nsh_core::element::declarations(&registry, &[]);
            for function in [
                "showToast",
                "updateToast",
                "dismissToast",
                "dismissAllToasts",
            ] {
                assert!(
                    declarations.contains(&format!("export declare function {function}")),
                    "{function} missing from declarations:\n{declarations}"
                );
            }
            assert!(declarations.contains("ToastTone"));
            assert!(declarations.contains("export declare const Toaster"));
            assert!(declarations.contains(
                "showToast(title: string, description?: string | null, tone?: ToastTone | null"
            ));
            assert!(declarations.contains("onAction?: (() => void) | null): number;"));
            assert!(declarations.contains("updateToast(id: number, title: string"));
        }
    }

    #[test]
    fn duration_and_action_arguments_are_validated() {
        assert_eq!(timeout_from_js(None).unwrap(), Some(DEFAULT_TOAST_DURATION));
        assert_eq!(timeout_from_js(Some(0.0)).unwrap(), None);
        assert!(timeout_from_js(Some(-1.0)).is_err());
        assert!(timeout_from_js(Some(f64::NAN)).is_err());
        assert!(action_from_js(Some("Undo".into()), None).is_err());
        assert!(action_from_js(None, None).unwrap().is_none());
    }

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(&all_classes());
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
