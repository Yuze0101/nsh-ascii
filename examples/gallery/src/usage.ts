const examples: Record<string, string> = {
  AsciiRule: `import { AsciiRule } from "nsh-ascii";

<AsciiRule label="SECTION" length={18} />`,
  PixelGrid: `import { PixelGrid } from "nsh-ascii";

<PixelGrid columns={24} rows={4} glyph="." />`,
  DotMatrix: `import { DotMatrix } from "nsh-ascii";

<DotMatrix
  columns={48}
  rows={16}
  values={depth}
  mode="braille"
  tone="accent"
/>`,
  DotDigits: `import { DotDigits } from "nsh-ascii";

<DotDigits value="98.4%" style="led" tone="accent" size="md" />
<DotDigits value="12:48" style="braille" size="lg" />`,
  DitherSurface: `import { DitherSurface } from "nsh-ascii";

<DitherSurface pattern="dots" tone="accent">
  <Text>Build summary</Text>
</DitherSurface>`,
  Cursor: `import { Cursor } from "nsh-ascii";

<Cursor mode="block" blink />`,
  PixelIcon: `import { PixelIcon } from "nsh-ascii";

<PixelIcon name="terminal" size="lg" tone="primary" />`,
  Button: `import { Button } from "nsh-ascii";

<Button
  label="Run audit"
  variant="ascii"
  onPress={runAudit}
/>`,

  IconButton: `import { IconButton } from "nsh-ascii";

<IconButton glyph="[+]" accessibilityLabel="Add file" variant="outline" />`,
  RoundButton: `import { RoundButton } from "nsh-ascii";

<RoundButton glyph=">" accessibilityLabel="Play" variant="default" />`,
  Pressable: `import { Pressable } from "nsh-ascii";

<Pressable accessibilityLabel="Open the log" onPress={openLog}>
  <Text>Open the log</Text>
</Pressable>`,
  Stat: `import { Stat, StatGroup } from "nsh-ascii";

<StatGroup>
  <Stat label="BUILD" value="42" unit="s" note="last run" />
  <Stat label="FILES" value="128" tone="accent" />
</StatGroup>`,
  RefreshIndicator: `import { RefreshIndicator } from "nsh-ascii";

<RefreshIndicator refreshing={saving()} label="Syncing" />`,
  CollapsingHeader: `import { CollapsingHeader, CollapsingHeaderBar, CollapsingHeaderTitle } from "nsh-ascii";

<CollapsingHeader collapsed={collapsed()}>
  <CollapsingHeaderBar>
    <CollapsingHeaderTitle text="Recent" />
  </CollapsingHeaderBar>
</CollapsingHeader>`,
  ImageViewer: `import { ImageViewer } from "nsh-ascii";

<ImageViewer
  open={viewer()}
  src="asset:/cover.png"
  alt="Cover"
  onClose={() => viewer.set(false)}
/>`,
  Trace: `import { Trace, TraceIcon, TraceLine, TraceTitle } from "nsh-ascii";

<Trace>
  <TraceLine status="running">
    <TraceIcon>...</TraceIcon>
    <TraceTitle text="Reading the log" />
  </TraceLine>
</Trace>`,
  CodeBlock: `import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from "nsh-ascii";

<CodeBlock>
  <CodeBlockHeader>
    <CodeBlockTitle title="main.rs" />
  </CodeBlockHeader>
  <CodeBlockContent code={"fn main() {\n    run();\n}"} lineNumbers />
</CodeBlock>`,
  ButtonGroup: `import { Button, ButtonGroup, ButtonGroupSeparator } from "nsh-ascii";

<ButtonGroup accessibilityLabel="Document actions">
  <Button label="Back" variant="outline" size="sm" />
  <ButtonGroupSeparator />
  <Button label="Save" size="sm" />
</ButtonGroup>`,
  Toggle: `import { Toggle } from "nsh-ascii";

<Toggle
  label="Compact mode"
  pressed={compact()}
  onPressedChange={(event) => compact.set(event.pressed)}
/>`,
  ToggleGroup: `import { ToggleGroup, ToggleGroupItem } from "nsh-ascii";

<ToggleGroup type="multiple" value={selected()} onValueChange={(event) => selected.set(event.value)}>
  <ToggleGroupItem value="grid" label="Grid" />
  <ToggleGroupItem value="ascii" label="ASCII" />
</ToggleGroup>`,
  Link: `import { Link } from "nsh-ascii";

<Link label="Open the docs" href="https://nsh.dev" openWith="system" />`,
  Alert: `import { Alert, AlertDescription, AlertTitle } from "nsh-ascii";

<Alert title="Build failed" tone="danger">
  <AlertTitle title="Unable to process the build" />
  <AlertDescription description="Retry after the missing module is restored." />
</Alert>`,
  AspectRatio: `import { AspectRatio } from "nsh-ascii";

<AspectRatio ratio={16 / 9}>
  <View class="h-full w-full" />
</AspectRatio>`,
  Avatar: `import { Avatar } from "nsh-ascii";

<Avatar
  src={avatarUrl}
  name="Ada Lovelace"
  tone="accent"
  size="lg"
  fallbackDelay={150}
  onStatusChange={(event) => setStatus(event.status)}
/>`,
  AvatarGroup: `import { Avatar, AvatarGroup } from "nsh-ascii";
import { Text } from "nsh";

<AvatarGroup
  limit={3}
  total={7}
  overlap="medium"
  accessibilityLabel="Project members"
  overflow={<Text>+4</Text>}
  overflowAccessibilityLabel="4 more project members"
>
  <Avatar label="CL" accessibilityLabel="Clara Lee" />
  <Avatar label="AY" accessibilityLabel="Avery Yang" />
  <Avatar label="NS" accessibilityLabel="Noah Smith" />
</AvatarGroup>`,
  Badge: `import { Badge } from "nsh-ascii";

<Badge label="stable" variant="accent" />`,
  Breadcrumb: `import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from "nsh-ascii";

<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink label="docs" href="#docs" /></BreadcrumbItem>
    <BreadcrumbItem><BreadcrumbPage label="badge" /></BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
  Card: `import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-ascii";

<Card>
  <CardHeader>
    <CardTitle text="Build 042" />
    <CardDescription text="Web bundle verification state." />
  </CardHeader>
  <CardContent>
    <Text>One renderer for every supported platform.</Text>
  </CardContent>
  <CardFooter>
    <Button label="Open log" variant="outline" size="sm" />
  </CardFooter>
</Card>`,
  EmptyState: `import {
  Button,
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
  PixelIcon,
} from "nsh-ascii";

<EmptyState>
  <EmptyStateHeader>
    <EmptyStateMedia><PixelIcon name="box" size="lg" /></EmptyStateMedia>
    <EmptyStateTitle text="No failures" />
    <EmptyStateDescription text="The current run is clean." />
  </EmptyStateHeader>
  <EmptyStateContent>
    <Button label="View log" variant="outline" size="sm" />
  </EmptyStateContent>
</EmptyState>`,
  Empty: `import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  PixelIcon,
} from "nsh-ascii";

