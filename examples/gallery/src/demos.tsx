import type { JSX } from "nsh";
import { horizontalSizeClass, Scroll, signal, Text, View } from "nsh";
import { createNavStack, NavPage, NavStack } from "nsh/base";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  ApplicationMenuBar,
  AsciiFrame,
  AsciiMeter,
  AsciiRule,
  AspectRatio,
  Attachment,
  Avatar,
  AvatarGroup,
  Badge,
  BootSequence,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Bubble,
  BubbleContent,
  BubbleFooter,
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  Calendar,
  Card,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
  Chart,
  ChartArea,
  ChartBar,
  ChartLegend,
  ChartLine,
  ChartTooltip,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Combobox,
  Command,
  ColorPicker,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  Cursor,
  DataTable,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  dismissAllToasts,
  Direction,
  DitherSurface,
  DotMatrix,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  EmptyState,
  Field,
  GlyphIcon,
  HoverCard,
  HoverCardContent,
  HoverCardDescription,
  HoverCardHeader,
  HoverCardTitle,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputOtp,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Kbd,
  Label,
  Link,
  LogViewer,
  Marker,
  Menubar,
  MenubarCheckboxItem,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenuButton,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
  MessageScroller,
  NativeSelect,
  NavigationMenu,
  NumberInput,
  Pagination,
  PixelGrid,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  ProcessTable,
  Progress,
  Radio,
  RadioGroup,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Scrollbar,
  Select,
  Separator,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  showToast,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  Skeleton,
  Slider,
  Sparkline,
  Spinner,
  SplitView,
  StatusDashboard,
  StatusLine,
  Stepper,
  Switch,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TerminalWindow,
  Textarea,
  TimeField,
  Toast,
  ToastHost,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  Tooltip,
  TooltipContent,
  TitleBar,
  Tree,
  Submenu,
  type ColumnVisibility,
  type DataTableSelection,
  type DataTableSort,
} from "nsh-ascii";
import { EmojiPicker } from "nsh/base";
import {
  checkAscii,
  checkBuild,
  checkMotion,
  comboValue,
  command,
  lastCommand,
  nativeSelect,
  notes,
  otp,
  page,
  presses,
  progress,
  radioChoice,
  selectValue,
  slider,
  step,
  switchOn,
  tab,
  toggleGroup,
  toggleOn,
} from "./state";
import { CodeLabel, Eyebrow, Mono, Muted } from "./ui";
import { DocumentDemo } from "./document-demos";
import { PlotDemo } from "./plot-demos";

const toastDemoOpen = signal(false);
const unitCount = signal<number | null>(3);
const dueDate = signal<string | null>("2026-12-12");
const startTime = signal("09:30");
const accentColor = signal("#b4f83d");
const pickedEmoji = signal("NONE");
const dataTableSelection = signal<DataTableSelection | null>(null);
const dataTableSort = signal<DataTableSort | null>(null);
const dataTableStatus = signal("REF / idle");
const navigationOpen = signal(true);
const navigationSelection = signal("NONE");
const menuSelection = signal("READY");
const menuOpen = signal(false);
let dataTableRef:
  | {
      fitColumn(key: string): Promise<number>;
      dump(start?: number, end?: number): Promise<{ headers: string[]; rows: string[][] }>;
      scrollToRow(row: number, animated?: boolean): void;
    }
  | undefined;

function DemoStack(props: { children: JSX.Element }) {
  return <View class="gap-5">{props.children}</View>;
}

function DemoCard(props: { title: string; children: JSX.Element }) {
  return (
    <View class="min-w-[300px] flex-1 gap-3 border-2 border-border bg-card p-4">
      <CodeLabel>{props.title}</CodeLabel>
      {props.children}
    </View>
  );
}

function ButtonDemo() {
  return (
    <DemoStack>
      <View class="flex-row flex-wrap items-center gap-3">
        <Button label="Execute" onPress={() => presses.update((value) => value + 1)} />
        <Button label="Outline" variant="outline" />
        <Button label="Ghost" variant="ghost" />
        <Button label="Delete" variant="destructive" />
        <Button label="Open log" variant="ascii" />
      </View>
      <View class="flex-row flex-wrap items-center gap-3">
        <Button label="Small" size="sm" />
        <Button label="Medium" />
        <Button label="Large" size="lg" />
        <Button label="Disabled" disabled />
      </View>
      <View class="flex-row items-center gap-3 border-t-2 border-border pt-4">
        <Text class="font-mono text-xs uppercase tracking-widest text-muted-foreground">EVENT COUNTER</Text>
        <Text class="font-mono text-lg font-bold text-accent-foreground">{String(presses()).padStart(2, "0")}</Text>
        <View class="flex-1" />
        <Badge label="controlled" variant="outline" />
      </View>
    </DemoStack>
  );
}

function LinkDemo() {
  return (
    <DemoCard title="LINKS / ROUTES">
      <View class="gap-4">
        <Link label="Open NSH documentation" href="https://nsh.dev" openWith="system" />
        <Link label="Current component" href="#/c/link" current />
        <Link label="Disabled destination" href="#/disabled" disabled />
      </View>
    </DemoCard>
  );
}

function AvatarGroupDemo() {
  return (
    <DemoStack>
      <AvatarGroup
        limit={4}
        total={9}
        overlap="medium"
        accessibilityLabel="Project members"
        overflow={<Text class="font-mono text-xs font-bold">+5</Text>}
        overflowAccessibilityLabel="5 more project members"
      >
        <Avatar label="CL" accessibilityLabel="Clara Lee" />
        <Avatar label="AY" accessibilityLabel="Avery Yang" tone="accent" />
        <Avatar label="NS" accessibilityLabel="Noah Smith" />
        <Avatar label="!!" accessibilityLabel="Pending member" tone="danger" />
      </AvatarGroup>
      <Muted>Four visible members and a compact `+5` overflow badge.</Muted>
    </DemoStack>
  );
}

function NewFormDemo(props: { kind: string }) {
  switch (props.kind) {
    case "NumberInput":
      return (
        <View class="max-w-[420px] gap-3">
          <NumberInput
            value={unitCount()}
            min={0}
            max={99}
            step={1}
            accessibilityLabel="Build count"
            placeholder="EMPTY"
            onChange={(event) => unitCount.set(event.value)}
          />
          <Text class="font-mono text-xs text-muted-foreground">{`VALUE / ${unitCount() ?? "empty"}`}</Text>
        </View>
      );
    case "DatePicker":
      return (
        <View class="max-w-[420px] gap-3">
          <DatePicker
            label="RELEASE"
            value={dueDate()}
            cleanable
            presets={[{ label: "Today", value: "2026-12-12" }]}
            onChange={(event) => {
              if (typeof event.value === "string" || event.value === null) {
                dueDate.set(event.value);
              }
            }}
          />
          <Text class="font-mono text-xs text-muted-foreground">{`VALUE / ${dueDate() ?? "none"}`}</Text>
        </View>
      );
    case "TimeField":
      return (
        <View class="max-w-[420px] gap-3">
          <TimeField
            label="START"
            value={startTime()}
            precision="minute"
            hourCycle="h23"
            onChange={(event) => startTime.set(event.value)}
          />
          <Text class="font-mono text-xs text-muted-foreground">{`VALUE / ${startTime()}`}</Text>
        </View>
      );
    case "ColorPicker":
      return (
        <View class="max-w-[520px] gap-3">
          <ColorPicker
            label="ACCENT"
            format="hex"
            value={accentColor()}
            onChange={(event) => accentColor.set(event.value)}
          />
          <Text class="font-mono text-xs text-muted-foreground">{`HEX / ${accentColor().toUpperCase()}`}</Text>
        </View>
      );
    default:
      return null;
  }
}

