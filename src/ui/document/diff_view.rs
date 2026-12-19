//! A square terminal diff view on `nsh/base`, with a bounded viewport and an
//! explicit parse-failure state for unified patches.

use nsh_core::LiveRegion;
#[cfg(test)]
use nsh_core::element::Registry;
use nsh_core::element::StyleRefinement;
use nsh_core::prelude::*;

pub use nsh_base::{
    DiffAnnotation, DiffChange, DiffDecoration, DiffExpand, DiffFile, DiffFileStatus, DiffHunk,
    DiffHunkBounds, DiffIndicators, DiffInline, DiffLayout, DiffLine, DiffLineRange, DiffSeparator,
    DiffSide, DiffStats, DiffViewApi, DiffViewClasses, DiffViewPart, DiffViewStyles,
};

use super::diff_patch::validate_patch;
use crate::cn::cn;

const ROOT: &str = "relative flex w-full min-w-0 flex-col overflow-hidden \
    rounded-none border border-border bg-card font-mono text-foreground";
const ROOT_INVALID: &str = "border-destructive";
const VIEW: &str = "min-h-0 w-full flex-auto";
const ERROR: &str = "flex w-full min-h-0 flex-col gap-2 p-3";
const ERROR_TITLE: &str = "font-mono text-xs font-bold text-destructive";
const ERROR_BODY: &str = "font-mono text-xs leading-relaxed text-foreground";

/// The props of [`DiffView`]. All `nsh/base` diff props keep their names,
/// defaults and meanings; `maxHeight` bounds the viewport and `onParseError`
/// reports a malformed `patch`.
#[derive(Clone, Copy, PartialEq, Props)]
pub struct DiffViewProps {
    /// The old text.
    pub old_value: Prop<Option<SharedString>>,
    /// The new text.
    pub new_value: Prop<Option<SharedString>>,
    /// A unified diff (`git diff`, `diff -u`), shown without the files:
    /// its hunks' lines, numbered as in the files, each hunk under its
    /// header, each file of several under a file header
    /// (`renderFileHeader`). Used when `oldValue` and `newValue` are not
    /// set.
    pub patch: Prop<Option<SharedString>>,
    /// The language, as the editor's `language` (a name, an extension or a
    /// file name); default plain text (with a `patch`, its file's).
    pub language: Prop<Option<SharedString>>,
    /// Whitespace changes do not count (default false): lines that differ
    /// only in whitespace are unchanged. A line break is not whitespace
    /// here: a missing final line break still differs.
    #[prop(default)]
    pub ignore_whitespace: Prop<bool>,
    /// Side by side (default) or one over the other.
    #[prop(default)]
    pub layout: Prop<DiffLayout>,
    /// What is highlighted within changed lines.
    #[prop(default)]
    pub inline: Prop<DiffInline>,
    /// How changed lines are marked beside their numbers.
    #[prop(default)]
    pub indicators: Prop<DiffIndicators>,
    /// Unchanged lines shown around each change (default 3).
    #[prop(default = 3)]
    pub context_lines: Prop<u32>,
    /// Every unchanged line shows: nothing is collapsed.
    #[prop(default)]
    pub expand_all: Prop<bool>,
    /// The line numbers (default true).
    #[prop(default = true)]
    pub line_numbers: Prop<bool>,
    /// Changed lines are tinted (default true).
    #[prop(default = true)]
    pub background: Prop<bool>,
    /// The font family (default the theme's `font-mono`, else the
    /// system's monospaced font).
    pub font_family: Prop<Option<SharedString>>,
    /// The font size, in points (default 13).
    #[prop(default = Points(13.0))]
    pub font_size: Prop<Points>,
    /// The height of a row, in points (default 20; in a terminal a row is
    /// one Cell, whatever this is).
    #[prop(default = Points(20.0))]
    pub line_height: Prop<Points>,
    /// The separators of collapsed lines, drawn by the app (by default a
    /// row of `⋯` and the count, which expands them all when pressed).
    pub render_separator: Prop<Option<Renderer<DiffSeparator>>>,
    /// Actions on a change (Revert, Keep), drawn by the app at the top
    /// right of each change in view; they call the ref's `revertHunk` /
    /// `acceptHunk` with the hunk's `index`.
    pub render_hunk_actions: Prop<Option<Renderer<DiffHunk>>>,
    /// Classes of the view's parts, after their own styles.
    #[prop(default)]
    pub classes: Prop<DiffViewClasses>,
    /// Inline styles of the view's parts, over their classes.
    #[prop(default)]
    pub styles: Prop<DiffViewStyles>,
    /// Long lines wrap at the side's width, rather than scrolling
    /// sideways; a split row is as tall as its taller side.
    #[prop(default)]
    pub soft_wrap: Prop<bool>,
    /// Extra space around the diff content in its scroll view (e.g. `top` to
    /// scroll under a translucent header, `bottom` for controls floating over
    /// the diff, `left`/`right` for horizontal margins).
    #[prop(default)]
    pub content_inset: Prop<EdgeInsets>,
    /// A tap on code selects that line just like a tap in the gutter and
    /// emits `onLineNumberPress`. Text selection still owns long presses.
    #[prop(default)]
    pub select_line_on_press: Prop<bool>,
    /// The app's content under lines (review comments), each drawn by
    /// `renderAnnotation`.
    #[prop(default)]
    pub annotations: Prop<Vec<DiffAnnotation>>,
    /// The content of an annotation, across its line's side under the
    /// line, as tall as it lays out.
    pub render_annotation: Prop<Option<Renderer<DiffAnnotation>>>,
    /// The app's control to add an annotation (a `+`), at the right of the
    /// gutter of the line the pointer is over and of the last selected
    /// line: for the selected lines when the line is one of them, else for
    /// that line.
    pub render_add_annotation: Prop<Option<Renderer<DiffLineRange>>>,
    /// The header above each file of a `patch`, drawn by the app across
    /// the view, one row tall (by default the path, `+` and `−` counts,
    /// and a press collapses or expands the file; the app's header calls
    /// the ref's `toggleFile`). Headers show when the patch has several
    /// files or this is set.
    pub render_file_header: Prop<Option<Renderer<DiffFile>>>,
    /// Ranges of either side's text the app styles: the colors of its own
    /// highlighter (a TextMate theme's, a language server's semantic
    /// tokens), a symbol it marks. New texts keep them on the same lines
    /// and columns, until the app sets new ones.
    #[prop(default)]
    pub decorations: Prop<Vec<DiffDecoration>>,
    /// The built-in syntax highlighting (default true). Off, the texts are
    /// not parsed, and the app's decorations color them alone.
    #[prop(default = true)]
    pub highlighting: Prop<bool>,
    /// The tallest the viewport grows, in points, before its rows scroll.
    /// Content shorter than this keeps its natural height; unset preserves
    /// the prior 192-point floor.
    pub max_height: Prop<Option<Points>>,
}

