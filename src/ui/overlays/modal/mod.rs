//! Modal surfaces.

pub mod alert_dialog;
pub mod dialog;
pub mod drawer;
pub(crate) mod open;
pub(crate) use open::OpenContext;
pub mod sheet;

#[cfg(test)]
use nsh_core::prelude::*;

pub use alert_dialog::{
    AlertDialog, AlertDialogAction, AlertDialogActionElement, AlertDialogActionEvent,
    AlertDialogActionProps, AlertDialogCancel, AlertDialogCancelElement, AlertDialogContent,
    AlertDialogContentElement, AlertDialogContentProps, AlertDialogDescription,
    AlertDialogDescriptionElement, AlertDialogElement, AlertDialogEvent, AlertDialogFooter,
    AlertDialogFooterElement, AlertDialogHeader, AlertDialogHeaderElement, AlertDialogMedia,
    AlertDialogMediaElement, AlertDialogMediaProps, AlertDialogPartProps, AlertDialogProps,
    AlertDialogSize, AlertDialogTextProps, AlertDialogTitle, AlertDialogTitleElement,
    AlertDialogTrigger, AlertDialogTriggerElement, AlertDialogTriggerProps,
};
pub use dialog::{
    Dialog, DialogBody, DialogBodyElement, DialogBodyProps, DialogBodySize, DialogClose,
    DialogCloseElement, DialogCloseProps, DialogContent, DialogContentElement, DialogContentProps,
    DialogDescription, DialogDescriptionElement, DialogElement, DialogEvent, DialogFooter,
    DialogFooterElement, DialogHeader, DialogHeaderElement, DialogPartProps, DialogProps,
    DialogTextProps, DialogTitle, DialogTitleElement, DialogTrigger, DialogTriggerElement,
    DialogTriggerProps,
};
pub use drawer::{
    Drawer, DrawerClose, DrawerCloseElement, DrawerCloseProps, DrawerContent, DrawerContentElement,
    DrawerContentProps, DrawerDescription, DrawerDescriptionElement, DrawerDirection,
    DrawerElement, DrawerEvent, DrawerFooter, DrawerFooterElement, DrawerHeader,
    DrawerHeaderElement, DrawerPartProps, DrawerProps, DrawerTextProps, DrawerTitle,
    DrawerTitleElement, DrawerTrigger, DrawerTriggerElement, DrawerTriggerProps,
};
pub use sheet::{
    Sheet, SheetClose, SheetCloseElement, SheetCloseProps, SheetContent, SheetContentElement,
    SheetContentProps, SheetDescription, SheetDescriptionElement, SheetElement, SheetEvent,
    SheetFooter, SheetFooterElement, SheetHeader, SheetHeaderElement, SheetPartProps, SheetProps,
    SheetSide, SheetTextProps, SheetTitle, SheetTitleElement, SheetTrigger, SheetTriggerElement,
    SheetTriggerProps,
};

/// A dialog root.
pub fn dialog() -> DialogElement {
    dialog::dialog()
}

/// Dialog content.
pub fn dialog_content() -> DialogContentElement {
    dialog::dialog_content()
}

/// The trigger that opens a [`Dialog`].
pub fn dialog_trigger() -> DialogTriggerElement {
    dialog::dialog_trigger()
}

/// The title and description row of a [`DialogContent`].
pub fn dialog_header() -> DialogHeaderElement {
    dialog::dialog_header()
}

/// The bounded, scrollable middle of a [`DialogContent`].
pub fn dialog_body() -> DialogBodyElement {
    dialog::dialog_body()
}

/// The action row of a [`DialogContent`].
pub fn dialog_footer() -> DialogFooterElement {
    dialog::dialog_footer()
}

/// The title that names a [`Dialog`].
pub fn dialog_title() -> DialogTitleElement {
    dialog::dialog_title()
}

/// Supporting text below a [`DialogTitle`].
pub fn dialog_description() -> DialogDescriptionElement {
    dialog::dialog_description()
}

/// An app-provided control that closes a [`Dialog`].
pub fn dialog_close() -> DialogCloseElement {
    dialog::dialog_close()
}

/// An alert-dialog root.
pub fn alert_dialog() -> AlertDialogElement {
    alert_dialog::alert_dialog()
}

/// Alert-dialog content.
pub fn alert_dialog_content() -> AlertDialogContentElement {
    alert_dialog::alert_dialog_content()
}

/// A sheet root.
pub fn sheet() -> SheetElement {
    sheet::sheet()
}

/// Sheet content.
pub fn sheet_content() -> SheetContentElement {
    sheet::sheet_content()
}

/// A drawer root.
pub fn drawer() -> DrawerElement {
    drawer::drawer()
}

/// Drawer content.
pub fn drawer_content() -> DrawerContentElement {
    drawer::drawer_content()
}

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    registry
        .register::<Dialog>()
        .register::<DialogTrigger>()
        .register::<DialogContent>()
        .register::<DialogHeader>()
        .register::<DialogFooter>()
        .register::<DialogTitle>()
        .register::<DialogDescription>()
        .register::<DialogBody>()
        .register::<DialogClose>()
        .register::<AlertDialog>()
        .register::<AlertDialogTrigger>()
        .register::<AlertDialogContent>()
        .register::<AlertDialogHeader>()
        .register::<AlertDialogFooter>()
        .register::<AlertDialogTitle>()
        .register::<AlertDialogMedia>()
        .register::<AlertDialogDescription>()
        .register::<AlertDialogAction>()
        .register::<AlertDialogCancel>()
        .register::<Sheet>()
        .register::<SheetTrigger>()
        .register::<SheetContent>()
        .register::<SheetHeader>()
        .register::<SheetFooter>()
        .register::<SheetTitle>()
        .register::<SheetDescription>()
        .register::<SheetClose>()
        .register::<Drawer>()
        .register::<DrawerTrigger>()
        .register::<DrawerContent>()
        .register::<DrawerHeader>()
        .register::<DrawerFooter>()
        .register::<DrawerTitle>()
        .register::<DrawerDescription>()
        .register::<DrawerClose>();
}
