//! Shared open state for modal component families.

use std::rc::Rc;

use nsh_core::prelude::*;

#[derive(Clone)]
pub(crate) struct OpenContext {
    get: Rc<dyn Fn() -> bool>,
    set: Rc<dyn Fn(bool)>,
    pub title: Signal<Option<SharedString>>,
    pub description: Signal<Option<SharedString>>,
}

impl OpenContext {
    pub(crate) fn new(
        open: Prop<Option<bool>>,
        default_open: Prop<bool>,
        changed: impl Fn(bool) + 'static,
    ) -> Self {
        let own = signal(default_open.get_untracked());
        let get = move || open.get().unwrap_or_else(|| own.get());
        let set = move |next: bool| {
            if untracked(get) == next {
                return;
            }
            if open.get_untracked().is_none() {
                own.set(next);
            }
            changed(next);
        };
        Self {
            get: Rc::new(get),
            set: Rc::new(set),
            title: signal(None),
            description: signal(None),
        }
    }

    pub(crate) fn provide(self) -> Self {
        provide_context(self.clone());
        self
    }

    pub(crate) fn of(part: &str) -> Self {
        use_context::<OpenContext>()
            .unwrap_or_else(|| panic!("{part} must be inside its modal root"))
    }

    pub(crate) fn get(&self) -> bool {
        (self.get)()
    }

    pub(crate) fn set(&self, open: bool) {
        (self.set)(open)
    }

    pub(crate) fn register_title(&self, title: impl Fn() -> Option<SharedString> + 'static) {
        let slot = self.title;
        effect(move || slot.set(title()));
        cleanup(move || slot.set(None));
    }

    pub(crate) fn register_description(
        &self,
        description: impl Fn() -> Option<SharedString> + 'static,
    ) {
        let slot = self.description;
        effect(move || slot.set(description()));
        cleanup(move || slot.set(None));
    }
}

pub(crate) fn trigger(slot: Prop<Option<Slot>>, state: OpenContext) -> AnyElement {
    slot.place(move |trigger| {
        let expanded = state.clone();
        let toggle = state.clone();
        trigger
            .accessibility_state(move || AccessibilityState {
                expanded: Some(expanded.get()),
                has_popup: true,
                ..AccessibilityState::default()
            })
            .on_press(move || toggle.set(!untracked(|| toggle.get())))
    })
}

pub(crate) fn close(slot: Prop<Option<Slot>>, part: &str) -> AnyElement {
    let state = OpenContext::of(part);
    slot.place(move |button| {
        let state = state.clone();
        button.on_press(move || state.set(false))
    })
}