function ScrollbarDemo() {
  const target = signal<any>(null);
  return (
    <View class="h-[220px] w-full max-w-[520px] gap-2">
      <View class="relative h-[190px] border-2 border-foreground bg-card">
        <Scroll
          class="h-full pr-3"
          ref={(node) => {
            target.set(node);
          }}
        >
          <View class="gap-2 p-3">
            {Array.from({ length: 14 }, (_, index) => (
              <Text class="font-mono text-xs">{`> row ${String(index + 1).padStart(2, "0")} / native scroll`}</Text>
            ))}
          </View>
        </Scroll>
        <Scrollbar
          scroll={target()}
          orientation="vertical"
          mode="always"
          accessibilityLabel="Log scroll"
        />
      </View>
      <Muted>Scroll the rows; the square thumb tracks the native scroll position.</Muted>
    </View>
  );
}

function SplitViewDemo() {
  const visibility = signal<ColumnVisibility>("all");
  const mailbox = signal("Inbox");
  const message = signal("No message selected");
  const sidebarNavigation = createNavStack(["workspace"]);
  const contentNavigation = createNavStack(["inbox"]);
  const detailNavigation = createNavStack(["message"]);
  const compact = () => horizontalSizeClass() === "compact";
  const openMailbox = (next: string) => {
    mailbox.set(next);
    message.set("No message selected");
    contentNavigation.replace(next);
    detailNavigation.replace("message");
    if (compact()) visibility.set("doubleColumn");
  };
  const openMessage = (next: string) => {
    message.set(next);
    detailNavigation.replace(next);
    if (compact()) visibility.set("detailOnly");
  };
  return (
    <View class="h-[320px] w-full">
      <SplitView
        columnVisibility={visibility()}
        onColumnVisibilityChange={({ columnVisibility }) => visibility.set(columnVisibility)}
        sidebar={
          <NavStack state={sidebarNavigation}>
            {() => (
              <NavPage header={<TitleBar title="WORKSPACE" status="3 MAILBOXES" />}>
                <View class="gap-2 bg-card p-4">
                  <Eyebrow>MAILBOXES</Eyebrow>
                  {["Inbox", "Sent", "Archive"].map((item) => (
                    <View
                      class="flex-row items-center gap-2 border border-border px-2 py-1 hover:bg-accent"
                      role="button"
                      accessibilityLabel={`Open ${item}`}
                      accessibilityState={{ selected: mailbox() === item }}
                      onPress={() => openMailbox(item)}
                    >
                      <Text class="font-mono text-xs font-bold uppercase">{`> ${item}`}</Text>
                    </View>
                  ))}
                </View>
              </NavPage>
            )}
          </NavStack>
        }
        content={
          <NavStack state={contentNavigation}>
            {() => (
              <NavPage
                header={
                  <TitleBar
                    title="MESSAGES"
                    status={mailbox().toUpperCase()}
                    leading={
                      compact() ? (
                        <Button
                          label="< WORKSPACE"
                          accessibilityLabel="Back to workspace"
                          size="sm"
                          variant="outline"
                          onPress={() => visibility.set("all")}
                        />
                      ) : undefined
                    }
                  />
                }
              >
                <View class="gap-2 p-4">
                  <Eyebrow>{`MESSAGES / ${mailbox().toUpperCase()}`}</Eyebrow>
                  {["Release notes", "Build report"].map((item) => (
                    <View
                      class="flex-row items-center gap-2 border border-border px-2 py-1 hover:bg-accent"
                      role="button"
                      accessibilityLabel={`Open ${item}`}
                      accessibilityState={{ selected: message() === item }}
                      onPress={() => openMessage(item)}
                    >
                      <Text class="font-mono text-xs font-bold uppercase">{`> ${item}`}</Text>
                    </View>
                  ))}
                </View>
              </NavPage>
            )}
          </NavStack>
        }
        detail={
          <NavStack state={detailNavigation}>
            {() => (
              <NavPage
                header={
                  <TitleBar
                    title="MESSAGE"
                    status={message().toUpperCase()}
                    leading={
                      compact() ? (
                        <Button
                          label="< MESSAGES"
                          accessibilityLabel="Back to messages"
                          size="sm"
                          variant="outline"
                          onPress={() => visibility.set("doubleColumn")}
                        />
                      ) : undefined
                    }
                  />
                }
              >
                <View class="gap-2 p-4">
                  <Eyebrow>MESSAGE / DETAIL</Eyebrow>
                  <Text class="font-mono text-sm font-bold uppercase">{message()}</Text>
                  <Muted>Each column keeps its own native navigation state.</Muted>
                </View>
              </NavPage>
            )}
          </NavStack>
        }
      />
    </View>
  );
}

function NavStackDemo() {
  const navigation = createNavStack<string>(["Inbox", "Release notes"]);
  return (
    <View class="h-[320px] w-full">
      <NavStack state={navigation} testID="nav-stack-demo" class="h-full w-full">
        {(route) => (
          <NavPage
            header={
              <TitleBar
                title={route}
                status={`${navigation.routes().length} PAGES`}
                leading={
                  navigation.routes().length > 1 ? (
                    <Button label="< BACK" size="sm" variant="outline" onPress={() => navigation.pop()} />
                  ) : undefined
                }
                trailing={<Button label="Push" size="sm" variant="outline" onPress={() => navigation.push("Settings")} />}
              />
            }
          >
            <View class="gap-3 p-4">
              <Eyebrow>CURRENT ROUTE</Eyebrow>
              <Text class="font-mono text-lg font-bold">{route}</Text>
              <Muted>The stack preserves each page's state while routes change.</Muted>
            </View>
          </NavPage>
        )}
      </NavStack>
    </View>
  );
}

function NavPageDemo() {
  const navigation = createNavStack<string>(["Settings"]);
  const backEvents = signal(0);
  const dismissals = signal(0);
  return (
    <View class="h-[320px] w-full">
      <NavStack state={navigation} testID="nav-page-demo" class="h-full w-full">
        {(route) => (
          <NavPage
            header={
              <TitleBar
                title={route}
                status="ACTIVE"
                leading={
                  navigation.routes().length > 1 ? (
                    <Button label="< BACK" size="sm" variant="outline" onPress={() => navigation.pop()} />
                  ) : undefined
                }
              />
            }
            onDismiss={() => dismissals.update((value) => value + 1)}
            onBackPress={() => backEvents.update((value) => value + 1)}
          >
            <View class="gap-3 p-4">
              <Eyebrow>NAV PAGE / DISMISSAL</Eyebrow>
              <Text class="font-mono text-lg font-bold">{route}</Text>
              <Text class="font-mono text-xs text-muted-foreground">{`BACK EVENTS / ${backEvents()}`}</Text>
              <Text class="font-mono text-xs text-muted-foreground">{`DISMISSALS / ${dismissals()}`}</Text>
              <View class="flex-row flex-wrap gap-2">
                <Button
                  label="Push child"
                  size="sm"
                  onPress={() => navigation.push(`Child ${navigation.routes().length + 1}`)}
                />
                <Button label="Pop page" size="sm" variant="outline" onPress={() => navigation.pop()} />
              </View>
              <Muted>Use Escape, the back action or the page's own back button to exercise both hooks.</Muted>
            </View>
          </NavPage>
        )}
      </NavStack>
    </View>
  );
}

function TitleBarDemo() {
  return (
    <View class="gap-3">
      <TitleBar
        title="NSH / WORKSPACE"
        status="READY"
        trailing={<Badge label="local" variant="accent" />}
      />
      <Muted>Square terminal chrome for window and workspace headers.</Muted>
    </View>
  );
}

function MenuButtonDemo() {
  const selected = signal("NONE");
  return (
    <View class="w-fit gap-3">
      <MenuButton
        label="ACTIONS"
        title="Document actions"
        accessibilityLabel="Document actions"
        items={[
          { id: "open", label: "Open" },
          { id: "save", label: "Save" },
          { id: "settings", label: "Settings", items: [{ id: "theme", label: "Theme" }] },
        ]}
        onSelect={(event) => selected.set(event.id.toUpperCase())}
      />
      <Text class="font-mono text-xs text-muted-foreground">{`LAST SELECT / ${selected()}`}</Text>
    </View>
  );
}

function SubmenuDemo() {
  return (
    <DropdownMenu class="w-fit" trigger={<DropdownMenuTrigger label="Export menu" />}>
      <DropdownMenuItem label="Quick export" />
      <Submenu label="Export as">
        <DropdownMenuItem label="JSON" />
        <DropdownMenuItem label="CSV" />
      </Submenu>
    </DropdownMenu>
  );
}