<Empty>
  <EmptyHeader>
    <EmptyMedia><PixelIcon name="box" size="lg" /></EmptyMedia>
    <EmptyTitle text="No projects yet" />
    <EmptyDescription text="Create your first project to get started." />
  </EmptyHeader>
  <EmptyContent>
    <Button label="Create project" size="sm" />
  </EmptyContent>
</Empty>`,
  Item: `import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "nsh-ascii";

<ItemGroup>
  <Item selected>
    <ItemContent>
      <ItemTitle text="core runtime" />
      <ItemDescription text="native adapters" />
    </ItemContent>
  </Item>
</ItemGroup>`,
  Kbd: `import { Kbd, KbdGroup } from "nsh-ascii";

<KbdGroup>
  <Kbd label="CMD" />
  <Kbd label="K" />
</KbdGroup>`,
  Label: `import { Input, Label } from "nsh-ascii";

<Label label="PROJECT NAME" required />
<Input defaultValue="nsh-ascii" accessibilityLabel="Project name" />`,
  Pagination: `import { Pagination } from "nsh-ascii";

<Pagination
  page={page()}
  totalPages={12}
  onChange={(event) => page.set(event.page)}
/>`,
  Progress: `import { Progress } from "nsh-ascii";

<Progress value={64} accessibilityLabel="Build progress" />
<Progress indeterminate accessibilityLabel="Connecting" />`,
  AsciiMeter: `import { AsciiMeter } from "nsh-ascii";

