import {
  colorScheme,
  Clipboard,
  cleanup,
  effect,
  keymap,
  mount,
  Scroll,
  setColorScheme,
  signal,
  Text,
  UrlScheme,
  View,
} from "nsh";
import { Window } from "nsh/desktop";
import {
  AsciiMeter,
  AsciiFrame,
  Badge,
  Button,
  Command,
  Dialog,
  DialogContent,
  Kbd,
  StatusLine,
  Toaster,
} from "nsh-ascii";
import {
  catalog,
  catalogPages,
  componentGroups,
  families,
  familyMembers,
  previewArt,
  shownPages,
  type CatalogEntry,
  type Family,
} from "./src/catalog";
import { apiByComponent } from "./src/api";
import { ComponentDemo } from "./src/demos";
import { Controls } from "./src/pages/controls";
import { Data } from "./src/pages/data";
import { Forms } from "./src/pages/forms";
import { IconsPage } from "./src/pages/icons";
import { Navigation } from "./src/pages/navigation";
import { Overview } from "./src/pages/overview";
import { Terminal } from "./src/pages/terminal";
import { PIXEL_ICON_CATALOG } from "./src/icon-catalog";
import { playgroundFocus, type PageId } from "./src/state";
import {
  CodeLabel,
  DraftingBand,
  DraftingSheet,
  draftingGridStyle,
  draftingHatchStyle,
  Eyebrow,
  Muted,
} from "./src/ui";
import { usageFor } from "./src/usage";

type Route = "intro" | "components" | "component" | "icons" | "playground";
type DetailTab = "preview" | "usage" | "api";

interface AppAddress {
  route: Route;
  componentId?: string;
  tab?: DetailTab;
  playground?: PageId;
  section?: string;
  filter?: string;
}

function readAddress(url: string | null): AppAddress {
  const hash = url?.split("#")[1] ?? "";
  const parts = hash.replace(/^\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "components") {
    const filter = families.find((family) => family.toLowerCase() === parts[1]?.toLowerCase());
    return { route: "components", filter: filter ?? "All" };
  }
  if (parts[0] === "icons") {
    return { route: "icons" };
  }
  if (parts[0] === "playground" && parts[1]) {
    const page = playgroundPages.find((entry) => entry.id === parts[1]);
    if (page) return { route: "playground", playground: page.id, section: parts[2] };
  }
  if (parts[0] === "c" && parts[1]) {
    const component = componentGroups.find((entry) => entry.id === decodeURIComponent(parts[1]));
    if (component) {
      return {
        route: "component",
        componentId: component.id,
        tab: parts[2] === "usage" ? "usage" : parts[2] === "api" ? "api" : "preview",
      };
    }
  }
  return { route: "intro" };
}

function componentPath(id: string, tab: DetailTab) {
  return `#/c/${id}${tab === "preview" ? "" : `/${tab}`}`;
}

let applyAddress: ((url: string) => void) | null = null;
UrlScheme.on("change", (change) => applyAddress?.(change.url));

const playgroundPages: {
  id: PageId;
  title: string;
  marker: string;
  description: string;
}[] = [
  {
    id: "overview",
    title: "Overview",
    marker: "00",
    description: "The system at a glance: language, status and sample surfaces.",
  },
  {
    id: "controls",
    title: "Controls",
    marker: "01",
    description: "Actions, labels, keys, progress and feedback states.",
  },
  {
    id: "forms",
    title: "Forms",
    marker: "02",
    description: "Native fields and controlled values with a terminal finish.",
  },
  {
    id: "data",
    title: "Data",
    marker: "03",
    description: "Dense tabular layouts, meters and machine-readable status.",
  },
  {
    id: "navigation",
    title: "Navigation",
    marker: "04",
    description: "Tabs, disclosure, paths, steps and dense action groups.",
  },
  {
    id: "terminal",
    title: "Terminal",
    marker: "05",
    description: "A composed workspace built from the library's primitives.",
  },
];

const featuredIds = ["Button", "Card", "Dialog", "Calendar", "Command", "TerminalWindow"];

const componentById = new Map(componentGroups.map((item) => [item.id, item]));
const componentByName = new Map(componentGroups.map((item) => [item.name, item]));
const componentTitleById = new Map(componentGroups.map((item) => [item.id, item.title]));
const pageById = new Map(shownPages.map((item) => [item.id, item]));
const pageIndexById = new Map(shownPages.map((item, index) => [item.id, index]));

function pageBody(id: PageId) {
  switch (id) {
    case "overview":
      return <Overview />;
    case "controls":
      return <Controls />;
    case "forms":
      return <Forms />;
    case "data":
      return <Data />;
    case "navigation":
      return <Navigation />;
    case "terminal":
      return <Terminal />;
  }
}

function isDark() {
  return colorScheme() === "dark";
}

function familyCount(family: Family) {
  return pagesByFamily.get(family)?.length ?? 0;
}

const pagesByFamily = new Map(
  families.map((family) => [family, shownPages.filter((item) => item.family === family)]),
);

function CodeBlock(props: { label: string; children: string }) {
  const copied = signal(false);
  return (
    <View class="w-full overflow-hidden border border-border bg-card">
      <View class="h-8 flex-row items-center justify-between border-b border-border bg-muted px-3">
        <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {props.label}
        </Text>
        <Button
          label={copied() ? "COPIED" : "COPY"}
          size="sm"
          variant="ascii"
          onPress={() => {
            Clipboard.writeText(props.children).then(() => copied.set(true));
          }}
        />
      </View>
      <View class="p-4">
        <Text class="font-mono text-xs leading-relaxed text-foreground">{props.children}</Text>
      </View>
    </View>
  );
}