function sphereValues(columns: number, rows: number, time: number): number[] {
  const values: number[] = [];
  const light = [-0.48, 0.62, 0.62];
  for (let y = 0; y < rows; y += 1) {
    const v = ((y + 0.5) / rows) * 2 - 1;
    for (let x = 0; x < columns; x += 1) {
      const u = ((x + 0.5) / columns) * 2 - 1;
      const radius = Math.hypot(u, v);
      if (radius > 1) {
        values.push(0);
        continue;
      }
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const nx = u;
      const ny = -v;
      const nz = z;
      const diff = Math.max(0, nx * light[0] + ny * light[1] + nz * light[2]);
      const rim = Math.pow(radius, 6) * (0.5 + 0.5 * Math.sin(time * 0.9 + x * 0.3));
      values.push(Math.min(1, 0.08 + diff * 0.62 + rim * 0.45));
    }
  }
  return values;
}

function AsciiPrimitiveDemo(props: {
  kind: "rule" | "grid" | "dither" | "dots" | "cursor" | "glyph";
}) {
  switch (props.kind) {
    case "rule":
      return (
        <DemoCard title="ASCII RULE">
          <AsciiRule label="SECTION" length={22} />
          <AsciiRule length={22} glyph="-" />
          <AsciiRule label="END" length={10} glyph="=" />
        </DemoCard>
      );
    case "grid":
      return (
        <DemoCard title="PIXEL GRID / 24 x 6">
          <PixelGrid columns={24} rows={6} glyph="." />
          <Muted>A fixed-cell decorative surface for dot-pixel texture.</Muted>
        </DemoCard>
      );
    case "dither":
      return (
        <DitherSurface pattern="dots" tone="accent" class="w-full">
          <View class="gap-2 p-6">
            <Text class="font-mono text-sm font-bold uppercase tracking-widest">DITHER SURFACE</Text>
            <Muted>Optional texture for summaries, callouts and terminal headers.</Muted>
          </View>
        </DitherSurface>
      );
    case "dots": {
      const columns = 36;
      const rows = 14;
      const dithered = sphereValues(columns, rows, 0);
      const plain: number[] = [];
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const value = dithered[y * columns + x];
          plain.push(Math.round(value * 4) / 4);
        }
      }
      return (
        <DemoCard title="DOT MATRIX / ORDERED DITHER">
          <View class="flex-col gap-4">
            <View class="gap-2">
              <Eyebrow>DITHERED / 4x4 BAYER</Eyebrow>
              <DotMatrix
                columns={columns}
                rows={rows}
                values={dithered}
                ramp="dots"
                accessibilityLabel="Dithered dot-matrix sphere"
              />
            </View>
            <View class="gap-2">
              <Eyebrow>QUANTIZED / NO DITHER</Eyebrow>
              <DotMatrix
                columns={columns}
                rows={rows}
                values={plain}
                ramp="ascii"
                dither={false}
                accessibilityLabel="Quantized ASCII sphere"
              />
            </View>
            <View class="flex-row flex-wrap gap-4">
              <View class="min-w-[220px] flex-1 gap-2 border-2 border-border bg-card p-3">
                <Eyebrow>REST / SINGLE FRAME</Eyebrow>
                <Text class="font-mono text-xs leading-relaxed">{`+----------+
|  REST    |
+----------+
  ##########`}</Text>
              </View>
              <View class="min-w-[220px] flex-1 gap-2 border-2 border-border bg-card p-3">
                <Eyebrow>RAISED / DOUBLE FRAME</Eyebrow>
                <Text class="font-mono text-xs leading-relaxed">{`+==========+
|  RAISED  |
+==========+
  ##########`}</Text>
              </View>
            </View>
            <Muted>
              Dot-matrix is a resolution choice: depth is shaded first, then an ordered threshold
              picks a printable-ASCII glyph. Weight carries elevation: a single frame rests, a double
              frame is raised, and a hard ASCII shadow sits below it.
            </Muted>
          </View>
        </DemoCard>
      );
    }
    case "cursor":
      return (
        <DemoCard title="CURSOR MODES">
          <View class="gap-4">
            <View class="flex-row items-center gap-3">
              <Cursor mode="block" blink />
              <Text class="font-mono text-xs">BLOCK / BLINK</Text>
            </View>
            <View class="flex-row items-center gap-3">
              <Cursor mode="underscore" />
              <Text class="font-mono text-xs">UNDERSCORE</Text>
            </View>
            <View class="flex-row items-center gap-3">
              <Cursor mode="bar" />
              <Text class="font-mono text-xs">BAR</Text>
            </View>
          </View>
        </DemoCard>
      );
    case "glyph":
      return (
        <DemoCard title="GLYPH ICONS">
          <View class="flex-row flex-wrap items-center gap-5">
            <GlyphIcon name="prompt" size="lg" tone="accent" />
            <GlyphIcon name="check" size="lg" />
            <GlyphIcon name="warning" size="lg" tone="danger" />
            <GlyphIcon name="arrowRight" size="lg" tone="muted" />
            <GlyphIcon name="box" size="lg" />
            <GlyphIcon name="dot" size="lg" />
          </View>
        </DemoCard>
      );
  }
}