impl DiffViewProps {
    fn to_base(self) -> nsh_base::DiffViewProps {
        nsh_base::DiffViewProps {
            old_value: self.old_value,
            new_value: self.new_value,
            patch: self.patch,
            language: self.language,
            ignore_whitespace: self.ignore_whitespace,
            layout: self.layout,
            inline: self.inline,
            indicators: self.indicators,
            context_lines: self.context_lines,
            expand_all: self.expand_all,
            line_numbers: self.line_numbers,
            background: self.background,
            font_family: self.font_family,
            font_size: self.font_size,
            line_height: self.line_height,
            render_separator: self.render_separator,
            render_hunk_actions: self.render_hunk_actions,
            classes: self.classes,
            styles: self.styles,
            soft_wrap: self.soft_wrap,
            content_inset: self.content_inset,
            select_line_on_press: self.select_line_on_press,
            annotations: self.annotations,
            render_annotation: self.render_annotation,
            render_add_annotation: self.render_add_annotation,
            render_file_header: self.render_file_header,
            decorations: self.decorations,
            highlighting: self.highlighting,
        }
    }
}

/// The events of [`DiffView`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum DiffViewEvent {
    /// A change was reverted or kept (`revertHunk`, `acceptHunk`): the
    /// texts now. Set them as `oldValue` and `newValue`.
    #[args(change)]
    Change(DiffChange),
    /// A line number was pressed (a comment's place).
    #[args(line)]
    LineNumberPress(DiffLine),
    /// The texts were diffed: the lines added and deleted and the changes,
    /// when they differ from those reported last (first when the view is
    /// made).
    #[args(stats)]
    StatsChange(DiffStats),
    /// The lines selected on the line numbers changed (a press, a drag, a
    /// Shift-press, other texts): the lines, `null` for none.
    #[args(range)]
    LineSelectionChange(Option<DiffLineRange>),
    /// A file of the patch was collapsed or expanded (its header pressed,
    /// or the ref's `collapseFile`, `expandFile`, `toggleFile`): the file
    /// now.
    #[args(file)]
    FileToggle(DiffFile),
    /// The rows scrolled, or the viewport or the rows changed size (a
    /// resize; other texts, layout or wrapping; a file or separator
    /// expanded or collapsed; an annotation laid out): the rows' offset,
    /// their size and the viewport's, as a `Scroll`'s `onScroll` gives
    /// them, when one differs from those reported last (first once the
    /// view is laid out). The rows scroll vertically, as wide as the
    /// viewport: `offset.x` is 0.
    #[args(offset, content_size, size)]
    Scroll(Point<Points>, Size<Points>, Size<Points>),
    /// Where the changes are in the rows (`hunkBounds()`'s list) changed:
    /// other texts, layout or wrapping, a file or separator expanded or
    /// collapsed, an annotation laid out or a resize moved or resized one,
    /// even when the rows kept their height (first once the view is laid
    /// out). An overview ruler redraws its marks from it.
    #[args(hunk_bounds)]
    HunkBoundsChange(Vec<DiffHunkBounds>),
    /// A unified `patch` failed structural validation. The view shows a
    /// plain-language fallback; this reports the same message to the app.
    #[args(message)]
    ParseError(SharedString),
}