function Feature(props: { glyph: string; title: string; children: string }) {
  return (
    <View class="min-w-[220px] flex-1 gap-3 border border-border bg-card p-5">
      <View class="h-9 w-9 items-center justify-center border border-border bg-card">
        <Text class="font-mono text-xs font-bold text-foreground">{props.glyph}</Text>
      </View>
      <Text class="font-mono text-sm font-bold">{props.title}</Text>
      <Muted>{props.children}</Muted>
    </View>
  );
}

function ComponentCard(props: { item: CatalogEntry; hidden?: boolean; onOpen: () => void }) {
  return (
    <View
      class={`min-w-[260px] flex-1 basis-[300px] overflow-hidden border border-border bg-card hover:border-primary ${props.hidden ? "hidden" : ""}`}
      role="button"
      accessibilityLabel={`Open ${props.item.title}`}
      onPress={props.onOpen}
    >
      <View
        class="relative h-[156px] overflow-hidden border-b border-border bg-muted/60 p-4"
        style={draftingHatchStyle(10)}
      >
        <Text class="relative font-mono text-xs leading-none text-muted-foreground">
          {previewArt(props.item)}
        </Text>
      </View>
      <View class="gap-2 p-4">
        <View class="flex-row items-center justify-between gap-3">
          <Text class="font-mono text-sm font-bold">{props.item.title}</Text>
          <View class="flex-row items-center gap-1">
            <Badge label={props.item.family} variant={props.item.partial ? "outline" : "accent"} />
            {props.item.partial ? <Badge label="partial" variant="danger" /> : null}
          </View>
        </View>
        <Muted>{props.item.description}</Muted>
      </View>
    </View>
  );
}

function SideItem(props: {
  label: string;
  active: boolean;
  count?: number;
  onChange: () => void;
  partial?: boolean;
}) {
  const node: {
    current: null | {
      measure(): Promise<unknown | null>;
      reveal(options?: { animated?: boolean; vertical?: string }): void;
    };
  } = { current: null };
  effect(() => {
    if (props.active) {
      const active = node.current;
      active?.measure().then((bounds) => {
        if (bounds) active.reveal({ vertical: "nearest", animated: true });
      });
    }
  });
  return (
    <View
      class={`flex-row items-center gap-2 px-3 py-2 ${
        props.active
          ? "border-l-2 border-sidebar-foreground bg-sidebar-accent text-sidebar-accent-foreground"
          : "border-l-2 border-transparent hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      }`}
      role="button"
      accessibilityLabel={`${props.label}${props.partial ? " (partial)" : ""}`}
      accessibilityState={{ selected: props.active }}
      ref={(view) => {
        node.current = view;
      }}
      onPress={props.onChange}
    >
      <Text class="flex-1 font-mono text-xs font-bold">{props.label}</Text>
      {props.partial ? (
        <Text class="font-mono text-[11px] font-bold tracking-widest text-muted-foreground">PART</Text>
      ) : null}
      {props.count !== undefined ? (
        <Text class="font-mono text-[11px] text-muted-foreground">{String(props.count)}</Text>
      ) : null}
    </View>
  );
}

function Sidebar(props: {
  route: () => Route;
  selected: () => string;
  playground: () => PageId;
  onIntro: () => void;
  onComponents: () => void;
  onIcons: () => void;
  onComponent: (item: CatalogEntry) => void;
  onPlayground: (id: PageId) => void;
  mobile?: boolean;
}) {
  const isRoute = (route: Route) => props.route() === route;
  return (
    <View
      class={`${
        props.mobile
          ? "flex h-[460px] w-full min-h-0"
          : "hidden xl:flex w-[248px] flex-none border-r"
      } flex-col border-sidebar-border bg-sidebar text-sidebar-foreground`}
    >
      <Scroll class="flex-1">
        <View class="gap-5 p-4">
          <View class="gap-1">
            <Eyebrow class="px-3">GETTING STARTED</Eyebrow>
            <SideItem label="Introduction" active={isRoute("intro")} onChange={props.onIntro} />
            <SideItem
              label="All components"
              active={isRoute("components")}
              count={catalog.length}
              onChange={props.onComponents}
            />
            <SideItem
              label="Pixel icons"
              active={isRoute("icons")}
              count={PIXEL_ICON_CATALOG.length}
              onChange={props.onIcons}
            />
          </View>

          {families.map((family) => (
            <View class="gap-1">
              <View class="flex-row items-center justify-between px-3 py-1">
                <Eyebrow>{family.toUpperCase()}</Eyebrow>
                <Text class="font-mono text-[11px] text-muted-foreground">{String(familyCount(family))}</Text>
              </View>
              {shownPages
                .filter((item) => item.family === family)
                .map((item) => (
                  <SideItem
                    label={item.title}
                    active={isRoute("component") && props.selected() === item.id}
                    partial={Boolean(item.partial)}
                    onChange={() => props.onComponent(item)}
                  />
                ))}
            </View>
          ))}

          <View class="gap-1">
            <Eyebrow class="px-3">PLAYGROUNDS</Eyebrow>
            {playgroundPages.map((page) => (
              <SideItem
                label={`${page.marker} / ${page.title}`}
                active={isRoute("playground") && props.playground() === page.id}
                onChange={() => props.onPlayground(page.id)}
              />
            ))}
          </View>
        </View>
      </Scroll>
      <View class="gap-2 border-t border-sidebar-border bg-sidebar p-4">
        <View class="flex-row items-center gap-2">
          <View class="h-2 w-2 bg-primary" />
          <Text class="font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">ENGINE READY</Text>
        </View>
        <Text class="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          RUST NSHM / TSX SHOWCASE
        </Text>
      </View>
    </View>
  );
}