function DisplayBasicDemo(props: { kind: string }) {
  switch (props.kind) {
    case "Alert":
      return (
        <DemoStack>
          <Alert title="System ready" tone="success">
            <Mono>All native modules loaded. Input loop is listening.</Mono>
          </Alert>
          <Alert title="Input required" tone="warning">
            <Mono>A command needs one more argument before it can run.</Mono>
          </Alert>
          <Alert title="Link down" tone="danger">
            <Mono>ERR 0x2F / retry after the next render cycle.</Mono>
          </Alert>
        </DemoStack>
      );
    case "AspectRatio":
      return (
        <View class="w-full max-w-[520px]">
          <AspectRatio ratio={16 / 9}>
            <View class="h-full w-full items-center justify-center border-2 border-foreground bg-muted">
              <Text class="font-mono text-2xl font-bold tracking-widest text-accent-foreground">16:9</Text>
            </View>
          </AspectRatio>
        </View>
      );
    case "Avatar":
      return (
        <View class="flex-row flex-wrap items-end gap-5">
          <Avatar label="CL" size="sm" />
          <Avatar label="AY" />
          <Avatar label="!!" tone="danger" size="lg" />
          <Avatar label="NS" tone="accent" size="lg" />
        </View>
      );
    case "Badge":
      return (
        <View class="flex-row flex-wrap items-center gap-4">
          <Badge label="new" variant="accent" />
          <Badge label="stable" />
          <Badge label="draft" variant="outline" />
          <Badge label="error" variant="danger" />
        </View>
      );
    case "Breadcrumb":
      return (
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
              <BreadcrumbPage label="breadcrumb" />
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      );
    case "Card":
      return (
        <Card eyebrow="MODULE / CORE" title="Native runtime" class="max-w-[560px]">
          <View class="gap-4">
            <Muted>One implementation renders through AppKit, Android, Win32 and the web runtime.</Muted>
            <View class="flex-row items-center gap-3">
              <Badge label="native" variant="accent" />
              <Button label="Inspect" variant="outline" size="sm" />
            </View>
          </View>
        </Card>
      );
    case "EmptyState":
      return (
        <EmptyState
          glyph="[ ]"
          title="No errors"
          description="The current run has no warnings or failed modules."
        >
          <Badge label="clean run" variant="accent" />
        </EmptyState>
      );
    case "Item":
      return (
        <ItemGroup>
          <Item>
            <ItemMedia>
              <GlyphIcon name="box" size="md" tone="accent" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle text="core runtime" />
              <ItemDescription text="native renderer / input / platform adapters" />
            </ItemContent>
            <ItemActions>
              <Badge label="running" variant="accent" />
            </ItemActions>
          </Item>
          <ItemSeparator />
          <Item selected>
            <ItemMedia>
              <GlyphIcon name="slash" size="md" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle text="ascii components" />
              <ItemDescription text="display / forms / navigation" />
            </ItemContent>
            <ItemActions>
              <Badge label="selected" />
            </ItemActions>
          </Item>
          <ItemSeparator />
          <Item disabled>
            <ItemMedia>
              <GlyphIcon name="dot" size="md" tone="muted" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle text="overlay batch" />
              <ItemDescription text="queued for the next review pass" />
            </ItemContent>
            <ItemActions>
              <Badge label="pending" variant="outline" />
            </ItemActions>
          </Item>
        </ItemGroup>
      );
    case "Kbd":
      return (
        <View class="gap-4">
          <View class="flex-row items-center gap-2">
            <Kbd label="CTRL" />
            <Text class="text-xs text-muted-foreground">+</Text>
            <Kbd label="K" />
          </View>
          <View class="flex-row items-center gap-2">
            <Kbd label="SHIFT" />
            <Text class="text-xs text-muted-foreground">+</Text>
            <Kbd label="ENTER" />
          </View>
        </View>
      );
    case "Label":
      return (
        <View class="max-w-[420px] gap-3">
          <Label label="PROJECT NAME" required />
          <Input defaultValue="nsh-ascii" accessibilityLabel="Project name" />
          <Label label="READ ONLY" disabled />
        </View>
      );
    case "Pagination":
      return (
        <Pagination
          page={page()}
          totalPages={12}
          accessibilityLabel="Data pages"
          onChange={(event) => page.set(event.page)}
        />
      );
    case "Progress":
      return (
        <DemoCard title={`BAR / ${progress()}%`}>
          <Progress value={progress()} accessibilityLabel="Build progress" />
          <View class="flex-row flex-wrap gap-2">
            <Button label="-10" size="sm" variant="outline" onPress={() => progress.update((v) => Math.max(0, v - 10))} />
            <Button label="+10" size="sm" variant="outline" onPress={() => progress.update((v) => Math.min(100, v + 10))} />
            <Button label="Reset" size="sm" variant="ascii" onPress={() => progress.set(0)} />
          </View>
        </DemoCard>
      );
    case "AsciiMeter":
      return (
        <DemoCard title="TEXT / 30 CELLS">
          <AsciiMeter value={progress()} width={30} accessibilityLabel="Build progress" />
          <Muted>Copyable, selectable and still announced as a progress bar.</Muted>
        </DemoCard>
      );
    case "Separator":
      return (
        <View class="gap-4">
          <Text class="font-mono text-xs">ABOVE</Text>
          <Separator />
          <Text class="font-mono text-xs">BELOW</Text>
        </View>
      );
    case "Skeleton":
      return (
        <DemoCard title="LOADING / 3 ROWS">
          <View class="gap-3">
            <Skeleton class="h-4 w-full" />
            <Skeleton class="h-4 w-4/5" />
            <Skeleton class="h-4 w-2/3" />
          </View>
        </DemoCard>
      );
    case "Spinner":
      return (
        <View class="flex-row flex-wrap items-center gap-5">
          <Spinner label="syncing" />
          <Spinner label="loading" size="sm" />
        </View>
      );
    case "Table":
      return (
        <Table accessibilityLabel="Build process table">
          <TableHeader>
            <TableRow>
              <TableHead text="ID" />
              <TableHead text="MODULE" />
              <TableHead text="STATE" />
              <TableHead text="PROGRESS" />
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>
                <Text class="font-mono text-xs font-bold text-accent-foreground">001</Text>
              </TableCell>
              <TableCell>
                <Text class="font-mono text-xs font-bold uppercase">core</Text>
              </TableCell>
              <TableCell>
                <Badge label="running" variant="outline" />
              </TableCell>
              <TableCell>
                <Progress value={82} accessibilityLabel="Core progress" />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Text class="font-mono text-xs font-bold text-accent-foreground">002</Text>
              </TableCell>
              <TableCell>
                <Text class="font-mono text-xs font-bold uppercase">ascii</Text>
              </TableCell>
              <TableCell>
                <Badge label="ready" variant="accent" />
              </TableCell>
              <TableCell>
                <Progress value={100} accessibilityLabel="ASCII progress" />
              </TableCell>
            </TableRow>
          </TableBody>
          <TableCaption>
            <Text class="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {"BUILD JOBS / UPDATED 12:04"}
            </Text>
          </TableCaption>
        </Table>
      );
    case "StatusLine":
      return (
        <DemoCard title="RUNTIME / STATUS">
          <StatusLine label="ENGINE" value="READY" tone="success" />
          <StatusLine label="INPUT" value="LISTENING" tone="active" />
          <StatusLine label="NETWORK" value="LOCAL ONLY" tone="muted" />
          <StatusLine label="QUEUE" value="03 JOBS" tone="warning" />
        </DemoCard>
      );
    default:
      return null;
  }
}

function ButtonGroupDemo() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <ButtonGroup accessibilityLabel="Document controls">
        <Button label="Back" variant="outline" size="sm" />
        <ButtonGroupSeparator />
        <Button label="Save" size="sm" />
        <ButtonGroupSeparator />
        <Button label="Run" variant="ascii" size="sm" />
      </ButtonGroup>
      <ButtonGroup accessibilityLabel="Format controls">
        <ButtonGroupText label="FMT" />
        <Button label="B" variant="outline" size="sm" />
        <Button label="I" variant="outline" size="sm" />
        <Button label="U" variant="outline" size="sm" />
      </ButtonGroup>
    </View>
  );
}

function ToggleDemo(props: { group: boolean }) {
  if (props.group) {
    return (
      <ToggleGroup type="multiple" value={toggleGroup()} onValueChange={(event) => toggleGroup.set(event.value)}>
        <ToggleGroupItem value="grid" label="Grid" />
        <ToggleGroupItem value="ascii" label="ASCII" />
        <ToggleGroupItem value="motion" label="Motion" />
      </ToggleGroup>
    );
  }
  return (
    <Toggle
      label="Compact mode"
      pressed={toggleOn()}
      onPressedChange={(event) => toggleOn.set(event.pressed)}
    />
  );
}

function FormDemo(props: { kind: string }) {
  switch (props.kind) {
    case "Checkbox":
      return (
        <View class="gap-4">
          <Checkbox
            label="Compile Rust components"
            checked={checkBuild()}
            onCheckedChange={(event) => checkBuild.set(event.checked)}
          />
          <Checkbox
            label="Generate TSX declarations"
            checked={checkAscii()}
            onCheckedChange={(event) => checkAscii.set(event.checked)}
          />
          <Checkbox
            label="Enable cursor blink"
            checked={checkMotion()}
            onCheckedChange={(event) => checkMotion.set(event.checked)}
          />
        </View>
      );
    case "Field":
      return (
        <View class="max-w-[560px] gap-5">
          <Field label="Summary" description="One sentence that survives a terminal width." required>
            <Input value={command()} placeholder="What changed?" onChange={(event) => command.set(event.value)} />
          </Field>
          <Field label="Notes" error={notes().length < 8 ? "Keep at least 8 characters." : null}>
            <Textarea value={notes()} placeholder="Add implementation notes" onChange={(event) => notes.set(event.value)} />
          </Field>
        </View>
      );
    case "Input":
      return (
        <View class="max-w-[560px] gap-3">
          <Input
            value={command()}
            placeholder="type a command"
            accessibilityLabel="Command"
            onChange={(event) => command.set(event.value)}
          />
          <Input
            defaultValue="missing target"
            invalid
            accessibilityLabel="Invalid command"
          />
          <Text class="font-mono text-xs text-muted-foreground">{`${command().length} chars`}</Text>
        </View>
      );
    case "InputGroup":
      return (
        <View class="max-w-[560px] gap-3">
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText label=">" />
            </InputGroupAddon>
            <InputGroupInput placeholder="filter components" accessibilityLabel="Search modules" />
            <InputGroupAddon align="inlineEnd">
              <InputGroupButton label="GO" variant="ascii" accessibilityLabel="Search" />
            </InputGroupAddon>
          </InputGroup>
        </View>
      );
    case "InputOtp":
      return (
        <View class="gap-3">
          <InputOtp
            length={6}
            groups={3}
            value={otp()}
            accessibilityLabel="Recovery code"
            onChange={(event) => otp.set(event.value)}
          />
          <Text class="font-mono text-xs text-muted-foreground">
            {otp().length === 6 ? "CODE / READY" : `${otp().length}/6 cells`}
          </Text>
        </View>
      );
    case "NativeSelect":
      return (
        <View class="max-w-[420px] gap-3">
          <NativeSelect
            value={nativeSelect()}
            options={[
              { value: "core", title: "core" },
              { value: "forms", title: "forms" },
              { value: "overlays", title: "overlays" },
            ]}
            accessibilityLabel="Target module"
            onChange={(event) => nativeSelect.set(event.value)}
          />
          <Text class="font-mono text-xs text-muted-foreground">{`SELECTED / ${nativeSelect()}`}</Text>
        </View>
      );
    case "RadioGroup":
      return (
        <RadioGroup
          value={radioChoice()}
          orientation="vertical"
          accessibilityLabel="Interface type"
          onValueChange={(event) => radioChoice.set(event.value)}
        >
          <View class="gap-3">
            <Radio value="pixel" label="Pixel terminal" />
            <Radio value="paper" label="Printed system" />
            <Radio value="game" label="8-bit console" />
          </View>
        </RadioGroup>
      );
    case "Slider":
      return (
        <View class="max-w-[560px] gap-3">
          <CodeLabel>{`SLIDER / ${slider()}`}</CodeLabel>
          <Slider
            value={slider()}
            min={0}
            max={100}
            step={4}
            accessibilityLabel="Density"
            onChange={(event) => {
              if (typeof event.value === "number") slider.set(event.value);
            }}
          />
        </View>
      );
    case "Switch":
      return (
        <Switch
          label="Cursor blink"
          checked={switchOn()}
          onCheckedChange={(event) => switchOn.set(event.checked)}
        />
      );
    case "Textarea":
      return (
        <View class="max-w-[560px]">
          <Textarea
            value={notes()}
            placeholder="Add implementation notes"
            onChange={(event) => notes.set(event.value)}
          />
        </View>
      );
    default:
      return null;
  }
}

