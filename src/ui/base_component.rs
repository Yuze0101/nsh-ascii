//! A thin native wrapper for an `nsh/base` component.

macro_rules! base_component {
    ($name:ident, $base:ty, $props:ty, $event:ty, $class:expr, $doc:expr $(,)?) => {
        #[derive(Debug, Default, Clone, Copy)]
        pub(crate) struct $name;

        impl Component for $name {
            type Props = $props;
            type Event = $event;

            const DOC: &'static str = $doc;

            fn view(props: Self::Props, cx: Scope<Self::Event>) -> impl IntoElement {
                let root = <$base as Component>::element(props)
                    .on_event(move |event: &$event| cx.emit(event.clone()));
                if $class.is_empty() {
                    root
                } else {
                    root.app_class(Some(SharedString::from($class)))
                }
            }
        }
    };
}

pub(crate) use base_component;
