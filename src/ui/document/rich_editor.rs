//! A square terminal rich text editor on `nsh/base`.

#[cfg(test)]
use nsh_core::element::Registry;
use nsh_core::element::{Component, Element, IntoElement, Scope, SharedString};

use crate::ui::base_component::base_component;

pub use nsh_base::rich_editor::view::{
    DispatchTransaction, EditorSession, EventListener, MarkView, NodeView, NodeViewCx,
    NodeViewEvent, NodeViews, PartStyles, RichEditor, RichEditorApi, RichEditorChange,
    RichEditorClasses, RichEditorElement, RichEditorEvent, RichEditorFile, RichEditorPastedFiles,
    RichEditorProps, RichEditorScrollOptions, RichEditorSelection, RichEditorStyles,
    RichEditorTableMenu, RichEditorUnreadFile, SESSION_TS_TYPE, SessionEvent, SessionEventKind,
    SessionJs, Subscriber, SubscriptionId, ViewGeometry, ViewRequest, set_session_js,
};

const ROOT: &str = "relative w-full min-h-48 overflow-hidden rounded-none border-2 \
    border-foreground bg-background font-mono text-foreground";

/// A rich text editor with a square terminal-paper surface.
pub fn rich_editor() -> RichEditorElement {
    nsh_base::rich_editor::view::rich_editor().app_class(Some(SharedString::from(ROOT)))
}

pub(crate) mod native {
    use super::*;

    base_component!(
        RichEditor,
        nsh_base::rich_editor::view::RichEditor,
        RichEditorProps,
        RichEditorEvent,
        ROOT,
        "A square terminal rich text editor with the document, input, table, \
         plugin and accessibility behavior of nsh/base.",
    );
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<native::RichEditor>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let unknown = crate::cn::unknown_classes(ROOT);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