<AsciiMeter value={64} width={24} accessibilityLabel="Build progress" />`,
  Separator: `import { Separator } from "nsh-ascii";

<Separator />`,
  Skeleton: `import { Skeleton } from "nsh-ascii";

<Skeleton class="h-4 w-full" />`,
  Spinner: `import { Spinner } from "nsh-ascii";

<Spinner label="syncing" />`,
  Table: `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "nsh-ascii";

<Table accessibilityLabel="Builds">
  <TableHeader>
    <TableRow><TableHead text="ID" /><TableHead text="STATE" /></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableCell text="001" /><TableCell text="ready" /></TableRow>
  </TableBody>
  <TableCaption><Text>UPDATED 12:04</Text></TableCaption>
</Table>`,
  StatusLine: `import { StatusLine } from "nsh-ascii";

<StatusLine label="ENGINE" value="READY" tone="success" />`,
  Checkbox: `import { Checkbox } from "nsh-ascii";

<Checkbox
  label="Compile components"
  checked={enabled()}
  onCheckedChange={(event) => enabled.set(event.checked)}
/>`,
  Field: `import { Field, Input } from "nsh-ascii";

<Field label="Summary" description="A short release note." required>
  <Input placeholder="What changed?" />
</Field>`,
  Input: `import { Input } from "nsh-ascii";

<Input
  value={command()}
  invalid={!command().trim()}
  placeholder="Enter a command"
  onChange={(event) => command.set(event.value)}
/>`,
  InputGroup: `import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "nsh-ascii";

<InputGroup>
  <InputGroupAddon><InputGroupText label=">" /></InputGroupAddon>
  <InputGroupInput placeholder="Filter components" />
</InputGroup>`,
  InputOtp: `import { InputOtp } from "nsh-ascii";

<InputOtp length={6} groups={3} compact accessibilityLabel="Recovery code" />`,
  NativeSelect: `import { NativeSelect } from "nsh-ascii";

<NativeSelect
  value={target()}
  options={[{ value: "core", title: "core" }, { value: "forms", title: "forms" }]}
  onChange={(event) => target.set(event.value)}
/>`,
  RadioGroup: `import { Radio, RadioGroup } from "nsh-ascii";

<RadioGroup value={mode()} onValueChange={(event) => mode.set(event.value)}>
  <Radio value="pixel" label="Pixel terminal" />
  <Radio value="paper" label="Printed system" />
</RadioGroup>`,
  Slider: `import { Slider } from "nsh-ascii";

<Slider value={density()} min={0} max={100} accessibilityLabel="Density" onChange={(event) => density.set(Number(event.value))} />`,
  Switch: `import { Switch } from "nsh-ascii";

<Switch label="Cursor blink" checked={blink()} onCheckedChange={(event) => blink.set(event.checked)} />`,
  Textarea: `import { Textarea } from "nsh-ascii";

<Textarea value={notes()} placeholder="Add implementation notes" onChange={(event) => notes.set(event.value)} />`,
  NumberInput: `import { NumberInput } from "nsh-ascii";

<NumberInput
  value={count()}
  min={0}
  max={99}
  step={1}
  accessibilityLabel="Build count"
  onChange={(event) => count.set(event.value)}
/>`,
  DatePicker: `import { DatePicker } from "nsh-ascii";

<DatePicker
  label="RELEASE"
  defaultValue="2026-12-12"
  cleanable
  presets={[{ label: "Today", value: "2026-12-12" }]}
  onChange={(event) => release.set(event.value)}
/>`,
  TimeField: `import { TimeField } from "nsh-ascii";

<TimeField
  label="START"
  defaultValue="09:30"
  precision="minute"
  hourCycle="h23"
  onChange={(event) => start.set(event.value)}
