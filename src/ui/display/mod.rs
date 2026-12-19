//! Display and data components.

pub mod aspect_ratio;
pub mod avatar;
pub mod card;
pub mod empty;
pub mod item;
pub mod label;
pub mod pagination;
pub mod refresh_indicator;
pub mod skeleton;
pub mod spinner;
pub mod stat;
pub mod table;

pub use aspect_ratio::{AspectRatio, AspectRatioElement, AspectRatioProps};
pub use avatar::{
    Avatar, AvatarBadge, AvatarBadgeElement, AvatarBadgeProps, AvatarElement, AvatarGroup,
    AvatarGroupCount, AvatarGroupCountElement, AvatarGroupCountProps, AvatarGroupElement,
    AvatarGroupProps, AvatarProps, AvatarSize,
};
pub use card::{
    Card, CardAction, CardActionElement, CardContent, CardContentElement, CardDescription,
    CardDescriptionElement, CardElement, CardFooter, CardFooterElement, CardHeader,
    CardHeaderElement, CardHeaderProps, CardPartProps, CardProps, CardTextProps, CardTitle,
    CardTitleElement,
};
pub use empty::{
    Empty, EmptyContent, EmptyContentElement, EmptyDescription, EmptyDescriptionElement,
    EmptyDescriptionProps, EmptyElement, EmptyHeader, EmptyHeaderElement, EmptyMedia,
    EmptyMediaElement, EmptyMediaProps, EmptyMediaVariant, EmptyPartProps, EmptyTitle,
    EmptyTitleElement, EmptyTitleProps,
};
pub use item::{
    Item, ItemActions, ItemActionsElement, ItemContent, ItemContentElement, ItemDensity,
    ItemDescription, ItemDescriptionElement, ItemElement, ItemEvent, ItemFooter, ItemFooterElement,
    ItemGroup, ItemGroupElement, ItemHeader, ItemHeaderElement, ItemMedia, ItemMediaElement,
    ItemPartProps, ItemProps, ItemSeparator, ItemSeparatorElement, ItemTextProps, ItemTitle,
    ItemTitleElement, ItemVariant,
};
pub use label::{Label, LabelElement, LabelProps};
pub use pagination::{
    Pagination, PaginationContent, PaginationContentElement, PaginationElement, PaginationEllipsis,
    PaginationEllipsisElement, PaginationEvent, PaginationItem, PaginationItemElement,
    PaginationLink, PaginationLinkElement, PaginationLinkEvent, PaginationLinkProps,
    PaginationNext, PaginationNextElement, PaginationPartProps, PaginationPrevious,
    PaginationPreviousElement, PaginationProps,
};
pub use refresh_indicator::{RefreshIndicator, RefreshIndicatorElement, RefreshIndicatorProps};
pub use skeleton::{Skeleton, SkeletonElement, SkeletonProps};
pub use spinner::{Spinner, SpinnerElement, SpinnerProps, SpinnerSize, SpinnerVariant};
pub use stat::{
    Stat, StatDisplay, StatElement, StatGroup, StatGroupElement, StatGroupProps, StatProps,
    StatTone,
};
pub use table::{
    Table, TableBody, TableBodyElement, TableCaption, TableCaptionElement, TableCell,
    TableCellElement, TableCellProps, TableElement, TableFooter, TableFooterElement, TableHead,
    TableHeadElement, TableHeader, TableHeaderElement, TablePartProps, TableProps, TableRow,
    TableRowElement, TableRowProps,
};

use nsh_core::prelude::*;

/// A fixed-ratio content box.
pub fn aspect_ratio(ratio: f32) -> AspectRatioElement {
    aspect_ratio::aspect_ratio().ratio(ratio)
}

/// A card with no title.
pub fn card() -> CardElement {
    card::card()
}

/// A structured item group.
pub fn item_group() -> ItemGroupElement {
    item::item_group()
}

/// One structured item row.
pub fn item() -> ItemElement {
    item::item()
}

/// The leading media slot of an [`Item`].
pub fn item_media() -> ItemMediaElement {
    item::item_media()
}

/// The text content block of an [`Item`].
pub fn item_content() -> ItemContentElement {
    item::item_content()
}

