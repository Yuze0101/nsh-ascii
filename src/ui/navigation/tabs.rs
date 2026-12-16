//! Hard-edged tabs with ASCII-selected states.

use std::rc::Rc;

use nsh_core::geometry::Axis;
use nsh_core::prelude::*;

use crate::cn::cn;

/// The direction a tab list runs.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum TabsOrientation {
    /// A row above the content.
    #[default]
    Horizontal,
    /// A column beside the content.
    Vertical,
}

/// The selected-tab treatment.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum TabsListVariant {
    /// Reverse video in a boxed track.
    #[default]
    Boxed,
    /// An underline without a track.
    Line,
}

#[derive(Clone)]
struct TabsContext {
    value: Memo<SharedString>,
    select: Rc<dyn Fn(SharedString)>,
    orientation: TabsOrientation,
}

#[derive(Clone, Copy)]
struct ListContext(TabsListVariant);

fn root_classes(orientation: TabsOrientation) -> &'static str {
    match orientation {
        TabsOrientation::Horizontal => "flex flex-col gap-3",
        TabsOrientation::Vertical => "flex flex-row gap-4",
    }
}

fn list_classes(variant: TabsListVariant, orientation: TabsOrientation) -> SharedString {
    cn([
        "inline-flex w-fit items-center gap-1 font-mono",
        match orientation {
            TabsOrientation::Horizontal => "h-10 flex-row",
            TabsOrientation::Vertical => "flex-col",
        },
        match variant {
            TabsListVariant::Boxed => "border border-border bg-secondary p-1",
            TabsListVariant::Line => match orientation {
                TabsOrientation::Horizontal => "gap-2 border-b border-border bg-transparent p-0",
                TabsOrientation::Vertical => "gap-1 border-l border-border bg-transparent p-0",
            },
        },
    ])
}

fn trigger_classes(variant: TabsListVariant, orientation: TabsOrientation) -> SharedString {
    cn([
        "relative inline-flex h-8 flex-auto cursor-pointer items-center justify-center gap-2 \
         overflow-hidden whitespace-nowrap rounded-none px-3 font-mono text-xs font-bold uppercase \
         tracking-widest text-muted-foreground transition hover:text-foreground \
         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring \
         disabled:pointer-events-none disabled:opacity-50",
        match orientation {
            TabsOrientation::Horizontal => "",
            TabsOrientation::Vertical => "w-full justify-start",
        },
        match variant {
            TabsListVariant::Boxed => {
                "border border-transparent px-3 \
                 selected:border-border selected:bg-accent selected:text-accent-foreground"
            }
            TabsListVariant::Line => match orientation {
                TabsOrientation::Horizontal => {
                    "border-b-2 border-transparent px-2 \
                     selected:border-primary selected:text-foreground"
                }
                TabsOrientation::Vertical => {
                    "border-l-2 border-transparent py-1.5 pl-3 pr-4 \
                     selected:border-primary selected:text-foreground"
                }
            },
        },
    ])
}

/// Props for [`Tabs`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TabsProps {
    /// Controlled selected value.
    pub value: Prop<Option<SharedString>>,
    /// Initial value when uncontrolled.
    #[prop(default)]
    pub default_value: Prop<SharedString>,
    /// Layout and keyboard direction.
    #[prop(default)]
    pub orientation: Prop<TabsOrientation>,
    /// The list and content panels.
    pub children: Prop<Children>,
}

/// Events emitted by [`Tabs`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum TabsEvent {
    /// A tab was selected.
    #[args(value)]
    ValueChange(SharedString),
}

/// A controlled or uncontrolled tab set.
#[component]
pub fn Tabs(props: TabsProps, cx: Scope<TabsEvent>) -> impl IntoElement {
    let own = signal(props.default_value.get_untracked());
    let value = computed(move || props.value.get().unwrap_or_else(|| own.get()));
    let orientation = props.orientation.get_untracked();
    provide_context(TabsContext {
        value,
        select: Rc::new(move |next: SharedString| {
            own.set(next.clone());
            cx.emit(TabsEvent::ValueChange(next));
        }),
        orientation,
    });
    view()
        .app_class(Some(SharedString::from(root_classes(orientation))))
        .child(props.children)
}

