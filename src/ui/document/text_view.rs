//! A square terminal text view on `nsh/base`.

#[cfg(test)]
use nsh_core::element::Registry;
use nsh_core::element::{Component, Element, IntoElement, Scope, SharedString};

use crate::ui::base_component::base_component;

pub use nsh_base::text_view::{
    Alert as TextViewAlert, Block, CodeBlock, CodeHighlighter, ColumnAlign, CustomNode, Document,
    Footnote, Image, ImageLength, Inline, ListItem, MarkdownExtension, MarkdownOptions,
    MarkdownPlugin, MarkdownPlugins, MarkdownStream, PartStyle, Table as TextViewTable,
    TableCell as TextViewTableCell, TextSelectionFormat, TextSelectionOptions, TextView,
    TextViewApi, TextViewClasses, TextViewCodeAction, TextViewCodeActionEvent,
    TextViewContextMenuSelectEvent, TextViewElement, TextViewEvent, TextViewImageContext,
    TextViewImageLink, TextViewLinkPressEvent, TextViewLinks, TextViewMath, TextViewMenuItem,
    TextViewPart, TextViewParts, TextViewProps, TextViewSelectionEvent, TextViewStyles,
    TextViewTaskPressEvent,
};

const ROOT: &str = "w-full rounded-none border-2 border-foreground bg-background p-3 \
    font-mono text-sm text-foreground";

/// A Markdown or HTML text view with a square terminal-paper surface.
pub fn text_view() -> TextViewElement {
    nsh_base::text_view().app_class(Some(SharedString::from(ROOT)))
}

pub(crate) mod native {
    use super::*;

    base_component!(
        TextView,
        nsh_base::TextView,
        TextViewProps,
        TextViewEvent,
        ROOT,
        "A square terminal Markdown and HTML text view with the parsing, \
         selection, links and accessibility behavior of nsh/base.",
    );
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<native::TextView>();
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