/// The primary text of an [`Item`].
pub fn item_title() -> ItemTitleElement {
    item::item_title()
}

/// The secondary text of an [`Item`].
pub fn item_description() -> ItemDescriptionElement {
    item::item_description()
}

/// The trailing actions of an [`Item`].
pub fn item_actions() -> ItemActionsElement {
    item::item_actions()
}

/// The small heading above an [`Item`].
pub fn item_header() -> ItemHeaderElement {
    item::item_header()
}

/// The supporting row under an [`Item`].
pub fn item_footer() -> ItemFooterElement {
    item::item_footer()
}

/// A divider between [`Item`] rows.
pub fn item_separator() -> ItemSeparatorElement {
    item::item_separator()
}

/// A standalone label.
pub fn label(text: impl Into<SharedString>) -> LabelElement {
    label::label().label(Some(text.into()))
}

/// A pagination row.
pub fn pagination(page: u32, total_pages: u32) -> PaginationElement {
    pagination::pagination().page(page).total_pages(total_pages)
}

/// An empty view: `empty().child(empty_header()..).child(empty_content()..)`.
pub fn empty() -> EmptyElement {
    empty::empty()
}

/// The media, title and description block of an [`Empty`].
pub fn empty_header() -> EmptyHeaderElement {
    empty::empty_header()
}

/// The picture above an [`Empty`] title.
pub fn empty_media() -> EmptyMediaElement {
    empty::empty_media()
}

/// The title of an [`Empty`].
pub fn empty_title(title: impl Into<SharedString>) -> EmptyTitleElement {
    empty::empty_title().title(Some(title.into()))
}

/// Supporting copy under an [`Empty`] title.
pub fn empty_description(description: impl Into<SharedString>) -> EmptyDescriptionElement {
    empty::empty_description().description(Some(description.into()))
}

/// The actions under an [`Empty`].
pub fn empty_content() -> EmptyContentElement {
    empty::empty_content()
}

/// A square initials avatar.
pub fn avatar(fallback: impl Into<SharedString>) -> AvatarElement {
    avatar::avatar().fallback(Some(fallback.into()))
}

/// A status dot for an [`Avatar`].
pub fn avatar_badge() -> AvatarBadgeElement {
    avatar::avatar_badge()
}

/// Overlapping avatars in a row.
pub fn avatar_group() -> AvatarGroupElement {
    avatar::avatar_group()
}

/// The trailing count of an [`AvatarGroup`].
pub fn avatar_group_count(count: impl Into<SharedString>) -> AvatarGroupCountElement {
    avatar::avatar_group_count().count(Some(count.into()))
}

/// A loading placeholder block.
pub fn skeleton() -> SkeletonElement {
    skeleton::skeleton()
}

/// A pull-to-refresh chip over a scroll view.
pub fn refresh_indicator() -> RefreshIndicatorElement {
    refresh_indicator::refresh_indicator()
}

/// A bracketed ASCII activity indicator.
pub fn spinner() -> SpinnerElement {
    spinner::spinner()
}

/// A table.
pub fn table() -> TableElement {
    table::table()
}

/// The column-header row group of a table.
pub fn table_header() -> TableHeaderElement {
    table::table_header()
}

/// The data-row group of a table.
pub fn table_body() -> TableBodyElement {
    table::table_body()
}

/// A footer row group of a table.
pub fn table_footer() -> TableFooterElement {
    table::table_footer()
}

/// One table row.
pub fn table_row() -> TableRowElement {
    table::table_row()
}

/// One column header.
pub fn table_head(text: impl Into<SharedString>) -> TableHeadElement {
    table::table_head().text(Some(text.into()))
}

/// One table cell.
pub fn table_cell(text: impl Into<SharedString>) -> TableCellElement {
    table::table_cell().text(Some(text.into()))
}

/// A table's title or note.
pub fn table_caption(label: impl Into<SharedString>) -> TableCaptionElement {
    table::table_caption().child(text(label.into()))
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    aspect_ratio::register(registry);
    avatar::register(registry);
    card::register(registry);
    empty::register(registry);
    item::register(registry);
    label::register(registry);
    pagination::register(registry);
    refresh_indicator::register(registry);
    skeleton::register(registry);
    spinner::register(registry);
    stat::register(registry);
    table::register(registry);
}