/// Props for [`TabsList`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TabsListProps {
    /// Boxed or underlined selected state.
    #[prop(default)]
    pub variant: Prop<TabsListVariant>,
    /// Spoken list label.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Tab triggers.
    pub children: Prop<Children>,
}

/// A row or column of tab triggers.
#[component]
pub fn TabsList(props: TabsListProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let orientation = use_context::<TabsContext>()
        .map_or(TabsOrientation::Horizontal, |context| context.orientation);
    let variant = props.variant.get_untracked();
    provide_context(ListContext(variant));
    nsh_base::tabs()
        .orientation(Some(match orientation {
            TabsOrientation::Horizontal => Axis::Horizontal,
            TabsOrientation::Vertical => Axis::Vertical,
        }))
        .accessibility_label(props.accessibility_label)
        .app_class(move || Some(list_classes(props.variant.get(), orientation)))
        .child(props.children)
}

/// Props for [`TabsTrigger`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TabsTriggerProps {
    /// Value matched by a [`TabsContent`].
    #[prop(default)]
    pub value: Prop<SharedString>,
    /// Visible label.
    pub label: Prop<Option<SharedString>>,
    /// Blocks selection.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// Spoken label when there is no visible text.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Content after the label.
    pub children: Prop<Children>,
}

/// One tab.
#[component]
pub fn TabsTrigger(props: TabsTriggerProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let tabs = use_context::<TabsContext>();
    let orientation = tabs
        .as_ref()
        .map_or(TabsOrientation::Horizontal, |context| context.orientation);
    let variant = use_context::<ListContext>().map_or(TabsListVariant::Boxed, |list| list.0);
    let selected = {
        let tabs = tabs.clone();
        computed(move || {
            tabs.as_ref()
                .is_some_and(|context| context.value.get() == props.value.get())
        })
    };
    let label = props.label;
    nsh_base::tab()
        .selected(move || selected.get())
        .disabled(props.disabled)
        .accessibility_label(move || props.accessibility_label.get().or_else(|| label.get()))
        .on_press(move || {
            if let Some(tabs) = &tabs {
                (tabs.select)(props.value.get_untracked());
            }
        })
        .app_class(Some(trigger_classes(variant, orientation)))
        .child(dynamic(move || {
            label.get().map(|label| text(label).into_element())
        }))
        .child(props.children)
}

/// Props for [`TabsContent`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct TabsContentProps {
    /// Value of the tab that shows this content.
    #[prop(default)]
    pub value: Prop<SharedString>,
    /// Panel content.
    pub children: Prop<Children>,
}

/// The content of the selected tab.
#[component]
pub fn TabsContent(props: TabsContentProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let tabs = use_context::<TabsContext>();
    let shown = computed(move || {
        tabs.as_ref()
            .is_some_and(|context| context.value.get() == props.value.get())
    });
    view()
        .app_class(Some(SharedString::from("flex-1 outline-none")))
        .style_when(move || !shown.get(), |style| style.hidden())
        .child(props.children)
}

impl TabsListElement {
    /// `.variant(TabsListVariant::Line)`.
    pub fn line(self) -> Self {
        self.variant(TabsListVariant::Line)
    }
}

impl TabsElement {
    /// `.orientation(TabsOrientation::Vertical)`.
    pub fn vertical(self) -> Self {
        self.orientation(TabsOrientation::Vertical)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let mut classes = vec![SharedString::from("flex-1 outline-none")];
        for orientation in [TabsOrientation::Horizontal, TabsOrientation::Vertical] {
            classes.push(SharedString::from(root_classes(orientation)));
            for variant in [TabsListVariant::Boxed, TabsListVariant::Line] {
                classes.push(list_classes(variant, orientation));
                classes.push(trigger_classes(variant, orientation));
            }
        }
        let unknown: Vec<_> = classes
            .iter()
            .flat_map(|class| crate::cn::unknown_classes(class.as_ref()))
            .collect();
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
