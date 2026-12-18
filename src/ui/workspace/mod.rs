//! Dockable workspaces and native terminals on `nsh/base`.

pub mod dock_area;
pub mod terminal;

pub use dock_area::*;
pub use terminal::*;

#[cfg(test)]
use nsh_core::element::Registry;

#[cfg(test)]
#[allow(
    dead_code,
    reason = "the whole set for a lone module's tests; the crate root registers each component itself"
)]
pub(crate) fn register(registry: &mut Registry) {
    dock_area::register(registry);
    terminal::register(registry);
}

#[cfg(test)]
mod tests {
    use super::*;
    use nsh_core::element::{ComponentSpec, PropKind, Registry};

    type Surface = (Vec<(String, bool, PropKind)>, Vec<(String, String, String)>);

    fn surface(registry: &Registry, export: &str) -> Surface {
        let spec: ComponentSpec = registry
            .specs()
            .into_iter()
            .find(|spec| spec.export == export)
            .unwrap_or_else(|| panic!("missing {export}"))
            .as_ref()
            .clone();
        let props = spec
            .props
            .into_iter()
            .map(|prop| (prop.name.to_owned(), prop.optional, prop.kind))
            .collect();
        let events = spec
            .events
            .into_iter()
            .map(|event| (event.name.to_owned(), event.arg.to_owned(), event.data))
            .collect();
        (props, events)
    }

    #[test]
    fn the_native_set_exports_the_workspace_family() {
        let mut registry = Registry::ui_set("nsh-glyph");
        register(&mut registry);
        let mut names: Vec<_> = registry
            .specs()
            .into_iter()
            .map(|spec| spec.export.clone())
            .collect();
        names.sort();
        assert_eq!(names, ["DockArea", "Terminal"]);
    }

    #[test]
    fn wrappers_keep_the_upstream_prop_and_event_surface() {
        let mut ours = Registry::ui_set("nsh-glyph");
        register(&mut ours);

        let mut upstream = Registry::ui_set("nsh/base");
        upstream
            .register::<nsh_base::DockArea>()
            .register::<nsh_base::Terminal>();

        let expected = [("DockArea", 37, 6), ("Terminal", 11, 4)];
        for (export, props, events) in expected {
            let spec = ours
                .specs()
                .into_iter()
                .find(|spec| spec.export == export)
                .expect("the wrapper");
            assert_eq!((spec.props.len(), spec.events.len()), (props, events));
            assert_eq!(
                surface(&ours, export),
                surface(&upstream, export),
                "{export} differs from nsh/base"
            );
        }
    }

    #[test]
    fn the_crate_root_reexports_the_workspace_types() {
        let _: Option<crate::DockAreaProps> = None;
        let _: Option<crate::DockAreaEvent> = None;
        let _: Option<crate::TerminalProps> = None;
        let _: Option<crate::TerminalEvent> = None;
        let _: Option<crate::DockAreaLayout> = None;
        let _: Option<crate::TerminalEmulatorFactory> = None;
    }
}
