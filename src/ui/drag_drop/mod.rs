//! Native in-app drag and drop surfaces on `nsh/core`'s drag primitives.

pub mod sortable_list;
pub mod surface;

use nsh_core::JsonValue;
use nsh_core::prelude::*;

pub use sortable_list::{
    SortableItem, SortableList, SortableListElement, SortableListEvent, SortableListProps,
};
pub use surface::{DragDrop, DragDropElement, DragDropEvent, DragDropProps};

/// The `kind` a [`SortableList`] payload carries.
pub(crate) const SORTABLE_KIND: &str = "sortable";

/// A drag payload a [`DragDrop`] view can filter by its `kind` field.
pub(crate) fn drag_payload(kind: &str, id: &str) -> JsonValue {
    serde_json::json!({ "kind": kind, "id": id })
}

/// Whether a drag carries an object whose `kind` matches `accept`.
pub(crate) fn accepts(value: &DragValue, accept: Option<&str>) -> bool {
    match accept {
        None => true,
        Some(kind) => {
            value
                .json()
                .and_then(|json| json.get("kind"))
                .and_then(JsonValue::as_str)
                == Some(kind)
        }
    }
}

/// The `id` a payload carries, when it has a string one.
pub(crate) fn payload_id(value: &DragValue) -> Option<SharedString> {
    value
        .json()?
        .get("id")?
        .as_str()
        .map(|id| SharedString::from(id.to_owned()))
}

/// A drag-and-drop view with a JSON drag value.
pub fn drag_drop(value: JsonValue) -> DragDropElement {
    surface::drag_drop().value(value)
}

/// A reorderable list of items.
pub fn sortable_list(items: Vec<SortableItem>) -> SortableListElement {
    sortable_list::sortable_list().items(items)
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    surface::register(registry);
    sortable_list::register(registry);
}