function Header(props: {
  route: () => Route;
  onIntro: () => void;
  onComponents: () => void;
  onIcons: () => void;
  onPlaygrounds: () => void;
  onMenu: () => void;
  onSearch: () => void;
  onTheme: () => void;
}) {
  const activeDocs = () => props.route() === "intro" || props.route() === "component";
  return (
    <View class="h-14 flex-none flex-row items-center gap-2 border-b border-border bg-background px-2 sm:gap-3 sm:px-4">
      <View class="xl:hidden">
        <Button label="MENU" size="sm" variant="outline" onPress={props.onMenu} />
      </View>
      <View
        class="flex-row items-center gap-3"
        role="button"
        accessibilityLabel="NSH ASCII home"
        onPress={props.onIntro}
      >
        <View class="h-8 w-8 items-center justify-center border border-border bg-primary">
          <Text class="font-display text-base font-bold text-primary-foreground">N</Text>
        </View>
        <View class="hidden sm:flex flex-row items-end gap-2">
          <Text class="font-display text-lg font-bold tracking-tight">NSH</Text>
          <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-accent-foreground">ASCII</Text>
        </View>
      </View>

      <View class="hidden xl:flex ml-3 flex-row items-center gap-1">
        <View
          class={`px-3 py-2 ${activeDocs() ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          role="button"
          accessibilityLabel="Docs"
          accessibilityState={{ selected: activeDocs() }}
          onPress={props.onIntro}
        >
          <Text class="font-mono text-xs font-bold">Docs</Text>
        </View>
        <View
          class={`px-3 py-2 ${
            props.route() === "components" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          role="button"
          accessibilityLabel="Components"
          accessibilityState={{ selected: props.route() === "components" }}
          onPress={props.onComponents}
        >
          <Text class="font-mono text-xs font-bold">Components</Text>
        </View>
        <View
          class={`px-3 py-2 ${
            props.route() === "icons" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          role="button"
          accessibilityLabel="Icons"
          accessibilityState={{ selected: props.route() === "icons" }}
          onPress={props.onIcons}
        >
          <Text class="font-mono text-xs font-bold">Icons</Text>
        </View>
        <View
          class={`px-3 py-2 ${
            props.route() === "playground" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          role="button"
          accessibilityLabel="Playgrounds"
          accessibilityState={{ selected: props.route() === "playground" }}
          onPress={props.onPlaygrounds}
        >
          <Text class="font-mono text-xs font-bold">Playgrounds</Text>
        </View>
      </View>

      <View class="flex-1" />

      <View
        class="hidden md:flex h-8 w-[230px] flex-row items-center gap-2 border border-border bg-muted px-2 hover:border-primary"
        role="button"
        accessibilityLabel="Search components"
        onPress={props.onSearch}
      >
        <Text class="font-mono text-[11px] font-bold text-muted-foreground">SEARCH</Text>
        <View class="flex-1" />
        <Kbd label="CMD" />
        <Kbd label="K" />
      </View>
      <View
        class="md:hidden h-8 items-center justify-center border border-border bg-muted px-2"
        role="button"
        accessibilityLabel="Search components"
        onPress={props.onSearch}
      >
        <Text class="font-mono text-[11px] font-bold tracking-widest">SEARCH</Text>
      </View>

      <View class="hidden xl:flex">
        <Badge label="v0.1.0" variant="outline" />
      </View>
      <Button label={isDark() ? "LIGHT" : "DARK"} size="sm" variant="outline" onPress={props.onTheme} />
    </View>
  );
}

function SearchDialog(props: {
  open: () => boolean;
  onChange: (open: boolean) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <Dialog open={props.open()} onOpenChange={(event) => props.onChange(event.open)}>
      <DialogContent showCloseButton={false}>
        <Command
          items={[
            {
              id: "page:intro",
              label: "Introduction",
              group: "Getting started",
              keywords: ["docs", "home", "overview"],
            },
            {
              id: "page:components",
              label: "All components",
              group: "Getting started",
              keywords: ["index", "catalog"],
            },
            ...playgroundPages.map((page) => ({
              id: `playground:${page.id}`,
              label: `${page.title} playground`,
              group: "Playgrounds",
              keywords: [page.id, page.description],
            })),
            ...componentGroups.map((item) => ({
              id: `component:${item.id}`,
              label:
                item.parent === item.id
                  ? item.title
                  : `${componentTitleById.get(item.parent ?? "") ?? item.title} / ${item.title}`,
              group: item.family,
              keywords: [item.name, item.title, item.family],
            })),
          ]}
          placeholder="Search components, docs or playgrounds..."
          empty="No destination matches."
          autoFocus
          accessibilityLabel="Search documentation"
          onSelect={(event) => props.onSelect(event.id)}
          onCancel={() => props.onChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function IntroPage(props: {
  onComponents: () => void;
  onComponent: (item: CatalogEntry) => void;
  onPlayground: () => void;
}) {
  const sample = signal(82);
  const featured = featuredIds
    .map((id) => componentByName.get(id))
    .filter((item): item is CatalogEntry => Boolean(item));

  return (
    <DraftingSheet maxWidth="max-w-[1120px]">
      <View class="gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <View class="flex-row flex-wrap items-stretch gap-8">
          <View class="min-w-0 flex-[2] basis-full gap-6 xl:basis-[460px]">
            <View
              class="w-fit flex-row items-center gap-2 border border-border bg-card px-2 py-1"
              role="button"
              accessibilityLabel="Browse all components"
              onPress={props.onComponents}
            >
              <Badge label="NEW" variant="accent" />
              <Text class="font-mono text-[11px] font-bold uppercase tracking-wider">
                {`${catalog.length} components on NSH 0.9`}
              </Text>
              <Text class="font-mono text-xs text-foreground">-&gt;</Text>
            </View>

            <Text
              role="header"
              accessibilityLevel={1}
              class="max-w-[720px] font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl"
            >
              {"PIXELS WITH\nA NATIVE PULSE."}
            </Text>
            <Text class="max-w-[680px] text-base leading-relaxed text-muted-foreground">
              A Rust component library for Native Shell: hard edges, printable ASCII, dot-pixel chrome and native
              behavior. One implementation for Rust, a generated API for TSX, and every component running here.
            </Text>

            <View class="flex-row flex-wrap items-center gap-3">
              <Button label="Browse components" onPress={props.onComponents} />
              <Button label="Open playground" variant="outline" onPress={props.onPlayground} />
            </View>

            <View class="flex-row flex-wrap items-center gap-2">
              <Badge label="macOS" />
              <Badge label="iOS" />
              <Badge label="Android" />
              <Badge label="Windows" />
              <Badge label="Linux" />
              <Badge label="Web" variant="accent" />
              <Badge label="ASCII 7-BIT" variant="outline" />
            </View>
          </View>

          <AsciiFrame title="LIVE SPECIMEN / 001" class="min-w-0 w-full xl:min-w-[360px] xl:max-w-[360px] xl:flex-1">
            <View class="gap-4">
              <View class="flex-row flex-wrap items-center justify-between gap-2">
                <View class="flex-row items-center gap-2">
                  <View class="h-2 w-2 bg-primary" />
                  <Text class="min-w-0 font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    RUST NSHM / TSX SURFACE
                  </Text>
                </View>
                <Badge label="live" variant="accent" />
              </View>

              <StatusLine label="COMPONENTS" value={`${catalog.length} / ${catalog.length}`} tone="success" />
              <StatusLine label="FAMILIES" value={String(families.length)} tone="active" />
              <StatusLine label="ASCII" value="7-BIT" tone="muted" />

              <View class="gap-3 border-t border-border pt-4">
                <CodeLabel>{`BUILD COVERAGE / ${sample()}%`}</CodeLabel>
                <AsciiMeter value={sample()} width={22} accessibilityLabel="Showcase build coverage" />
                <Button
                  label="Advance sample"
                  size="sm"
                  variant="outline"
                  onPress={() => sample.update((value) => (value >= 100 ? 0 : value + 6))}
                />
              </View>

              <View class="flex-row flex-wrap items-center gap-2 border-t border-border pt-4">
                <Kbd label="CMD" />
                <Kbd label="K" />
                <Text class="min-w-0 flex-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {`SEARCH ${catalog.length} COMPONENTS`}
                </Text>
              </View>
            </View>
          </AsciiFrame>
        </View>

        <View class="flex-row flex-wrap gap-4">
          <View class="min-w-[280px] flex-1">
            <CodeBlock label="RUST">{`cargo add nsh-ascii

use nsh_ascii as ui;

ui::button("Execute")`}</CodeBlock>
          </View>
          <View class="min-w-[280px] flex-1">
            <CodeBlock label="TSX">{`nsh add nsh-ascii

import { Button } from "nsh-ascii";

<Button label="Execute" />`}</CodeBlock>
          </View>
        </View>
      </View>

      <DraftingBand label="01 / PRINCIPLES" />

      <View class="flex-row flex-wrap gap-3 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Feature glyph="[R]" title="Rust first">
          The component is the implementation. TSX consumption is generated from the same native module.
        </Feature>
        <Feature glyph="[A]" title="ASCII as structure">
          Brackets, rules, prompts and meters carry hierarchy. Decoration never replaces the label.
        </Feature>
        <Feature glyph="[N]" title="Native behavior">
          Focus, selection, dismissal and keyboard movement delegate to NSH whenever a counterpart exists.
        </Feature>
        <Feature glyph="[L]" title="Live here">
          Every detail page mounts a real demo from the Rust library. Press, type, open and inspect.
        </Feature>
      </View>

      <DraftingBand label="02 / FEATURED SPECIMENS" />

      <View class="gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <View class="flex-row flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
          <View class="gap-1">
            <Text class="font-display text-2xl font-bold tracking-tight">Components</Text>
            <Muted>{`${families.length} families, one visual language, no placeholder-only pages.`}</Muted>
          </View>
          <Button label={`View all ${catalog.length}`} size="sm" variant="outline" onPress={props.onComponents} />
        </View>
        <View class="flex-row flex-wrap gap-4">
          {featured.map((item) => (
            <ComponentCard item={item} onOpen={() => props.onComponent(item)} />
          ))}
        </View>
      </View>

      <DraftingBand label="03 / SINGLE SOURCE" />

      <View class="flex-row flex-wrap gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <View class="min-w-[320px] flex-[2] gap-4">
          <Text class="font-display text-2xl font-bold tracking-tight">Rust first. TSX without a fork.</Text>
          <Muted>
            The Rust crate is the single source of truth. Components register through the native module, and
            `nsh build` emits the TSX declarations from that same surface.
          </Muted>
          <CodeBlock label="src/card.tsx">{`import { Card, Badge, Button } from "nsh-ascii";

<Card title="BUILD STATUS">
  <Badge label="READY" variant="accent" />
  <Button label="Inspect log" variant="outline" />
</Card>`}</CodeBlock>
        </View>
        <View class="min-w-[260px] flex-1 gap-4">
          <Text class="font-mono text-sm font-bold uppercase tracking-widest">SYSTEM RULES</Text>
          <View class="gap-2 border border-border bg-card p-4">
            <Text class="font-mono text-xs">{"> LEGIBLE BEFORE CLEVER"}</Text>
            <Text class="font-mono text-xs">{"> COLOR NEVER CARRIES MEANING ALONE"}</Text>
            <Text class="font-mono text-xs">{"> FOCUS MUST BE OBVIOUS"}</Text>
            <Text class="font-mono text-xs">{"> MOTION MUST EARN ITS FRAMES"}</Text>
          </View>
          <Badge label="PRINTABLE 7-BIT" variant="outline" />
        </View>
      </View>
    </DraftingSheet>
  );
}

function ComponentsPage(props: {
  filter: () => string;
  onFilter: (family: string) => void;
  onComponent: (item: CatalogEntry) => void;
  onIntro: () => void;
}) {
  return (
    <DraftingSheet maxWidth="max-w-[1120px]">
      <View class="gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <View class="flex-row items-center gap-2">
          <Text
            class="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
            role="button"
            accessibilityLabel="Introduction"
            onPress={props.onIntro}
          >
            DOCS
          </Text>
          <Text class="font-mono text-xs text-muted-foreground">/</Text>
          <Text class="font-mono text-xs font-bold uppercase tracking-widest">COMPONENTS</Text>
        </View>
        <Text role="header" accessibilityLevel={1} class="font-display text-4xl font-bold tracking-tight">
          Components
        </Text>
        <Muted class="max-w-[720px]">
          Every planned family is implemented, registered and demonstrated. Filter by family, then open a live
          component page.
        </Muted>

        <View class="flex-row flex-wrap gap-2 border-y border-border py-4">
          {["All", ...families].map((family) => (
            <View
              class={`px-2 py-1.5 ${
                props.filter() === family
                  ? "border border-primary bg-primary text-primary-foreground"
                  : "border border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
              role="button"
              accessibilityLabel={`Filter ${family}`}
              accessibilityState={{ selected: props.filter() === family }}
              onPress={() => props.onFilter(family)}
            >
              <Text class="font-mono text-[11px] font-bold uppercase tracking-wider">
                {family === "All" ? `ALL ${catalog.length}` : `${family} ${familyCount(family as Family)}`}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <DraftingBand label="SPECIMEN INDEX" />

      <View class="flex-row flex-wrap gap-4 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {shownPages.map((item) => (
          <ComponentCard
            item={item}
            hidden={props.filter() !== "All" && props.filter() !== item.family}
            onOpen={() => props.onComponent(item)}
          />
        ))}
      </View>
    </DraftingSheet>
  );
}

function ApiPanel(props: { name: string }) {
  const propsAndEvents = apiByComponent[props.name] ?? [];
  const properties = propsAndEvents.filter((entry) => !entry.event);
  const events = propsAndEvents.filter((entry) => entry.event);
  const list = (entries: typeof propsAndEvents, empty: string) =>
    entries.length ? (
      entries.map((entry) => (
        <View class="gap-1 border-t border-border p-3">
          <View class="flex-row flex-wrap items-center justify-between gap-2">
            <Text class="font-mono text-xs font-bold">{entry.name}</Text>
            <Badge label={entry.event ? "event" : "prop"} variant="outline" />
          </View>
          <Text class="font-mono text-[11px] text-muted-foreground">{entry.type}</Text>
          {entry.doc ? <Muted>{entry.doc}</Muted> : null}
        </View>
      ))
    ) : (
      <Muted class="p-3">{empty}</Muted>
    );

  return (
    <View class="flex-row flex-wrap gap-5">
      <View class="min-w-0 flex-[2] basis-full border border-border bg-card lg:basis-[340px]">
        <View class="flex-row items-center justify-between gap-2 bg-muted p-3">
          <Text class="font-mono text-xs font-bold uppercase tracking-widest">PROPS</Text>
          <Badge label={String(properties.length)} variant="outline" />
        </View>
        {list(properties, "No component-specific props in the generated declarations.")}
      </View>

      <View class="min-w-0 flex-1 basis-full gap-3 lg:basis-[260px]">
        <View class="border border-border bg-card">
          <View class="flex-row items-center justify-between gap-2 bg-muted p-3">
            <Text class="font-mono text-xs font-bold uppercase tracking-widest">EVENTS</Text>
            <Badge label={String(events.length)} variant="outline" />
          </View>
          {list(events, "No component-specific events in the generated declarations.")}
        </View>
        <View class="border border-border bg-card p-4">
          <Text class="font-mono text-xs font-bold">Accessibility</Text>
          <Muted class="mt-2">
            Roles, names, focus and keyboard behavior come from NSH. Decorative ASCII stays out of
            the reading order, and every interactive state also has a text or glyph signal.
          </Muted>
        </View>
      </View>
    </View>
  );
}

function ComponentPage(props: {
  id: () => string;
  tab: () => DetailTab;
  onTab: (tab: DetailTab) => void;
  onComponents: () => void;
  onPlayground: () => void;
  onComponent: (item: CatalogEntry) => void;
}) {
  const item = () =>
    componentById.get(props.id()) ?? componentGroups[0];
  const family = () =>
    componentById.get(item().parent ?? "") ?? componentGroups[0];
  const previous = () => {
    const index = pageIndexById.get(family().id) ?? -1;
    return index > 0 ? shownPages[index - 1] : undefined;
  };
  const next = () => {
    const index = pageIndexById.get(family().id) ?? -1;
    return index >= 0 && index < shownPages.length - 1 ? shownPages[index + 1] : undefined;
  };
  const variants = () => familyMembers(family());
  const activeVariant = () => item().id;
  return (
    <DraftingSheet maxWidth="max-w-[1180px]">
      <View class="gap-5 px-4 py-5 sm:px-6 sm:py-7 lg:gap-6 lg:px-8">
        <View
          class="min-h-8 flex-row flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
          testID="component-breadcrumb"
        >
        <Text
          class="px-1 py-1.5 text-muted-foreground hover:text-foreground"
          testID="component-breadcrumb-link"
          role="button"
          accessibilityLabel="Components"
          onPress={props.onComponents}
        >
          COMPONENTS
        </Text>
        <Text class="text-muted-foreground">/</Text>
        <Text class="text-muted-foreground">{item().family}</Text>
        <Text class="text-muted-foreground">/</Text>
        <Text class="font-bold text-foreground">{item().title}</Text>
      </View>

      {variants().length > 1 ? (
        <View
          role="tablist"
          accessibilityLabel="Component variants"
          class="flex-row flex-wrap gap-1 border-y border-border py-2"
        >
          {variants().map((variant) => {
            const active = variant.id === activeVariant();
            return (
              <View
                role="tab"
                accessibilityLabel={`Variant ${variant.title}`}
                accessibilityState={{ selected: active }}
                class={`min-h-8 justify-center px-3 py-1.5 ${
                  active
                    ? "border border-primary bg-primary text-primary-foreground"
                    : "border border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
                onPress={() => props.onComponent(variant)}
                captureKeys="all"
                onKeyDown={(event) => {
                  if (!active) return;
                  const up = event.key === "ArrowUp" || event.key === "ArrowLeft";
                  const down = event.key === "ArrowDown" || event.key === "ArrowRight";
                  if (!up && !down) return;
                  const current = variants().findIndex((entry) => entry.id === activeVariant());
                  const delta = up ? -1 : 1;
                  const next = variants()[(current + delta + variants().length) % variants().length];
                  if (next) props.onComponent(next);
                }}
              >
                <Text class="font-mono text-[11px] font-bold uppercase tracking-wider">
                  {variant.title}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}

      <View class="flex-row flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-border pb-5">
        <View class="min-w-0 flex-[2] basis-full gap-2 lg:basis-[420px]">
          <View class="flex-row flex-wrap items-center gap-2.5">
            <Text
              role="header"
              accessibilityLevel={1}
              class="font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              {family().title}
            </Text>
            <Badge label={item().family} variant="accent" />
            {item().partial ? <Badge label="PARTIAL" variant="danger" /> : null}
          </View>
          <Muted class="max-w-[760px]">
            {item().id === family().id
              ? item().description
              : `${family().description} / ${item().title}: ${item().description}`}
          </Muted>
          <View
            class="flex-row flex-wrap items-center gap-x-4 gap-y-2 pt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
            testID="component-specs"
          >
            <Text class="font-mono text-[11px] uppercase tracking-wider text-foreground">
              {item().partial ? "PARTIAL" : "COMPLETE"}
            </Text>
            <Text class="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">RUST + TSX</Text>
            <Text class="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {`PLAYGROUND / ${item().demo.toUpperCase()}`}
            </Text>
          </View>
        </View>
        <Button label="Open in playground" variant="outline" size="sm" onPress={props.onPlayground} />
      </View>

      <View class="flex-row flex-wrap items-center gap-1 border-b border-border" role="tablist" accessibilityLabel="Component documentation">
        {(["preview", "usage", "api"] as DetailTab[]).map((tab) => (
          <View
            role="tab"
            class={`min-h-10 justify-center px-4 py-2.5 ${
              props.tab() === tab
                ? "border-b-2 border-primary text-foreground"
                : "border-b-2 border-transparent text-muted-foreground hover:text-foreground"
            }`}
            accessibilityLabel={`${tab === "preview" ? "Preview" : tab === "usage" ? "Usage" : "API"} tab`}
            accessibilityState={{ selected: props.tab() === tab }}
            onPress={() => props.onTab(tab)}
            captureKeys="all"
            onKeyDown={(event) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              const tabs: DetailTab[] = ["preview", "usage", "api"];
              const current = tabs.indexOf(props.tab());
              const next =
                event.key === "Home"
                  ? tabs[0]
                  : event.key === "End"
                    ? tabs[tabs.length - 1]
                    : tabs[(current + (event.key === "ArrowLeft" ? -1 : 1) + tabs.length) % tabs.length];
              props.onTab(next);
            }}
          >
            <Text class="font-mono text-xs font-bold uppercase tracking-widest">
              {tab === "preview" ? "PREVIEW" : tab === "usage" ? "USAGE" : "API"}
            </Text>
          </View>
        ))}
      </View>

      {props.tab() === "preview" ? (
        <AsciiFrame
          title={`${item().title.toUpperCase()} / LIVE DEMO`}
          tone="accent"
          class="w-full"
        >
          <View class="min-h-[280px] w-full gap-4 p-1 sm:min-h-[320px]" testID="component-preview">
            <ComponentDemo name={() => item().name} />
          </View>
        </AsciiFrame>
      ) : props.tab() === "usage" ? (
        <View class="flex-row flex-wrap gap-5">
          <View class="min-w-0 flex-[2] basis-full gap-3 lg:basis-[340px]">
            <CodeBlock label={`${item().name}.tsx`}>{usageFor(item().name)}</CodeBlock>
            <View class="border border-border bg-card p-4">
              <Text class="font-mono text-xs font-bold">Behavior</Text>
              <Muted class="mt-2">
                The demo above is mounted from the Rust native module. Its props, events, focus and dismissal
                follow the same implementation used by Rust and TSX apps.
              </Muted>
            </View>
          </View>
          <View class="min-w-0 flex-1 basis-full gap-3 lg:basis-[260px]">
            <CodeBlock label="INSTALL">{`cargo add nsh-ascii

nsh add nsh-ascii`}</CodeBlock>
            {item().partial ? (
              <View class="border border-destructive bg-card p-4">
                <Text class="font-mono text-xs font-bold text-destructive">Where NSH differs</Text>
                <Muted class="mt-2">{item().partial ?? ""}</Muted>
              </View>
            ) : (
              <View class="border border-border bg-card p-4">
                <Text class="font-mono text-xs font-bold text-foreground">Checklist complete</Text>
                <Muted class="mt-2">
                  Exported, registered, class-tested, documented and demonstrated in the TSX showcase.
                </Muted>
              </View>
            )}
          </View>
        </View>
      ) : (
        <ApiPanel name={item().name} />
      )}

      </View>

      <DraftingBand />

      <View class="flex-row flex-wrap items-stretch justify-between gap-3 px-4 py-5 sm:px-6 lg:px-8">
        {previous() ? (
          <View
            class="min-h-20 min-w-[220px] flex-1 gap-1 border border-border bg-card p-4 hover:border-primary"
            role="button"
            accessibilityLabel={`Previous ${previous()!.title}`}
            onPress={() => {
              const target = previous();
              if (target) props.onComponent(target);
            }}
          >
            <Text class="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {"<- PREVIOUS"}
            </Text>
            <Text class="font-mono text-sm font-bold">{previous()!.title}</Text>
            <Text class="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {previous()!.family}
            </Text>
          </View>
        ) : (
          <View class="flex-1" />
        )}
        {next() ? (
          <View
            class="min-h-20 min-w-[220px] flex-1 items-end gap-1 border border-border bg-card p-4 hover:border-primary"
            role="button"
            accessibilityLabel={`Next ${next()!.title}`}
            onPress={() => {
              const target = next();
              if (target) props.onComponent(target);
            }}
          >
            <Text class="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {"NEXT ->"}
            </Text>
            <Text class="font-mono text-sm font-bold">{next()!.title}</Text>
            <Text class="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {next()!.family}
            </Text>
          </View>
        ) : (
          <View class="flex-1" />
        )}
      </View>
    </DraftingSheet>
  );
}

function PlaygroundPage(props: {
  id: () => PageId;
  onComponents: () => void;
  onPlayground: (id: PageId, section?: string) => void;
  focus: () => string | null;
  onClearFocus: () => void;
}) {
  const page = () => playgroundPages.find((item) => item.id === props.id()) ?? playgroundPages[0];
  return (
    <DraftingSheet maxWidth="max-w-[1120px]">
      <View class="gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <View class="flex-row flex-wrap items-center gap-2">
        <Text
          class="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
          role="button"
          accessibilityLabel="Components"
          onPress={props.onComponents}
        >
          COMPONENTS
        </Text>
        <Text class="font-mono text-xs text-muted-foreground">/</Text>
        <Text class="font-mono text-xs uppercase tracking-widest text-muted-foreground">PLAYGROUND</Text>
        <Text class="font-mono text-xs text-muted-foreground">/</Text>
        <Text class="font-mono text-xs font-bold uppercase tracking-widest">{page().title}</Text>
      </View>
      <View class="gap-2 border-b border-border pb-5">
        <Eyebrow>{`${page().marker} / ${page().title.toUpperCase()}`}</Eyebrow>
        <Text role="header" accessibilityLevel={1} class="font-display text-4xl font-bold tracking-tight">
          {page().title}
        </Text>
        <Muted class="max-w-[720px]">{page().description}</Muted>
      </View>
      <View class="flex-row flex-wrap gap-2">
        {playgroundPages.map((entry) => (
          <View
            class={`px-3 py-2 border ${
              entry.id === page().id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
            role="button"
            accessibilityLabel={`Playground ${entry.title}`}
            accessibilityState={{ selected: entry.id === page().id }}
            onPress={() => props.onPlayground(entry.id)}
          >
            <Text class="font-mono text-[11px] font-bold uppercase tracking-wider">
              {`${entry.marker} / ${entry.title}`}
            </Text>
          </View>
        ))}
      </View>
      {props.focus() ? (
        <View class="flex-row flex-wrap items-center justify-between gap-3 border border-primary bg-card p-3">
          <View class="flex-row items-center gap-2">
            <Badge label="focused" variant="accent" />
            <Text class="font-mono text-[11px] font-bold uppercase tracking-wider">
              {`SECTION ${props.focus()} / RELEVANT DEMO`}
            </Text>
          </View>
          <Button label="Show full playground" size="sm" variant="outline" onPress={props.onClearFocus} />
        </View>
      ) : null}
      </View>

      <DraftingBand label={`${page().marker} / LIVE WORKBENCH`} />

      <View class="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {pageBody(page().id)}
      </View>
    </DraftingSheet>
  );
}

function Footer() {
  return (
    <View class="min-h-8 flex-none flex-row flex-wrap items-center justify-between gap-1 border-t border-border bg-card px-3 py-1 sm:px-4">
      <Text class="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        {`NSH ASCII / ${catalog.length} COMPONENTS / ASCII 7-BIT`}
      </Text>
      <Text class="hidden sm:flex font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        NSH 0.9 / WEB READY
      </Text>
    </View>
  );
}

function App() {
  const initial = readAddress(UrlScheme.url());
  const route = signal<Route>(initial.route);
  const selectedId = signal(initial.componentId ?? "button");
  const playground = signal<PageId>(initial.playground ?? "overview");
  playgroundFocus.set(initial.section ?? null);
  const filter = signal(initial.filter ?? "All");
  const detailTab = signal<DetailTab>(initial.tab ?? "preview");
  const searchOpen = signal(false);
  const navOpen = signal(false);
  const mainScroll: {
    node: null | { scrollTo(options: { x?: number; y?: number; animated?: boolean }): void };
  } = { node: null };
  keymap.bind("mod+k", () => searchOpen.update((open) => !open));

  const resetScroll = () => {
    mainScroll.node?.scrollTo({ y: 0, animated: false });
  };
  const remember = (path: string) => {
    UrlScheme.setUrl(path, { history: "push" });
  };

  const selected = () =>
    componentById.get(selectedId()) ?? componentGroups[0];
  const selectedPage = () =>
    pageById.get(selected().parent ?? "") ??
    pageById.get(selected().id) ??
    shownPages[0];

  const showIntro = () => {
    remember("#/");
    resetScroll();
    route.set("intro");
  };
  const showComponents = () => {
    filter.set("All");
    remember("#/components");
    resetScroll();
    route.set("components");
  };
  const showIcons = () => {
    remember("#/icons");
    resetScroll();
    route.set("icons");
  };
  const showFilter = (family: string) => {
    filter.set(family);
    remember(family === "All" ? "#/components" : `#/components/${family.toLowerCase()}`);
    resetScroll();
    route.set("components");
  };
  const openComponent = (item: CatalogEntry) => {
    remember(componentPath(item.id, "preview"));
    resetScroll();
    selectedId.set(item.id);
    detailTab.set("preview");
    searchOpen.set(false);
    route.set("component");
  };
  const showPlayground = (id: PageId, section?: string) => {
    remember(`#/playground/${id}${section ? `/${section}` : ""}`);
    resetScroll();
    playgroundFocus.set(section ?? null);
    playground.set(id);
    route.set("playground");
  };
  const showTab = (tab: DetailTab) => {
    remember(componentPath(selectedId(), tab));
    resetScroll();
    detailTab.set(tab);
  };

  applyAddress = (url) => {
    const next = readAddress(url);
    route.set(next.route);
    if (next.componentId) selectedId.set(next.componentId);
    if (next.tab) detailTab.set(next.tab);
    if (next.playground) playground.set(next.playground);
    if (next.route === "components") filter.set(next.filter ?? "All");
    playgroundFocus.set(next.section ?? null);
    resetScroll();
  };

  const content = () => {
    switch (route()) {
      case "intro":
        return (
          <IntroPage
            onComponents={showComponents}
            onComponent={openComponent}
            onPlayground={() => showPlayground("overview")}
          />
        );
      case "components":
        return (
          <ComponentsPage
            filter={filter}
            onFilter={showFilter}
            onComponent={openComponent}
            onIntro={showIntro}
          />
        );
      case "component":
        return (
          <ComponentPage
            id={selectedId}
            tab={detailTab}
            onTab={showTab}
            onComponents={showComponents}
            onPlayground={() => {
              const current = selected();
              const parent = pageById.get(current.parent ?? "");
              const page = parent ?? current;
              showPlayground(page.demo, page.sections[0]);
            }}
            onComponent={openComponent}
          />
        );
      case "icons":
        return (
          <DraftingSheet maxWidth="max-w-[1160px]">
            <View class="px-4 py-8 sm:px-8">
              <IconsPage />
            </View>
          </DraftingSheet>
        );
      case "playground":
        return (
          <PlaygroundPage
            id={playground}
            onComponents={showComponents}
            onPlayground={showPlayground}
            focus={playgroundFocus}
            onClearFocus={() => showPlayground(playground(), undefined)}
          />
        );
    }
  };

  return (
    <Window id="main" title="NSH ASCII">
      <View class="flex-1 flex-col bg-background font-mono text-foreground">
        <Header
          route={route}
          onIntro={showIntro}
          onComponents={showComponents}
          onIcons={showIcons}
          onPlaygrounds={() => showPlayground("overview")}
          onMenu={() => navOpen.set(true)}
          onSearch={() => searchOpen.set(true)}
          onTheme={() => setColorScheme(isDark() ? "light" : "dark")}
        />
        <View class="min-h-0 flex-1 flex-row">
          <Sidebar
            route={route}
            selected={() => selectedPage().id}
            playground={playground}
            onIntro={showIntro}
            onComponents={showComponents}
            onIcons={showIcons}
            onComponent={openComponent}
            onPlayground={showPlayground}
          />
          <Scroll
            class="min-w-0 flex-1 bg-background"
            ref={(node) => {
              mainScroll.node = node;
            }}
          >
            <View class="min-h-full px-0 sm:px-4 lg:px-6" style={draftingGridStyle()}>
              {content}
            </View>
          </Scroll>
        </View>
        <Footer />
        <Toaster position="bottomRight" visibleToasts={3} />
        <Dialog open={navOpen()} onOpenChange={(event) => navOpen.set(event.open)}>
          <DialogContent>
            <Sidebar
              mobile
              route={route}
              selected={() => selectedPage().id}
              playground={playground}
              onIntro={() => {
                showIntro();
                navOpen.set(false);
              }}
              onComponents={() => {
                showComponents();
                navOpen.set(false);
              }}
              onIcons={() => {
                showIcons();
                navOpen.set(false);
              }}
              onComponent={(item) => {
                openComponent(item);
                navOpen.set(false);
              }}
              onPlayground={(id) => {
                showPlayground(id);
                navOpen.set(false);
              }}
            />
          </DialogContent>
        </Dialog>
        <SearchDialog
          open={searchOpen}
          onChange={(open) => searchOpen.set(open)}
          onSelect={(id) => {
            searchOpen.set(false);
            if (id === "page:intro") return showIntro();
            if (id === "page:components") return showComponents();
            if (id.startsWith("playground:")) {
              const page = playgroundPages.find((entry) => entry.id === id.slice("playground:".length));
              if (page) showPlayground(page.id);
              return;
            }
            if (id.startsWith("component:")) {
              const item = componentById.get(id.slice("component:".length));
              if (item) openComponent(item);
            }
          }}
        />
      </View>
    </Window>
  );
}

mount(() => <App />);
