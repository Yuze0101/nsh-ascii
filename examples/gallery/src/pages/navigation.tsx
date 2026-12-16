import { Text, View } from "nsh";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  ApplicationMenuBar,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxTrigger,
  Command,
  ContextMenu,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Menubar,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  NavigationMenu,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  StatusLine,
  Stepper,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "nsh-ascii";
import { comboValue, selectValue, step, tab } from "../state";
import { Card, CodeLabel, Eyebrow, Mono, Muted, Panel, Section } from "../ui";

export function Navigation() {
  return (
    <View class="gap-10">
      <Section
        index="01"
        title="Breadcrumb"
        description="A quiet navigation landmark with printable ASCII separators."
      >
        <Panel title="PATH / CURRENT">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink label="root" href="#" />
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbSeparator />
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink label="components" href="#" />
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbSeparator symbol="::" />
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage label="navigation" />
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Panel>
      </Section>

      <Section
        index="02"
        title="Tabs"
        description="Native keyboard behavior with boxed and underlined selected states."
      >
        <Tabs value={tab()} onValueChange={(event) => tab.set(event.value)}>
          <TabsList accessibilityLabel="Component examples">
            <TabsTrigger value="tokens" label="Tokens" />
            <TabsTrigger value="surface" label="Surface" />
            <TabsTrigger value="behavior" label="Behavior" />
          </TabsList>
          <TabsContent value="tokens">
            <Card>
              <CodeLabel>TOKENS / ACTIVE</CodeLabel>
              <View class="flex-row flex-wrap gap-2">
                <Badge label="paper" variant="outline" />
                <Badge label="ink" />
                <Badge label="acid" variant="accent" />
                <Badge label="danger" variant="destructive" />
              </View>
              <Muted>Color tokens stay semantic; the visual system decides how loudly to use them.</Muted>
            </Card>
          </TabsContent>
          <TabsContent value="surface">
            <Card>
              <CodeLabel>SURFACE / HARD EDGE</CodeLabel>
              <View class="border border-border bg-card p-4">
                <Mono>+----------------------+</Mono>
                <Mono>| 02px border          |</Mono>
                <Mono>| 00px radius          |</Mono>
                <Mono>+----------------------+</Mono>
              </View>
            </Card>
          </TabsContent>
          <TabsContent value="behavior">
            <Card>
              <CodeLabel>BEHAVIOR / NATIVE</CodeLabel>
              <StatusLine label="KEYBOARD" value="ARROW KEYS" tone="success" />
              <StatusLine label="FOCUS" value="NATIVE" tone="success" />
              <StatusLine label="ROLE" value="TABLIST" tone="active" />
            </Card>
          </TabsContent>
        </Tabs>
      </Section>

      <Section
        index="03"
        title="Accordion"
        description="Disclosure uses `[+]` and `[-]` without hiding the native expanded state."
      >
        <Panel title="SYSTEM / NOTES">
          <Accordion defaultValue={["build"]} collapsible>
            <AccordionItem value="build">
              <AccordionTrigger label="Build pipeline" />
              <AccordionContent>
                <Mono>{"> cargo test -> nsh test -> nsh package --target web"}</Mono>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="render">
              <AccordionTrigger label="Rendering" />
              <AccordionContent>
                <Mono>{"> one Rust implementation / native views / HTML on web"}</Mono>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="future">
              <AccordionTrigger label="Next batch" />
              <AccordionContent>
                <Mono>{"> overlays, menus, command palette"}</Mono>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Panel>
      </Section>

      <Section
        index="04"
        title="Collapsible"
        description="A single disclosure region for inline inspector and settings panels."
      >
        <Panel title="DETAILS / SINGLE">
          <Collapsible defaultOpen>
            <CollapsibleTrigger label="Keyboard map" />
            <CollapsibleContent>
              <View class="gap-2">
                <Mono>CTRL + K .... COMMAND</Mono>
                <Mono>CTRL + R .... REBUILD</Mono>
                <Mono>ESC ......... CLOSE</Mono>
              </View>
            </CollapsibleContent>
          </Collapsible>
        </Panel>
      </Section>

      <Section
        index="05"
        title="Stepper"
        description="Process state is readable as completed, active and pending."
      >
        <View class="flex-row flex-wrap items-start gap-4">
          <Panel title="RELEASE / 0001" class="min-w-0 basis-full flex-[2] lg:basis-[440px]">
            <View class="gap-5">
              <Stepper steps={["Plan", "Build", "Verify", "Ship"]} current={step()} />
              <View class="flex-row flex-wrap gap-2">
                <Button
                  label="Back"
                  size="sm"
                  variant="outline"
                  onPress={() => step.update((value) => Math.max(0, value - 1))}
                />
                <Button
                  label="Advance"
                  size="sm"
                  onPress={() => step.update((value) => Math.min(4, value + 1))}
                />
              </View>
            </View>
          </Panel>
          <Card class="min-w-[220px] flex-1">
            <CodeLabel>CURRENT STEP</CodeLabel>
            <Text class="font-mono text-3xl font-bold text-foreground">{String(step()).padStart(2, "0")}</Text>
            <Muted>Zero-based index, clamped by the app.</Muted>
          </Card>
        </View>
      </Section>

      <Section
        index="06"
        title="Toolbar"
        description="A native toolbar groups related actions and keeps a dense terminal rhythm."
      >
        <Toolbar accessibilityLabel="Document actions">
          <ToolbarGroup accessibilityLabel="History">
            <Button label="Back" variant="outline" size="sm" />
            <Button label="Forward" variant="outline" size="sm" />
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarGroup accessibilityLabel="Document">
            <Button label="Open" variant="ghost" size="sm" />
            <Button label="Save" size="sm" />
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarGroup accessibilityLabel="Publish">
            <Button label="Ship" variant="ascii" size="sm" />
          </ToolbarGroup>
        </Toolbar>
      </Section>

      <Section
        index="07"
        title="Menus and selection"
        description="Menus, selectors and the command palette use native keyboard and dismissal behavior."
      >
        <View class="flex-row flex-wrap items-start gap-4">
          <Panel title="DROPDOWN" class="min-w-[240px]">
            <DropdownMenu trigger={<DropdownMenuTrigger label="Actions" />}>
              <DropdownMenuLabel label="BUILD" />
              <DropdownMenuItem label="Run" shortcut="CTRL+R" />
              <DropdownMenuItem label="Open log" shortcut="CTRL+L" />
              <DropdownMenuCheckboxItem label="Watch mode" checked />
              <DropdownMenuRadioItem label="Release" checked />
              <DropdownMenuSeparator />
              <DropdownMenuItem label="Delete" destructive>
                <DropdownMenuShortcut keys="DEL" />
              </DropdownMenuItem>
            </DropdownMenu>
          </Panel>

          <Panel title="CONTEXT" class="min-w-[240px]">
            <ContextMenu trigger={<ContextMenuTrigger label="Right click / long press" />}>
              <ContextMenuLabel label="SELECTION" />
              <ContextMenuItem label="Copy" shortcut="CTRL+C" />
              <ContextMenuItem label="Inspect" shortcut="CTRL+I" />
              <ContextMenuSeparator />
              <ContextMenuItem label="Delete" destructive />
            </ContextMenu>
          </Panel>

          <Panel title="MENUBAR" class="min-w-[300px]">
            <Menubar accessibilityLabel="Application menu">
              <MenubarMenu label="File">
                <MenubarLabel label="DOCUMENT" />
                <MenubarItem label="Open" shortcut="CTRL+O" />
                <MenubarItem label="Save" shortcut="CTRL+S" />
                <MenubarSeparator />
                <MenubarItem label="Close" />
              </MenubarMenu>
              <MenubarMenu label="View">
                <MenubarItem label="Zoom in" />
                <MenubarItem label="Zoom out" />
                <MenubarSeparator />
                <MenubarItem label="Full screen">
                  <MenubarShortcut keys="CTRL+F" />
                </MenubarItem>
              </MenubarMenu>
            </Menubar>
          </Panel>

          <Panel title="APPLICATION MENU BAR" class="min-w-[300px]">
            <ApplicationMenuBar titleClass="px-3" />
            <Text class="font-mono text-[11px] text-muted-foreground">
              Platform menu / ASCII fallback where the OS draws none
            </Text>
          </Panel>

          <Panel title="SELECT" class="min-w-[240px]">
            <Select
              value={selectValue()}
              placeholder="Choose a family"
              onValueChange={(event) => selectValue.set(event.value ?? "")}
            >
              <SelectTrigger accessibilityLabel="Component family">
                <SelectValue placeholder="Choose a family" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="core" title="core" />
                <SelectItem value="forms" title="forms" />
                <SelectItem value="overlays" title="overlays" />
              </SelectContent>
            </Select>
            <Text class="font-mono text-xs text-muted-foreground">{`VALUE / ${selectValue()}`}</Text>
          </Panel>

          <Panel title="COMBOBOX" class="min-w-[240px]">
            <Combobox
              value={comboValue()}
              multiple
              placeholder="Select families"
              accessibilityLabel="Families"
              onValueChange={(event) => comboValue.set(event.value)}
            >
              <ComboboxChips />
              <ComboboxTrigger />
              <ComboboxContent>
                <ComboboxItem value="core" title="core" />
                <ComboboxItem value="forms" title="forms" />
                <ComboboxItem value="overlays" title="overlays" />
                <ComboboxEmpty label="No matching family" />
              </ComboboxContent>
            </Combobox>
            <Text class="font-mono text-xs text-muted-foreground">{`${comboValue().length} selected`}</Text>
          </Panel>

          <Panel title="NAVIGATION MENU" class="min-w-0 basis-full flex-1 lg:basis-[340px]">
            <NavigationMenu
              accessibilityLabel="Product sections"
              items={[
                {
                  label: "Components",
                  items: [
                    { value: "controls", title: "Controls" },
                    { value: "forms", title: "Forms" },
                    { value: "overlays", title: "Overlays" },
                  ],
                },
                {
                  label: "Reference",
                  items: [
                    { value: "tokens", title: "Tokens" },
                    { value: "patterns", title: "Patterns" },
                  ],
                },
              ]}
            />
          </Panel>
        </View>
        <Command
          items={[
            { id: "run", label: "Run build", shortcut: "mod+r", group: "Build" },
            { id: "test", label: "Test components", shortcut: "mod+t", group: "Build" },
            { id: "docs", label: "Open docs", group: "Reference", keywords: ["manual"] },
          ]}
          placeholder="Search commands..."
          accessibilityLabel="Command palette"
        />
      </Section>

      <Section
        index="08"
        title="Advanced layout"
        description="Carousel, resizable panes, scroll regions and sidebar navigation compose into full workspaces."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="CAROUSEL" class="min-w-0 basis-full flex-[2] lg:basis-[420px]">
            <Carousel accessibilityLabel="Release notes">
              <CarouselContent>
                <CarouselItem accessibilityLabel="Release notes one">
                  <Card>
                    <Eyebrow>SLIDE / 01</Eyebrow>
                    <Text class="font-mono text-lg font-bold">Foundations</Text>
                    <Muted>Pixel primitives, dense controls and native form behavior.</Muted>
                  </Card>
                </CarouselItem>
                <CarouselItem accessibilityLabel="Release notes two">
                  <Card>
                    <Eyebrow>SLIDE / 02</Eyebrow>
                    <Text class="font-mono text-lg font-bold">Overlays</Text>
                    <Muted>Modal shells, popovers and transient feedback.</Muted>
                  </Card>
                </CarouselItem>
                <CarouselItem accessibilityLabel="Release notes three">
                  <Card>
                    <Eyebrow>SLIDE / 03</Eyebrow>
                    <Text class="font-mono text-lg font-bold">Data</Text>
                    <Muted>Tables, charts, trees and terminal recipes.</Muted>
                  </Card>
                </CarouselItem>
              </CarouselContent>
              <View class="mt-3 flex-row items-center justify-between">
                <CarouselPrevious>
                  <Text>{"<"}</Text>
                </CarouselPrevious>
                <CarouselPagination accessibilityLabel="Release slides">
                  <CarouselPaginationItem index={0}>
                    <Text>1</Text>
                  </CarouselPaginationItem>
                  <CarouselPaginationItem index={1}>
                    <Text>2</Text>
                  </CarouselPaginationItem>
                  <CarouselPaginationItem index={2}>
                    <Text>3</Text>
                  </CarouselPaginationItem>
                </CarouselPagination>
                <CarouselNext>
                  <Text>{">"}</Text>
                </CarouselNext>
              </View>
            </Carousel>
          </Panel>

          <Panel title="SIDEBAR" class="min-w-[220px]">
            <Sidebar class="h-[260px]">
              <SidebarHeader>
                <Text class="font-mono text-sm font-bold tracking-widest">NSH://</Text>
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel label="WORKSPACE" />
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton label="Overview" selected />
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton label="Components" />
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton label="Settings" />
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter>
                <Text class="font-mono text-[11px] text-muted-foreground">BUILD 0001</Text>
              </SidebarFooter>
            </Sidebar>
          </Panel>
        </View>

        <View class="mt-4 flex-row flex-wrap gap-4">
          <Panel title="RESIZABLE / PANES" class="min-w-0 basis-full flex-[2] lg:basis-[420px]">
            <ResizablePanelGroup orientation="horizontal" handleAccessibilityLabel="Resize panels">
              <ResizablePanel size={180} minSize={120}>
                <Card>
                  <Eyebrow>LEFT PANEL</Eyebrow>
                  <Mono>{"> source tree"}</Mono>
                </Card>
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel size={240} minSize={140}>
                <Card>
                  <Eyebrow>RIGHT PANEL</Eyebrow>
                  <Mono>{"> inspector"}</Mono>
                </Card>
              </ResizablePanel>
            </ResizablePanelGroup>
          </Panel>
          <Panel title="SCROLL AREA" class="min-w-[260px] flex-1">
            <ScrollArea class="h-[180px]">
              <View class="gap-2">
                {Array.from({ length: 14 }, (_, index) => (
                  <Mono>{`> log row ${String(index + 1).padStart(2, "0")} / native scroll`}</Mono>
                ))}
              </View>
            </ScrollArea>
          </Panel>
        </View>
      </Section>
    </View>
  );
}