function OverlayDemo(props: { kind: string }) {
  switch (props.kind) {
    case "Dialog":
      return (
        <Dialog trigger={<Button label="Open dialog" />}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle text="DIALOG / NATIVE MODAL" />
              <DialogDescription text="Focus stays inside until the layer closes." />
            </DialogHeader>
            <View class="gap-3">
              <Mono>{"> escape / backdrop / close button"}</Mono>
              <Mono>{"> native focus restoration"}</Mono>
            </View>
            <DialogFooter>
              <DialogClose button={<Button label="Close" variant="outline" size="sm" />} />
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
    case "AlertDialog":
      return (
        <AlertDialog trigger={<Button label="Delete build" variant="destructive" />}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle text="CONFIRM DELETE" />
              <AlertDialogDescription text="This action keeps the alert semantics of the platform." />
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel label="Cancel" />
              <AlertDialogAction label="Delete" variant="destructive" />
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      );
    case "Sheet":
      return (
        <Sheet trigger={<Button label="Open sheet" variant="outline" />}>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle text="SHEET / RIGHT" />
              <SheetDescription text="An edge surface with native focus and dismissal." />
            </SheetHeader>
            <View class="gap-2">
              <Mono>{"> inspector"}</Mono>
              <Mono>{"> settings"}</Mono>
            </View>
            <SheetFooter>
              <SheetClose button={<Button label="Close" size="sm" />} />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      );
    case "Drawer":
      return (
        <Drawer trigger={<Button label="Open drawer" variant="outline" />}>
          <DrawerContent direction="bottom">
            <DrawerHeader>
              <DrawerTitle text="DRAWER / BOTTOM" />
              <DrawerDescription text="Drag or press close to dismiss." />
            </DrawerHeader>
            <View class="gap-2">
              <Mono>{"> serial console"}</Mono>
              <Mono>{"> live metrics"}</Mono>
            </View>
            <DrawerFooter>
              <DrawerClose button={<Button label="Close" size="sm" />} />
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      );
    case "Popover":
      return (
        <Popover trigger={<Button label="Open popover" variant="outline" />}>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle text="POPOVER / ANCHORED" />
              <PopoverDescription text="A small floating surface without modal blocking." />
            </PopoverHeader>
            <Badge label="non-modal" variant="accent" />
          </PopoverContent>
        </Popover>
      );
    case "Tooltip":
      return (
        <Tooltip trigger={<Button label="Hover tooltip" variant="ghost" />}>
          <TooltipContent text="Short native hint" />
        </Tooltip>
      );
    case "HoverCard":
      return (
        <HoverCard trigger={<Button label="Hover card" variant="ghost" />}>
          <HoverCardContent>
            <HoverCardHeader>
              <HoverCardTitle text="RICH PREVIEW" />
              <HoverCardDescription text="Hover or focus to reveal a richer callout." />
            </HoverCardHeader>
          </HoverCardContent>
        </HoverCard>
      );
    case "Toast":
      return (
        <View class="w-full flex-col gap-3">
          <View class="flex-row flex-wrap items-center gap-2">
            <Button
              label="Show success"
              variant="ascii"
              size="sm"
              onPress={() => {
                showToast("BUILD COMPLETE", "The web bundle is ready.", "success");
              }}
            />
            <Button
              label="Show action"
              variant="outline"
              size="sm"
              onPress={() => {
                showToast(
                  "UPDATE AVAILABLE",
                  "Restart to apply the new runtime.",
                  "warning",
                  0,
                  "RESTART",
                  () => showToast("RESTARTED", "The new runtime is active.", "success"),
                );
              }}
            />
            <Button
              label="Dismiss all"
              variant="ghost"
              size="sm"
              onPress={() => {
                dismissAllToasts();
              }}
            />
            <Button
              label="Controlled toast"
              variant="outline"
              size="sm"
              onPress={() => toastDemoOpen.set(true)}
            />
          </View>
          <Mono>GLOBAL STORE / 4000MS / TIMER PAUSES WHILE THE STACK IS EXPANDED</Mono>
          {toastDemoOpen() ? (
            <ToastHost placement="bottomRight">
              <Toast
                title="CONTROLLED TOAST"
                description="This one is mounted explicitly by the app."
                tone="info"
                duration={4000}
                onTimeout={() => toastDemoOpen.set(false)}
                onClose={() => toastDemoOpen.set(false)}
              />
            </ToastHost>
          ) : null}
        </View>
      );
    default:
      return null;
  }
}

function MenuDemo(props: { kind: string }) {
  switch (props.kind) {
    case "DropdownMenu":
      return (
        <DropdownMenu trigger={<Button label="Actions" size="sm" />}>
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
      );
    case "ContextMenu":
      return (
        <ContextMenu trigger={<ContextMenuTrigger label="Right click / long press" />}>
          <ContextMenuLabel label="SELECTION" />
          <ContextMenuItem label="Copy" shortcut="CTRL+C" />
          <ContextMenuItem label="Inspect" shortcut="CTRL+I" />
          <ContextMenuCheckboxItem label="Word wrap" checked />
          <ContextMenuRadioItem label="Compact density" checked />
          <ContextMenuSeparator />
          <ContextMenuItem label="Delete" destructive />
        </ContextMenu>
      );
    case "Menubar":
      return (
        <View class="w-full flex-col gap-3">
        <Menubar accessibilityLabel="Application menu">
          <MenubarMenu
            label="File"
            onOpenChange={(event) => menuOpen.set(event.open)}
          >
            <MenubarLabel label="DOCUMENT" />
            <MenubarItem label="Open" shortcut="CTRL+O" onSelect={() => menuSelection.set("OPEN")} />
            <MenubarItem label="Save" shortcut="CTRL+S" onSelect={() => menuSelection.set("SAVE")} />
            <MenubarSeparator />
            <MenubarItem label="Close" />
          </MenubarMenu>
          <MenubarMenu label="View">
            <MenubarItem label="Zoom in" />
            <MenubarItem label="Zoom out" />
            <MenubarCheckboxItem label="Show grid" checked />
            <MenubarRadioItem label="Comfortable" checked />
            <MenubarSeparator />
            <MenubarItem label="Full screen">
              <MenubarShortcut keys="CTRL+F" />
            </MenubarItem>
          </MenubarMenu>
        </Menubar>
          <Text class="font-mono text-xs text-muted-foreground">
            {`MENU / ${menuOpen() ? "OPEN" : "CLOSED"} / ACTION / ${menuSelection()}`}
          </Text>
        </View>
      );
    case "ApplicationMenuBar":
      return (
        <View class="w-full flex-col gap-3">
          <ApplicationMenuBar />
          <View class="border-2 border-border bg-card p-4">
            <Text class="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
              FILE   EDIT   VIEW   WINDOW   HELP
            </Text>
            <Text class="mt-2 font-mono text-[10px] leading-4 text-muted-foreground">
              The platform's application menu is the source of truth. NSH draws this ASCII bar where the
              desktop does not provide one; macOS keeps its system menu bar.
            </Text>
          </View>
        </View>
      );
    case "Select":
      return (
        <View class="max-w-[420px] gap-3">
          <Select
            items={[
              { value: "core", title: "core" },
              { value: "forms", title: "forms" },
              { value: "overlays", title: "overlays" },
            ]}
            value={selectValue()}
            accessibilityLabel="Component family"
            onValueChange={(event) => selectValue.set(event.value ?? "")}
          />
          <Text class="font-mono text-xs text-muted-foreground">{`VALUE / ${selectValue()}`}</Text>
        </View>
      );
    case "Combobox":
      return (
        <View class="max-w-[420px] gap-3">
          <Combobox
            items={[
              { value: "core", title: "core" },
              { value: "forms", title: "forms" },
              { value: "overlays", title: "overlays" },
            ]}
            value={comboValue()}
            multiple
            empty="No matching family"
            accessibilityLabel="Families"
            onValueChange={(event) => comboValue.set(event.value)}
          />
          <Text class="font-mono text-xs text-muted-foreground">{`${comboValue().length} selected`}</Text>
        </View>
      );
    case "Command":
      return (
        <Command
          items={[
            { id: "run", label: "Run build", shortcut: "mod+r", group: "Build" },
            { id: "test", label: "Test components", shortcut: "mod+t", group: "Build" },
            { id: "docs", label: "Open docs", group: "Reference", keywords: ["manual"] },
          ]}
          placeholder="Search commands..."
          accessibilityLabel="Command palette"
        />
      );
    case "NavigationMenu":
      return (
        <View class="w-full flex-col gap-3">
          <NavigationMenu
            accessibilityLabel="Product sections"
            open={navigationOpen()}
            onOpenChange={(event) => navigationOpen.set(event.open)}
            onSelect={(event) => navigationSelection.set(event.id)}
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
          <Text class="font-mono text-xs text-muted-foreground">
            {`VIEWPORT / ${navigationOpen() ? "OPEN" : "CLOSED"} / SELECT / ${navigationSelection()}`}
          </Text>
        </View>
      );
    default:
      return null;
  }
}

function NavigationDemo(props: { kind: string }) {
  switch (props.kind) {
    case "Accordion":
      return (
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
        </Accordion>
      );
    case "Calendar":
      return (
        <Calendar
          mode="single"
          defaultSelected="2026-12-12"
          showOutsideDays
          previousAccessibilityLabel="Previous month"
          nextAccessibilityLabel="Next month"
          onSelect={(event) => lastCommand.set(String(event.value ?? ""))}
        />
      );
    case "Carousel":
      return (
        <Carousel accessibilityLabel="Release notes">
          <CarouselContent>
            <CarouselItem accessibilityLabel="Release notes one">
              <Card eyebrow="SLIDE / 01" title="Foundations">
                <Muted>Pixel primitives, dense controls and native form behavior.</Muted>
              </Card>
            </CarouselItem>
            <CarouselItem accessibilityLabel="Release notes two">
              <Card eyebrow="SLIDE / 02" title="Overlays">
                <Muted>Modal shells, popovers and transient feedback.</Muted>
              </Card>
            </CarouselItem>
            <CarouselItem accessibilityLabel="Release notes three">
              <Card eyebrow="SLIDE / 03" title="Data">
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
      );
    case "Collapsible":
      return (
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
      );
    case "Tabs":
      return (
        <Tabs value={tab()} onValueChange={(event) => tab.set(event.value)}>
          <TabsList accessibilityLabel="Component examples">
            <TabsTrigger value="tokens" label="Tokens" />
            <TabsTrigger value="surface" label="Surface" />
            <TabsTrigger value="behavior" label="Behavior" />
          </TabsList>
          <TabsContent value="tokens">
            <View class="flex-row flex-wrap gap-2">
              <Badge label="paper" variant="outline" />
              <Badge label="ink" />
              <Badge label="acid" variant="accent" />
              <Badge label="danger" variant="danger" />
            </View>
          </TabsContent>
          <TabsContent value="surface">
            <Mono>HARD EDGE / 02PX BORDER / 00PX RADIUS</Mono>
          </TabsContent>
          <TabsContent value="behavior">
            <StatusLine label="KEYBOARD" value="ARROW KEYS" tone="success" />
          </TabsContent>
        </Tabs>
      );
    case "Stepper":
      return (
        <View class="gap-5">
          <Stepper steps={["Plan", "Build", "Verify", "Ship"]} current={step()} />
          <View class="flex-row gap-2">
            <Button label="Back" size="sm" variant="outline" onPress={() => step.update((value) => Math.max(0, value - 1))} />
            <Button label="Advance" size="sm" onPress={() => step.update((value) => Math.min(4, value + 1))} />
          </View>
        </View>
      );
    case "Toolbar":
      return (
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
      );
    case "Resizable":
      return (
        <View class="h-[240px]">
          <ResizablePanelGroup orientation="horizontal" handleAccessibilityLabel="Resize panels">
            <ResizablePanel size={220} minSize={140}>
              <View class="h-full gap-2 border-2 border-border bg-card p-4">
                <Eyebrow>LEFT PANEL</Eyebrow>
                <Mono>{"> source tree"}</Mono>
              </View>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel size={260} minSize={140}>
              <View class="h-full gap-2 border-2 border-border bg-card p-4">
                <Eyebrow>RIGHT PANEL</Eyebrow>
                <Mono>{"> inspector"}</Mono>
              </View>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
      );
    case "ScrollArea":
      return (
        <ScrollArea class="h-[220px]">
          <View class="gap-2">
            {Array.from({ length: 14 }, (_, index) => (
              <Mono>{`> log row ${String(index + 1).padStart(2, "0")} / native scroll`}</Mono>
            ))}
          </View>
        </ScrollArea>
      );
    case "Sidebar":
      return (
        <Sidebar class="h-[300px] max-w-[320px]">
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
            <Text class="font-mono text-[10px] text-muted-foreground">BUILD 0001</Text>
          </SidebarFooter>
        </Sidebar>
      );
    default:
      return null;
  }
}

function EmojiPickerDemo() {
  const webEmoji = ["😀", "😄", "😎", "🤖", "👀", "🎉", "🚀", "👍", "❤️", "🔥", "🙏", "✅"];
  return (
    <View class="w-full max-w-[560px] gap-3">
      <View class="flex-row items-center justify-between gap-3">
        <Eyebrow>PICKER / GROUPS + RECENTS</Eyebrow>
        <Text class="font-mono text-xs font-bold uppercase">{`PICKED / ${pickedEmoji()}`}</Text>
      </View>
      <View class="relative">
        <EmojiPicker
          accessibilityLabel="Choose an emoji"
          placeholder="Search emoji"
          recent={["🎉", "🚀", "👀", "👍"]}
          class="flex h-[360px] w-full flex-col border-2 border-foreground bg-background"
          listClass="h-[260px]"
          itemClass="size-9 items-center justify-center border border-border hover:bg-accent focus:bg-accent"
          onSelect={(event) => pickedEmoji.set(event.emoji)}
        />
        <View class="absolute left-3 right-3 top-12 flex-col gap-2 bg-background p-2">
            <Text class="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              RECENT
            </Text>
            <View class="flex-row flex-wrap gap-1">
              {webEmoji.map((emoji) => (
                <View
                  class="size-9 items-center justify-center border border-border hover:bg-accent"
                  role="button"
                  accessibilityLabel={`Choose ${emoji}`}
                  onPress={() => pickedEmoji.set(emoji)}
                >
                  <Text class="text-center text-lg">{emoji}</Text>
                </View>
              ))}
            </View>
            <Text class="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              SMILEYS / PEOPLE
            </Text>
            <View class="flex-row flex-wrap gap-1">
              {webEmoji.slice(4).map((emoji) => (
                <View
                  class="size-9 items-center justify-center border border-border hover:bg-accent"
                  role="button"
                  accessibilityLabel={`Choose ${emoji}`}
                  onPress={() => pickedEmoji.set(emoji)}
                >
                  <Text class="text-center text-lg">{emoji}</Text>
                </View>
              ))}
            </View>
            <Text class="font-mono text-[9px] leading-relaxed text-muted-foreground">
              Web fallback grid; native NSH runtimes show the full searchable catalog.
            </Text>
        </View>
      </View>
    </View>
  );
}

function DataDemo(props: { kind: string }) {
  const chartConfig = [
    { key: "builds", label: "BUILDS", color: "chart-2", tone: "accent" as const },
    { key: "errors", label: "ERRORS", color: "destructive", tone: "danger" as const },
  ];
  const chartRows = [
    { builds: 3, errors: 0 },
    { builds: 5, errors: 1 },
    { builds: 4, errors: 0 },
    { builds: 8, errors: 2 },
    { builds: 6, errors: 0 },
    { builds: 10, errors: 1 },
    { builds: 9, errors: 0 },
    { builds: 12, errors: 0 },
  ];
  const sparklineSeries = [
    { label: "builds", values: [3, 5, 4, 8, 6, 10, 9, 12], tone: "accent" as const },
    { label: "errors", values: [0, 1, 0, 2, 0, 1, 0, 0], tone: "danger" as const },
  ];
  switch (props.kind) {
    case "Chart":
      return (
        <View class="w-full flex-col gap-3">
          <Chart
            config={chartConfig}
            data={chartRows}
            labels={["12:01", "12:02", "12:03", "12:04", "12:05", "12:06", "12:07", "12:08"]}
            xAxisLabels={["01", "02", "03", "04", "05", "06", "07", "08"]}
            xScale={{ type: "band", paddingInner: 0.1, paddingOuter: 0.05, groupPadding: 0.04 }}
            yScale={{ type: "linear", domain: [0, 12] }}
            grid={[0, 4, 8, 12]}
            legend
            accessibilityLabel="Build throughput and errors"
          >
            <ChartArea dataKey="builds" />
            <ChartLine dataKey="builds" dot />
            <ChartBar dataKey="errors" />
          </Chart>
          <View class="border-2 border-border bg-card p-3">
            <Text class="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              NATIVE MINI CHART / PLOT
            </Text>
            <Sparkline accessibilityLabel="Build throughput mini chart" series={sparklineSeries} />
          </View>
        </View>
      );
    case "Plot":
      return <PlotDemo />;
    case "ChartLegend":
      return <ChartLegend config={chartConfig} align="bottom" accessibilityLabel="Build series" />;
    case "ChartTooltip":
      return (
        <View class="max-w-[360px]">
          <ChartTooltip
            label="12:04"
            items={[
              { name: "BUILDS", value: 12, color: "chart-2", tone: "accent" },
              { name: "ERRORS", value: 0, color: "destructive", tone: "danger" },
            ]}
            indicator="dashed"
          />
        </View>
      );
    case "DataTable":
      return (
        <View class="w-full flex-col gap-3">
          <DataTable
            ref={(node) => {
              dataTableRef = node as unknown as typeof dataTableRef;
            }}
            accessibilityLabel="Component inventory"
            rowSelectable
            columnSelectable
            cellSelectable
            cellRangeSelectable
            resizableColumns
            movableColumns
            stripe
            selection={dataTableSelection()}
            sort={dataTableSort()}
            onSelectionChange={(event) => {
              dataTableSelection.set(event.selection);
              dataTableStatus.set(
                event.selection
                  ? `SELECT / row ${event.selection.row ?? "-"} / col ${event.selection.column ?? "-"}`
                  : "SELECT / none",
              );
            }}
            onSortChange={(event) => {
              dataTableSort.set(event.sort);
              dataTableStatus.set(
                event.sort ? `SORT / ${event.sort.key} ${event.sort.direction}` : "SORT / none",
              );
            }}
            onRowActivate={(event) => dataTableStatus.set(`ACTIVATE / row ${event.row}`)}
            groups={[
              [
                { label: "PACKAGE", span: 2 },
                { label: "VERIFICATION", span: 2 },
              ],
            ]}
            columns={[
              {
                key: "component",
                title: "COMPONENT",
                width: 180,
                minWidth: 120,
                fixed: "left",
                sortable: true,
              },
              { key: "family", title: "FAMILY", width: 130, sortable: true },
              { key: "state", title: "STATE", width: 120, selectable: false },
              { key: "coverage", title: "COVERAGE", width: 100, align: "end", grow: 1 },
            ]}
            data={[
              { component: "Button", family: "actions", state: "ready", coverage: "100%" },
              { component: "Dialog", family: "overlays", state: "ready", coverage: "100%" },
              { component: "DataTable", family: "data", state: "ready", coverage: "100%" },
              { component: "Sidebar", family: "layout", state: "ready", coverage: "100%" },
              { component: "Terminal", family: "workspace", state: "ready", coverage: "100%" },
              { component: "Chart", family: "data", state: "ready", coverage: "100%" },
            ]}
          />
          <View class="flex-row flex-wrap items-center gap-2 border-t-2 border-border pt-3">
            <Button
              label="Fit coverage"
              size="sm"
              variant="outline"
              onPress={() => {
                void dataTableRef?.fitColumn("coverage").then((width) => {
                  dataTableStatus.set(`FIT / coverage ${width}pt`);
                });
              }}
            />
            <Button
              label="Dump rows"
              size="sm"
              variant="outline"
              onPress={() => {
                void dataTableRef?.dump().then((dump) => {
                  dataTableStatus.set(
                    dump ? `DUMP / ${dump.headers.length} cols / ${dump.rows.length} rows` : "DUMP / none",
                  );
                });
              }}
            />
            <Button
              label="Scroll row 6"
              size="sm"
              variant="outline"
              onPress={() => dataTableRef?.scrollToRow(5, true)}
            />
            <Button
              label="Clear selection"
              size="sm"
              variant="ghost"
              onPress={() => dataTableSelection.set(null)}
            />
            <Text class="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {dataTableStatus()}
            </Text>
          </View>
        </View>
      );
    case "Tree":
      return (
        <View class="max-w-[420px]">
          <Tree
            accessibilityLabel="Project source tree"
            defaultExpanded={["src", "ui"]}
            defaultSelected="data"
            items={[
              {
                id: "src",
                label: "src",
                children: [
                  {
                    id: "ui",
                    label: "ui",
                    children: [
                      { id: "data", label: "data" },
                      { id: "display", label: "display" },
                    ],
                  },
                  { id: "lib", label: "lib.rs" },
                ],
              },
              { id: "docs", label: "docs" },
            ]}
          />
        </View>
      );
    default:
      return null;
  }
}

function ChatDemo(props: { kind: string }) {
  switch (props.kind) {
    case "Attachment":
      return (
        <View class="max-w-[520px] gap-3">
          <Attachment name="nsh-ascii-web.zip" meta="5.9 MB / application/zip" status="ready" />
          <Attachment name="build.log" meta="18 KB / text/plain" glyph="LOG" status="uploading" />
        </View>
      );
    case "Bubble":
      return (
        <Bubble direction="outgoing" tone="accent">
          <BubbleContent>
            <Text class="text-sm">Compiled and ready for review.</Text>
          </BubbleContent>
          <BubbleFooter>
            <Text>12:06 / sent</Text>
          </BubbleFooter>
        </Bubble>
      );
    case "Marker":
      return <Marker label="TODAY" time="12:04" rule />;
    case "Message":
      return (
        <Message direction="incoming">
          <MessageAvatar label="OP" />
          <MessageContent>
            <MessageHeader name="operator" time="12:04" />
            <Text class="text-sm">The web build is online. Native behavior is intact.</Text>
            <MessageFooter status="delivered" />
          </MessageContent>
        </Message>
      );
    case "MessageScroller":
      return (
        <MessageScroller accessibilityLabel="Build chat" class="h-[340px]">
          <View class="gap-4">
            <Direction direction="system">
              <Marker label="TODAY" time="12:04" rule />
            </Direction>
            <Message direction="incoming">
              <MessageAvatar label="OP" />
              <MessageContent>
                <MessageHeader name="operator" time="12:04" />
                <Text class="text-sm">The web build is online. Native behavior is intact.</Text>
                <MessageFooter status="delivered" />
              </MessageContent>
            </Message>
            <Message direction="outgoing">
              <MessageAvatar label="ME" accent />
              <MessageContent>
                <MessageHeader name="you" time="12:05" />
                <Text class="text-sm">Run the overlay and menu audit next.</Text>
                <MessageFooter status="read" />
              </MessageContent>
            </Message>
          </View>
        </MessageScroller>
      );
    case "Direction":
      return (
        <View class="gap-3">
          <Direction direction="system">
            <Mono>[ SYSTEM / TRANSCRIPT OPENED ]</Mono>
          </Direction>
          <Direction direction="incoming">
            <Mono>{"> incoming message"}</Mono>
          </Direction>
          <Direction direction="outgoing">
            <Mono>{"> outgoing message"}</Mono>
          </Direction>
        </View>
      );
    default:
      return null;
  }
}

function RecipeDemo(props: { kind: string }) {
  switch (props.kind) {
    case "TerminalWindow":
      return (
        <TerminalWindow
          title="nsh-ascii / build"
          status="RUNNING"
          prompt="> build --release"
          actions={<Badge label="live" variant="accent" />}
        >
          <View class="gap-2">
            <Mono>12:04:01 build native runtime ready</Mono>
            <Mono>12:04:02 build rust components linked</Mono>
            <Mono>12:04:03 emit tsx declarations generated</Mono>
          </View>
        </TerminalWindow>
      );
    case "BootSequence":
      return (
        <BootSequence
          progress={78}
          lines={[
            { label: "native", message: "runtime linked", state: "ok" },
            { label: "rust", message: "components compiled", state: "ok" },
            { label: "tsx", message: "declarations emitted", state: "active" },
            { label: "web", message: "waiting for assets", state: "warning" },
          ]}
        />
      );
    case "LogViewer":
      return (
        <LogViewer
          maxRows={8}
          entries={[
            { time: "12:04:01", level: "info", message: "native runtime ready" },
            { time: "12:04:02", level: "success", message: "rust components linked" },
            { time: "12:04:03", level: "debug", message: "tsx declarations emitted" },
            { time: "12:04:04", level: "warning", message: "docs screenshot missing" },
            { time: "12:04:05", level: "info", message: "gallery listening" },
          ]}
        />
      );
    case "ProcessTable":
      return (
        <ProcessTable
          rows={[
            { id: "001", name: "core", state: "running", progress: 82 },
            { id: "002", name: "ascii", state: "ready", progress: 100 },
            { id: "003", name: "forms", state: "review", progress: 64 },
            { id: "004", name: "overlay", state: "queued", progress: 12 },
          ]}
        />
      );
    case "StatusDashboard":
      return (
        <StatusDashboard
          eyebrow="SYSTEM / HEALTH"
          title="Runtime"
          progress={progress()}
          metrics={[
            { label: "CPU", value: "18%", tone: "success" },
            { label: "MEMORY", value: "64 MB", tone: "success" },
            { label: "QUEUE", value: "03", tone: "warning" },
            { label: "ERRORS", value: "00", tone: "muted" },
          ]}
        />
      );
    default:
      return null;
  }
}

function renderDemo(name: string) {
  switch (name) {
    case "AsciiRule":
      return <AsciiPrimitiveDemo kind="rule" />;
    case "PixelGrid":
      return <AsciiPrimitiveDemo kind="grid" />;
    case "DitherSurface":
      return <AsciiPrimitiveDemo kind="dither" />;
    case "DotMatrix":
      return <AsciiPrimitiveDemo kind="dots" />;
    case "Cursor":
      return <AsciiPrimitiveDemo kind="cursor" />;
    case "GlyphIcon":
      return <AsciiPrimitiveDemo kind="glyph" />;
    case "Button":
      return <ButtonDemo />;
    case "ButtonGroup":
      return <ButtonGroupDemo />;
    case "Toggle":
      return <ToggleDemo group={false} />;
    case "ToggleGroup":
      return <ToggleDemo group />;
    case "Link":
      return <LinkDemo />;
    case "Alert":
    case "AspectRatio":
    case "Avatar":
    case "AvatarGroup":
    case "Badge":
    case "Breadcrumb":
    case "Card":
    case "EmptyState":
    case "Item":
    case "Kbd":
    case "Label":
    case "Pagination":
    case "Progress":
    case "AsciiMeter":
    case "Separator":
    case "Skeleton":
    case "Spinner":
    case "Table":
    case "StatusLine":
      return name === "AvatarGroup" ? <AvatarGroupDemo /> : <DisplayBasicDemo kind={name} />;
    case "Checkbox":
    case "Field":
    case "Input":
    case "InputGroup":
    case "InputOtp":
    case "NativeSelect":
    case "RadioGroup":
    case "Slider":
    case "Switch":
    case "Textarea":
      return <FormDemo kind={name} />;
    case "NumberInput":
    case "DatePicker":
    case "TimeField":
    case "ColorPicker":
      return <NewFormDemo kind={name} />;
    case "Accordion":
    case "Calendar":
    case "Carousel":
    case "Collapsible":
    case "Tabs":
    case "Stepper":
    case "Toolbar":
    case "Resizable":
    case "ScrollArea":
    case "Sidebar":
      return <NavigationDemo kind={name} />;
    case "Scrollbar":
      return <ScrollbarDemo />;
    case "SplitView":
      return <SplitViewDemo />;
    case "NavStack":
      return <NavStackDemo />;
    case "NavPage":
      return <NavPageDemo />;
    case "TitleBar":
      return <TitleBarDemo />;
    case "Dialog":
    case "AlertDialog":
    case "Sheet":
    case "Drawer":
    case "Popover":
    case "Tooltip":
    case "HoverCard":
    case "Toast":
      return <OverlayDemo kind={name} />;
    case "DropdownMenu":
    case "ContextMenu":
    case "Menubar":
    case "ApplicationMenuBar":
    case "Select":
    case "Combobox":
    case "Command":
    case "NavigationMenu":
      return <MenuDemo kind={name} />;
    case "MenuButton":
      return <MenuButtonDemo />;
    case "Submenu":
      return <SubmenuDemo />;
    case "EmojiPicker":
      return <EmojiPickerDemo />;
    case "Chart":
    case "ChartLegend":
    case "ChartTooltip":
    case "Plot":
    case "DataTable":
    case "Tree":
      return name === "Plot" ? <PlotDemo /> : <DataDemo kind={name} />;
    case "Attachment":
    case "Bubble":
    case "Marker":
    case "Message":
    case "MessageScroller":
    case "Direction":
      return <ChatDemo kind={name} />;
    case "TerminalWindow":
    case "BootSequence":
    case "LogViewer":
    case "ProcessTable":
    case "StatusDashboard":
      return <RecipeDemo kind={name} />;
    case "DiffView":
    case "Editor":
    case "RichEditor":
    case "TextView":
    case "DockArea":
    case "Terminal":
      return <DocumentDemo kind={name} />;
    default:
      return <Muted>{`No demo registered for ${name}.`}</Muted>;
  }
}

export function ComponentDemo(props: { name: () => string }) {
  return <View class="gap-5">{() => renderDemo(props.name())}</View>;
}