/>`,
  ColorPicker: `import { ColorPicker } from "nsh-ascii";

<ColorPicker
  label="ACCENT"
  format="hex"
  defaultValue="#b4f83d"
  onChange={(event) => accent.set(event.value)}
/>`,
  Accordion: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "nsh-ascii";

<Accordion defaultValue={["build"]}>
  <AccordionItem value="build">
    <AccordionTrigger label="Build pipeline" />
    <AccordionContent>cargo test -> nsh test</AccordionContent>
  </AccordionItem>
</Accordion>`,
  Calendar: `import { Calendar } from "nsh-ascii";

<Calendar mode="single" defaultSelected="2026-12-12" />`,
  Carousel: `import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "nsh-ascii";

<Carousel accessibilityLabel="Release notes">
  <CarouselContent>
    <CarouselItem><Text>Foundations</Text></CarouselItem>
    <CarouselItem><Text>Overlays</Text></CarouselItem>
  </CarouselContent>
  <CarouselPrevious /><CarouselNext />
</Carousel>`,
  Collapsible: `import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "nsh-ascii";

<Collapsible defaultOpen>
  <CollapsibleTrigger label="Keyboard map" />
  <CollapsibleContent>CTRL+K</CollapsibleContent>
</Collapsible>`,
  NavStack: `import { View } from "nsh";
import { NavPage, NavStack, TitleBar } from "nsh-ascii";

<View class="h-[480px]">
  <NavStack state={navigation} class="h-full w-full">
    {(route) => <NavPage header={<TitleBar title={route} />}>{route}</NavPage>}
  </NavStack>
</View>`,
  NavPage: `import { View } from "nsh";
import { NavPage, NavStack, TitleBar } from "nsh-ascii";

<View class="h-[480px]">
  <NavStack state={navigation} class="h-full w-full">
    {() => (
      <NavPage
        header={<TitleBar title="Settings" status="ACTIVE" />}
        onDismiss={() => record("dismiss")}
        onBackPress={() => record("back")}
      >
        Page content
      </NavPage>
    )}
  </NavStack>
</View>`,
  Tabs: `import { Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-ascii";

<Tabs defaultValue="tokens">
  <TabsList accessibilityLabel="Sections">
    <TabsTrigger value="tokens" label="Tokens" />
    <TabsTrigger value="usage" label="Usage" />
  </TabsList>
  <TabsContent value="tokens">Semantic color tokens.</TabsContent>
  <TabsContent value="usage">Install and compose.</TabsContent>
</Tabs>`,
  Stepper: `import { Stepper } from "nsh-ascii";

<Stepper steps={["Plan", "Build", "Verify", "Ship"]} current={2} />`,
  Toolbar: `import { Button, Toolbar, ToolbarGroup, ToolbarSeparator } from "nsh-ascii";

<Toolbar accessibilityLabel="Document actions">
  <ToolbarGroup accessibilityLabel="History"><Button label="Back" size="sm" /></ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarGroup accessibilityLabel="Document"><Button label="Save" size="sm" /></ToolbarGroup>
</Toolbar>`,
  TitleBar: `import { Button, TitleBar } from "nsh-ascii";

<TitleBar
  title="Workspace"
  status="READY"
  trailing={<Button label="Save" size="sm" variant="outline" />}
/>`,
  Resizable: `import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "nsh-ascii";

<ResizablePanelGroup orientation="horizontal" handleAccessibilityLabel="Resize panels">
  <ResizablePanel size={220}><View /></ResizablePanel>
  <ResizableHandle />
  <ResizablePanel size={260}><View /></ResizablePanel>
</ResizablePanelGroup>`,
  ScrollArea: `import { ScrollArea } from "nsh-ascii";

<ScrollArea class="h-[220px]">
  <View>Scrollable content</View>
</ScrollArea>`,
  Sidebar: `import { Sidebar, SidebarContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "nsh-ascii";

<Sidebar>
  <SidebarContent>
    <SidebarMenu>
      <SidebarMenuItem><SidebarMenuButton label="Overview" selected /></SidebarMenuItem>
    </SidebarMenu>
  </SidebarContent>
</Sidebar>`,
  Scrollbar: `import { Scrollbar } from "nsh-ascii";

<Scrollbar scroll={scrollRef} orientation="vertical" mode="hover" />`,
  SplitView: `import { signal, View } from "nsh";
import { type ColumnVisibility, createNavStack } from "nsh/base";
import { NavPage, NavStack, SplitView } from "nsh-ascii";

const visibility = signal<ColumnVisibility>("automatic");
const sidebarNav = createNavStack(["Mailboxes"]);
const contentNav = createNavStack(["Messages"]);
const detailNav = createNavStack(["Message"]);

<View class="h-[480px]">
  <SplitView
    columnVisibility={visibility()}
    onColumnVisibilityChange={({ columnVisibility }) => visibility.set(columnVisibility)}
    sidebar={<NavStack state={sidebarNav} children={(route) => <NavPage>{route}</NavPage>} />}
    content={<NavStack state={contentNav} children={(route) => <NavPage>{route}</NavPage>} />}
    detail={<NavStack state={detailNav} children={(route) => <NavPage>{route}</NavPage>} />}
  />
</View>`,
  NavigationMenu: `import { NavigationMenu } from "nsh-ascii";

<NavigationMenu
  open={open()}
  onOpenChange={(event) => open.set(event.open)}
  items={[{ label: "Components", items: [{ value: "forms", title: "Forms" }] }]}
/>`,
  Dialog: `import { Button, Dialog, DialogContent, DialogHeader, DialogTitle } from "nsh-ascii";

<Dialog trigger={<Button label="Open dialog" />}>
  <DialogContent>
    <DialogHeader><DialogTitle text="Build settings" /></DialogHeader>
  </DialogContent>
</Dialog>`,
  AlertDialog: `import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogTitle, Button } from "nsh-ascii";

<AlertDialog trigger={<Button label="Delete build" variant="destructive" />}>
  <AlertDialogContent>
    <AlertDialogTitle text="Delete this build?" />
    <AlertDialogCancel label="Cancel" />
    <AlertDialogAction label="Delete" variant="destructive" />
  </AlertDialogContent>
</AlertDialog>`,
  Sheet: `import { Button, Sheet, SheetContent, SheetHeader, SheetTitle } from "nsh-ascii";

<Sheet trigger={<Button label="Open sheet" />}>
  <SheetContent side="right">
    <SheetHeader><SheetTitle text="Inspector" /></SheetHeader>
  </SheetContent>
</Sheet>`,
  Drawer: `import { Button, Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "nsh-ascii";

<Drawer trigger={<Button label="Open drawer" />}>
  <DrawerContent direction="bottom">
    <DrawerHeader><DrawerTitle text="Console" /></DrawerHeader>
  </DrawerContent>
</Drawer>`,
  Popover: `import { Button, Popover, PopoverContent, PopoverTitle } from "nsh-ascii";

<Popover trigger={<Button label="Open popover" />}>
  <PopoverContent><PopoverTitle text="Build status" /></PopoverContent>
</Popover>`,
  Tooltip: `import { Button, Tooltip, TooltipContent } from "nsh-ascii";

<Tooltip trigger={<Button label="Hint" variant="ghost" />}>
  <TooltipContent text="Runs the current task" />
</Tooltip>`,
  HoverCard: `import { Button, HoverCard, HoverCardContent, HoverCardTitle } from "nsh-ascii";

<HoverCard trigger={<Button label="Preview" variant="ghost" />}>
  <HoverCardContent><HoverCardTitle text="Runtime details" /></HoverCardContent>
</HoverCard>`,
  Toast: `import { Toaster, showToast } from "nsh-ascii";

// Once, at the page root:
<Toaster position="bottomRight" visibleToasts={3} />

// From anywhere:
const id = showToast("Build complete", "The bundle is ready.", "success");
showToast("Update available", "Restart to apply.", "warning", 0, "RESTART", restart);`,
  DropdownMenu: `import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuLabel } from "nsh-ascii";

<DropdownMenu trigger={<Button label="Actions" size="sm" />}>
  <DropdownMenuLabel label="BUILD" />
  <DropdownMenuItem label="Run" shortcut="CTRL+R" />
  <DropdownMenuItem label="Open log" />
</DropdownMenu>`,
  ContextMenu: `import { ContextMenu, ContextMenuItem, ContextMenuTrigger } from "nsh-ascii";

<ContextMenu trigger={<ContextMenuTrigger label="Right click" />}>
  <ContextMenuItem label="Copy" shortcut="CTRL+C" />
  <ContextMenuItem label="Inspect" />
</ContextMenu>`,
  Menubar: `import { Menubar, MenubarItem, MenubarMenu } from "nsh-ascii";

<Menubar accessibilityLabel="Application menu">
  <MenubarMenu label="File" onOpenChange={(event) => open.set(event.open)}>
    <MenubarItem label="Open" />
  </MenubarMenu>
</Menubar>`,
  ApplicationMenuBar: `import { ApplicationMenuBar } from "nsh-ascii";

<ApplicationMenuBar titleClass="px-3" itemClass="px-2" />`,
  Select: `import { Select } from "nsh-ascii";

<Select
  items={[{ value: "core", title: "core" }, { value: "forms", title: "forms" }]}
  value={family()}
  accessibilityLabel="Component family"
  onValueChange={(event) => family.set(event.value ?? "")}
/>`,
  Combobox: `import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
} from "nsh-ascii";

<Combobox multiple accessibilityLabel="Component families">
  <ComboboxChips />
  <ComboboxTrigger />
  <ComboboxContent>
    <ComboboxItem value="core" title="Core" />
    <ComboboxItem value="forms" title="Forms" />
  </ComboboxContent>
</Combobox>`,
  ComboboxChips: `import { ComboboxChips } from "nsh-ascii";

<ComboboxChips />`,
  ComboboxChip: `import { ComboboxChip } from "nsh-ascii";

<ComboboxChip value="core" />`,
  ComboboxContent: `import { ComboboxContent } from "nsh-ascii";

<ComboboxContent>
  <ComboboxItem value="core" title="Core" />
</ComboboxContent>`,
  ComboboxItem: `import { ComboboxItem } from "nsh-ascii";

<ComboboxItem value="core" title="Core" />`,
  ComboboxTrigger: `import { ComboboxTrigger } from "nsh-ascii";

<ComboboxTrigger />`,
  ComboboxGroup: `import { ComboboxGroup } from "nsh-ascii";

<ComboboxGroup label="Basics">
  <ComboboxLabel label="Basics" />
  <ComboboxItem value="badge" title="Badge" />
</ComboboxGroup>`,
  ComboboxLabel: `import { ComboboxLabel } from "nsh-ascii";

<ComboboxLabel label="Basics" />`,
  ComboboxEmpty: `import { ComboboxEmpty } from "nsh-ascii";

<ComboboxEmpty label="No matching item" />`,
  ComboboxOption: `import { ComboboxOption } from "nsh-ascii";

<ComboboxContent renderItem={(item) => <ComboboxOption item={item} />} />`,
  ComboboxGroupLabel: `import { ComboboxGroupLabel } from "nsh-ascii";

<ComboboxContent renderGroup={(group) => <ComboboxGroupLabel group={group} />} />`,
  Command: `import { Command } from "nsh-ascii";

<Command
  items={[
    { id: "run", label: "Run build", group: "Build", shortcut: "mod+r" },
    { id: "docs", label: "Open docs", group: "Reference" },
  ]}
  placeholder="Search commands..."
  onSelect={(event) => runCommand(event.id)}
/>`,
  CommandRow: `import { CommandRow } from "nsh-ascii";

<Command renderItem={(entry) => <CommandRow entry={entry} />} />`,
  CommandHeading: `import { CommandHeading } from "nsh-ascii";

<Command renderGroup={(group) => <CommandHeading group={group} />} />`,
  CommandEmpty: `import { CommandEmpty } from "nsh-ascii";

<Command empty={<CommandEmpty label="No command matches." />} />`,
  CommandShortcut: `import { CommandShortcut } from "nsh-ascii";

<CommandShortcut keys="mod+r" />`,
  CommandSeparator: `import { CommandSeparator } from "nsh-ascii";

<CommandSeparator />`,
  MenuButton: `import { MenuButton } from "nsh-ascii";

<MenuButton
  label="ACTIONS"
  accessibilityLabel="Document actions"
  items={[
    { id: "open", label: "Open" },
    { id: "save", label: "Save" },
  ]}
  onSelect={(event) => runCommand(event.id)}
/>`,
  Submenu: `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, Submenu } from "nsh-ascii";

<DropdownMenu class="w-fit" trigger={<DropdownMenuTrigger label="Export" />}>
  <Submenu label="Export as">
    <DropdownMenuItem label="JSON" />
    <DropdownMenuItem label="CSV" />
  </Submenu>
</DropdownMenu>`,
  EmojiPicker: `import { EmojiPicker } from "nsh-ascii";

<EmojiPicker
  accessibilityLabel="Choose an emoji"
  placeholder="Search emoji"
  recent={["🎉", "🚀", "👀"]}
  onSelect={(event) => insert(event.emoji)}
/>`,
  Chart: `import { Chart, ChartArea, ChartBar, ChartLine } from "nsh-ascii";

<Chart
  config={[
    { key: "builds", label: "BUILDS", color: "chart-2" },
    { key: "errors", label: "ERRORS", color: "destructive" },
  ]}
  data={[
    { builds: 3, errors: 0 },
    { builds: 5, errors: 1 },
    { builds: 8, errors: 0 },
  ]}
  labels={["12:01", "12:02", "12:03"]}
  xScale={{ type: "band" }}
  grid={[0, 4, 8]}
  legend
>
  <ChartArea dataKey="builds" />
  <ChartLine dataKey="builds" dot />
  <ChartBar dataKey="errors" />
</Chart>`,
  Plot: `import { Area, Bar, Grid, Line, Pie, Plot, PlotAxis, RadialGrid, RadialLine, Sankey, Treemap } from "nsh-ascii";

<Plot data={rows} x="day" y="value" accessibilityLabel="Weekly builds">
  <Grid />
  <Area y1="high" y0="low" />
  <Line />
  <PlotAxis />
</Plot>

<Plot data={shares} accessibilityLabel="Coverage by family">
  <Pie value="value" color="name" label="name" innerRadius="48%" />
</Plot>

import { CandlestickChart, FunnelChart, HeatmapChart, RadarChart, WaterfallChart } from "nsh-ascii";

<WaterfallChart rows={profitBridge} accessibilityLabel="Profit bridge" />
<FunnelChart stages={stages} accessibilityLabel="Conversion stage by stage" />
<CandlestickChart rows={candles} accessibilityLabel="Daily candles" />
<HeatmapChart data={activity} x="day" y="slot" value="trades" label="trades" accessibilityLabel="Trading activity" />
<RadarChart data={factors} label="factor" series={[{ key: "portfolio", label: "Portfolio" }]} accessibilityLabel="Factor exposure" />`,
  ChartLegend: `import { ChartLegend } from "nsh-ascii";

<ChartLegend
  config={[
    { key: "builds", label: "BUILDS", color: "chart-2" },
    { key: "errors", label: "ERRORS", color: "destructive" },
  ]}
  align="bottom"
/>`,
  ChartTooltip: `import { ChartTooltip } from "nsh-ascii";

<ChartTooltip
  label="12:04"
  items={[
    { name: "BUILDS", value: 12, color: "chart-2" },
    { name: "ERRORS", value: 0, color: "destructive" },
  ]}
  indicator="dashed"
/>`,
  DataTable: `import { DataTable } from "nsh-ascii";

<DataTable
  ref={(table) => void table?.fitColumn("coverage")}
  rowSelectable
  cellSelectable
  cellRangeSelectable
  resizableColumns
  movableColumns
  groups={[[{ label: "PACKAGE", span: 1 }, { label: "VERIFICATION", span: 2 }]]}
  columns={[
    { key: "component", title: "COMPONENT", fixed: "left", sortable: true },
    { key: "state", title: "STATE" },
    { key: "coverage", title: "COVERAGE", align: "end", grow: 1 },
  ]}
  data={[{ component: "Button", state: "ready", coverage: "100%" }]}
/>`,
  Tree: `import { Tree } from "nsh-ascii";

<Tree
  defaultExpanded={["src"]}
  items={[{ id: "src", label: "src", children: [{ id: "ui", label: "ui" }] }]}
/>`,
  Attachment: `import { Attachment } from "nsh-ascii";

<Attachment name="build.log" meta="18 KB / text/plain" status="ready" />`,
  Bubble: `import { Bubble, BubbleContent, BubbleFooter } from "nsh-ascii";

<Bubble direction="outgoing">
  <BubbleContent>Compiled and ready.</BubbleContent>
  <BubbleFooter>12:06 / sent</BubbleFooter>
</Bubble>`,
  Marker: `import { Marker } from "nsh-ascii";

<Marker label="TODAY" time="12:04" rule />`,
  Message: `import { Message, MessageAvatar, MessageContent, MessageHeader } from "nsh-ascii";

<Message direction="incoming">
  <MessageAvatar label="OP" />
  <MessageContent>
    <MessageHeader name="operator" time="12:04" />
    The web build is online.
  </MessageContent>
</Message>`,
  MessageScroller: `import { MessageScroller } from "nsh-ascii";

<MessageScroller accessibilityLabel="Build chat" class="h-[340px]">
  <View>Transcript</View>
</MessageScroller>`,
  Direction: `import { Direction } from "nsh-ascii";

<Direction direction="system">Transcript opened.</Direction>`,
  TerminalWindow: `import { TerminalWindow } from "nsh-ascii";

<TerminalWindow title="nsh / build" status="RUNNING" prompt="> build --release">
  Build output
</TerminalWindow>`,
  BootSequence: `import { BootSequence } from "nsh-ascii";

<BootSequence
  progress={78}
  lines={[
    { label: "rust", message: "components linked", state: "ok" },
    { label: "web", message: "waiting for assets", state: "warning" },
  ]}
/>`,
  LogViewer: `import { LogViewer } from "nsh-ascii";

<LogViewer entries={[{ time: "12:04", level: "info", message: "runtime ready" }]} />`,
  ProcessTable: `import { ProcessTable } from "nsh-ascii";

<ProcessTable
  rows={[{ id: "001", name: "core", state: "running", progress: 82 }]}
/>`,
  StatusDashboard: `import { StatusDashboard } from "nsh-ascii";

<StatusDashboard
  title="Runtime"
  metrics={[
    { label: "CPU", value: "18%", tone: "success" },
    { label: "QUEUE", value: "03", tone: "warning" },
  ]}
/>`,
  DiffView: `import { DiffView } from "nsh-ascii";

<DiffView
  oldValue={"fn build() { run(false); }"}
  newValue={"fn build() { run(true); }"}
  language="rust"
  layout="split"
/>`,
  Editor: `import { Editor } from "nsh-ascii";

<Editor
  defaultValue={"fn main() {\\n    run();\\n}"}
  language="rust"
  lineNumbers
  softWrap
  accessibilityLabel="Rust editor"
/>`,
  RichEditor: `import { RichEditor } from "nsh-ascii";

<RichEditor content={releaseNotes} placeholder="Write a release note..." />`,
  TextView: `import { TextView } from "nsh-ascii";

<TextView markdown={"# Release notes\\n\\n- Build passed"} selectable />`,
  DockArea: `import { DockArea } from "nsh-ascii";

<DockArea
  defaultLayout={{ center: { type: "tabs", panels: ["notes", "preview"] } }}
  renderPanel={(panel) => <Text>{panel.id}</Text>}
/>`,
  Terminal: `import { Terminal } from "nsh-ascii";

<Terminal
  scrollback={1000}
  accessibilityLabel="Build terminal"
  ref={(term) => term?.write("$ nsh build\\r\\nREADY\\r\\n")}
/>`,
};

export function usageFor(name: string): string {
  return examples[name] ?? `import { ${name} } from "nsh-ascii";\n\n<${name} />`;
}

export function hasUsage(name: string): boolean {
  return Object.hasOwn(examples, name);
}
