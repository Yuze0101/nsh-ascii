import { Text, View } from "nsh";
import {
  Alert,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AsciiMeter,
  AsciiRule,
  Badge,
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  Checkbox,
  Cursor,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  dismissAllToasts,
  DitherSurface,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  PixelIcon,
  Kbd,
  PixelGrid,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Progress,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  showToast,
  Toast,
  ToastHost,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  HoverCard,
  HoverCardContent,
  HoverCardDescription,
  HoverCardHeader,
  HoverCardTitle,
} from "nsh-ascii";
import {
  checkAscii,
  checkBuild,
  checkMotion,
  presses,
  progress,
  toastOpen,
  toggleGroup,
} from "../state";
import { Card, CodeLabel, Mono, Muted, Panel, Section } from "../ui";

export function Controls() {
  return (
    <View class="gap-10">
      <Section
        index="01"
        title="Buttons"
        description="Five visual treatments, three sizes and a visible press count."
      >
        <View class="flex-col gap-5">
          <View class="flex-row flex-wrap items-center gap-3">
            <Button label="Execute" onPress={() => presses.update((value) => value + 1)} />
            <Button label="Outline" variant="outline" />
            <Button label="Ghost" variant="ghost" />
            <Button label="Delete" variant="destructive" />
            <Button label="Open log" variant="ascii" onPress={() => presses.update((value) => value + 1)} />
          </View>
          <View class="flex-row flex-wrap items-center gap-3">
            <Button label="Small" size="sm" />
            <Button label="Medium" />
            <Button label="Large" size="lg" />
            <Button label="Disabled" disabled />
          </View>
          <View class="flex-row items-center gap-3 border-t border-border pt-4">
            <Text class="font-mono text-xs text-muted-foreground">Event counter</Text>
            <Text class="font-mono text-lg font-bold text-foreground">{String(presses()).padStart(2, "0")}</Text>
            <View class="flex-1" />
            <Badge label="controlled" variant="outline" />
          </View>
        </View>
      </Section>

      <Section
        index="02"
        title="Labels and keys"
        description="Compact labels keep short status text clear without extra chrome."
      >
        <View class="flex-row flex-wrap items-center gap-4">
          <Badge label="new" dot />
          <Badge label="stable" variant="secondary" />
          <Badge label="draft" variant="outline" />
          <Badge label="error" variant="destructive" />
          <View class="flex-row items-center gap-1">
            <Kbd label="CTRL" />
            <Text class="text-xs text-muted-foreground">+</Text>
            <Kbd label="K" />
          </View>
          <View class="flex-row items-center gap-1">
            <Kbd label="SHIFT" />
            <Text class="text-xs text-muted-foreground">+</Text>
            <Kbd label="ENTER" />
          </View>
        </View>
      </Section>

      <Section
        index="03"
        title="Selection"
        description="ASCII checkboxes keep native keyboard and screen-reader behavior."
      >
        <Panel title="CHECKLIST / BUILD">
          <View class="gap-3">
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
            <View class="mt-1 flex-row items-center gap-2 border-t border-border pt-3">
              <Badge label={checkBuild() && checkAscii() ? "ready" : "pending"} variant="accent" />
              <Text class="font-mono text-xs text-muted-foreground">
                {`${[checkBuild(), checkAscii(), checkMotion()].filter(Boolean).length}/3 checks`}
              </Text>
            </View>
          </View>
        </Panel>
      </Section>

      <Section
        index="04"
        title="Progress"
        description="Two readings of the same value: a solid pixel bar and a copyable ASCII meter."
      >
        <View class="flex-row flex-wrap gap-4">
          <Card class="min-w-[320px] flex-1">
            <CodeLabel>{`BAR / ${progress()}%`}</CodeLabel>
            <Progress value={progress()} accessibilityLabel="Build progress" />
            <View class="flex-row flex-wrap gap-2">
              <Button label="-10" size="sm" variant="outline" onPress={() => progress.update((v) => Math.max(0, v - 10))} />
              <Button label="+10" size="sm" variant="outline" onPress={() => progress.update((v) => Math.min(100, v + 10))} />
              <Button label="Reset" size="sm" variant="ascii" onPress={() => progress.set(0)} />
            </View>
          </Card>
          <Card class="min-w-[320px] flex-1">
            <CodeLabel>TEXT / 30 CELLS</CodeLabel>
            <AsciiMeter value={progress()} width={30} accessibilityLabel="Build progress" />
            <Muted>Copyable, selectable and still announced as a progress bar.</Muted>
          </Card>
        </View>
      </Section>

      <Section
        index="05"
        title="Feedback"
        description="Tone is carried by a border, a prefix and a color, never by color alone."
      >
        <View class="flex-row flex-wrap gap-4">
          <Alert title="System ready" tone="success" class="min-w-[300px] flex-1">
            <Mono>All native modules loaded. Input loop is listening.</Mono>
          </Alert>
          <Alert title="Input required" tone="warning" class="min-w-[300px] flex-1">
            <Mono>A command needs one more argument before it can run.</Mono>
          </Alert>
          <Alert title="Link down" tone="danger" class="min-w-[300px] flex-1">
            <Mono>ERR 0x2F / retry after the next render cycle.</Mono>
          </Alert>
        </View>
      </Section>

      <Section
        index="06"
        title="ASCII primitives"
        description="Rules, grids, dither and glyphs form the reusable surface vocabulary."
      >
        <View class="flex-row flex-wrap gap-4">
          <Card class="min-w-0 basis-full flex-[2] lg:basis-[360px]">
            <CodeLabel>RULE / GRID / GLYPHS</CodeLabel>
            <AsciiRule label="SECTION" length={18} />
            <View class="flex-row flex-wrap items-center gap-3">
              <PixelIcon name="terminal" size="md" tone="primary" />
              <PixelIcon name="check" size="md" />
              <PixelIcon name="warning-diamond" tone="danger" />
              <PixelIcon name="arrow-right" tone="muted" />
              <Cursor mode="block" blink />
            </View>
            <PixelGrid columns={28} rows={3} glyph="." />
          </Card>
          <DitherSurface pattern="dots" tone="accent" class="min-w-[260px] flex-1">
            <View class="gap-2 p-4">
              <Text class="font-mono text-xs font-bold">Dither surface</Text>
              <Text class="font-mono text-xs text-muted-foreground">
                Optional texture for callouts and terminal summaries.
              </Text>
            </View>
          </DitherSurface>
        </View>
      </Section>

      <Section
        index="07"
        title="Grouped actions"
        description="Adjacent controls read as one instrument cluster."
      >
        <View class="flex-row flex-wrap items-center gap-4">
          <ButtonGroup accessibilityLabel="Document controls">
            <Button label="Back" variant="outline" size="sm" />
            <Button label="Save" variant="outline" size="sm" />
            <Button label="Run" variant="outline" size="sm" />
          </ButtonGroup>
          <ButtonGroup accessibilityLabel="Format controls">
            <ButtonGroupText label="FMT" />
            <Button label="B" variant="outline" size="sm" />
            <Button label="I" variant="outline" size="sm" />
            <Button label="U" variant="outline" size="sm" />
          </ButtonGroup>
          <ButtonGroup accessibilityLabel="Split actions">
            <Button label="Copy" variant="secondary" size="sm" />
            <ButtonGroupSeparator />
            <Button label="Paste" variant="secondary" size="sm" />
          </ButtonGroup>
          <ToggleGroup
            type="multiple"
            value={toggleGroup()}
            onValueChange={(event) => toggleGroup.set(event.value)}
          >
            <ToggleGroupItem value="grid" icon="grid-2x2-2" label="Grid" />
            <ToggleGroupItem value="ascii" icon="terminal" label="ASCII" />
            <ToggleGroupItem value="motion" icon="play" label="Motion" />
          </ToggleGroup>
        </View>
      </Section>

      <Section
        index="08"
        title="Overlays"
        description="Modal layers, anchored popups, hints and notifications delegate behavior to nsh/base."
      >
        <View class="flex-row flex-wrap items-center gap-3">
          <Dialog trigger={<Button label="Open dialog" />}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle text="Dialog / native modal" />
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

          <AlertDialog trigger={<Button label="Delete build" variant="destructive" />}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle text="Confirm delete" />
                <AlertDialogDescription text="This action keeps the alert semantics of the platform." />
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel label="Cancel" />
                <AlertDialogAction label="Delete" variant="destructive" />
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Sheet trigger={<Button label="Open sheet" variant="outline" />}>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle text="Sheet / right" />
                <SheetDescription text="An edge surface with native focus and dismissal." />
              </SheetHeader>
              <View class="gap-2">
                <Mono>{"> inspector"}</Mono>
                <Mono>{"> settings"}</Mono>
                <Mono>{"> details"}</Mono>
              </View>
              <SheetFooter>
                <SheetClose button={<Button label="Close" size="sm" />} />
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Drawer trigger={<Button label="Open drawer" variant="outline" />}>
            <DrawerContent direction="bottom">
              <DrawerHeader>
                <DrawerTitle text="Drawer / bottom" />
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

          <Popover>
            <PopoverTrigger>
              <Button label="Open popover" variant="outline" />
            </PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle text="Popover / anchored" />
                <PopoverDescription text="A small floating surface without modal blocking." />
              </PopoverHeader>
              <Badge label="non-modal" variant="accent" />
            </PopoverContent>
          </Popover>

          <Tooltip trigger={<Button label="Hover tooltip" variant="ghost" />}>
            <TooltipContent text="Short native hint" />
          </Tooltip>

          <HoverCard trigger={<Button label="Hover card" variant="ghost" />}>
            <HoverCardContent>
              <HoverCardHeader>
                <HoverCardTitle text="Rich preview" />
                <HoverCardDescription text="Hover or focus to reveal a richer callout." />
              </HoverCardHeader>
            </HoverCardContent>
          </HoverCard>
        </View>
        <View class="flex-row flex-wrap items-center gap-2">
          <Button
            label="Show success toast"
            variant="ascii"
            size="sm"
            onPress={() => showToast("Build complete", "The web bundle is ready.", "success")}
          />
          <Button label="Dismiss all" variant="ghost" size="sm" onPress={() => dismissAllToasts()} />
        </View>
        {toastOpen() ? (
          <ToastHost placement="bottomRight">
            <Toast
              title="Build complete"
              description="The web bundle is ready."
              tone="success"
              duration={4000}
              onTimeout={() => toastOpen.set(false)}
              onClose={() => toastOpen.set(false)}
            />
          </ToastHost>
        ) : (
          <Button label="Show controlled toast" variant="outline" size="sm" onPress={() => toastOpen.set(true)} />
        )}
      </Section>
    </View>
  );
}