impl From<nsh_base::DiffViewEvent> for DiffViewEvent {
    fn from(event: nsh_base::DiffViewEvent) -> Self {
        match event {
            nsh_base::DiffViewEvent::Change(change) => Self::Change(change),
            nsh_base::DiffViewEvent::LineNumberPress(line) => Self::LineNumberPress(line),
            nsh_base::DiffViewEvent::StatsChange(stats) => Self::StatsChange(stats),
            nsh_base::DiffViewEvent::LineSelectionChange(range) => Self::LineSelectionChange(range),
            nsh_base::DiffViewEvent::FileToggle(file) => Self::FileToggle(file),
            nsh_base::DiffViewEvent::Scroll(offset, content_size, size) => {
                Self::Scroll(offset, content_size, size)
            }
            nsh_base::DiffViewEvent::HunkBoundsChange(bounds) => Self::HunkBoundsChange(bounds),
        }
    }
}

fn parse_error(props: DiffViewProps) -> Option<SharedString> {
    if props.old_value.get().is_none() && props.new_value.get().is_none() {
        let patch = props.patch.get()?;
        if let Err(message) = validate_patch(&patch) {
            return Some(SharedString::from(message));
        }
    }
    None
}

fn apply_height(style: StyleRefinement, max: Option<Points>) -> StyleRefinement {
    match max {
        Some(max) => style.max_h(px(max.0.max(0.0))).min_h(px(0.0)),
        None => style.min_h(px(192.0)),
    }
}

/// A square terminal diff with the comparison, navigation and accessibility
/// behavior of `nsh/base`, plus a bounded viewport, parse-failure fallback
/// and `onParseError` reporting for unified patches.
#[component]
pub fn DiffView(props: DiffViewProps, cx: Scope<DiffViewEvent>) -> impl IntoElement {
    let error = computed(move || parse_error(props));
    let last_error = std::cell::RefCell::new(None::<SharedString>);
    effect(move || {
        let now = error.get();
        let mut last = last_error.borrow_mut();
        if *last != now {
            *last = now.clone();
            if let Some(message) = now {
                untracked(|| cx.emit(DiffViewEvent::ParseError(message)));
            }
        }
    });
    let max_height = props.max_height;
    view()
        .app_class(move || {
            Some(cn([
                ROOT,
                if error.get().is_some() {
                    ROOT_INVALID
                } else {
                    ""
                },
            ]))
        })
        .style_with(move |style| apply_height(style, max_height.get()))
        .child(
            when(
                move || error.get().is_some(),
                move || {
                    let error = error;
                    view()
                        .role(AccessibilityRole::Alert)
                        .accessibility_live_region(|| LiveRegion::Assertive)
                        .app_class(Some(SharedString::from(ERROR)))
                        .child(
                            text("[ERR] DIFF UNAVAILABLE")
                                .app_class(Some(SharedString::from(ERROR_TITLE))),
                        )
                        .child(
                            text(move || match error.get() {
                                Some(message) => SharedString::from(format!(
                                    "Could not parse this unified diff: {message}"
                                )),
                                None => SharedString::default(),
                            })
                            .app_class(Some(SharedString::from(ERROR_BODY))),
                        )
                },
            )
            .otherwise(move || {
                <nsh_base::DiffView as Component>::element(props.to_base())
                    .app_class(Some(SharedString::from(VIEW)))
                    .on_event(move |event: &nsh_base::DiffViewEvent| {
                        cx.emit(DiffViewEvent::from(event.clone()));
                    })
            }),
        )
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry.register::<DiffView>();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_is_known_to_nsh() {
        let all = format!(
            "{} {} {} {} {} {} {}",
            ROOT,
            ROOT_INVALID,
            VIEW,
            ERROR,
            ERROR_TITLE,
            ERROR_BODY,
            cn([ROOT, ROOT_INVALID])
        );
        let unknown = crate::cn::unknown_classes(&all);
        assert!(unknown.is_empty(), "classes NSH does not know: {unknown:?}");
    }
}
