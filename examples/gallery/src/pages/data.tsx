import { Text, View } from "nsh";
import {
  AsciiMeter,
  AspectRatio,
  Avatar,
  Badge,
  Button,
  Card as AsciiCard,
  Chart,
  ChartArea,
  ChartBar,
  ChartLegend,
  ChartLine,
  ChartTooltip,
  DataTable,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  PixelIcon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Pagination,
  Skeleton,
  Spinner,
  Sparkline,
  StatusLine,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tree,
} from "nsh-ascii";
import { page, progress } from "../state";
import { Card, CodeLabel, Eyebrow, Mono, Muted, Panel, Section } from "../ui";

const rows = [
  ["001", "core", "RUNNING", 82],
  ["002", "ascii", "READY", 100],
  ["003", "forms", "REVIEW", 64],
  ["004", "overlay", "QUEUED", 12],
  ["005", "docs", "QUEUED", 0],
];

export function Data() {
  return (
    <View class="gap-10">
      <Section
        index="01"
        title="Process table"
        description="Dense rows with fixed columns, strong headers and visible state."
      >
        <Table accessibilityLabel="Build process table">
          <TableHeader>
            <TableRow>
              <TableHead text="ID" />
              <TableHead text="Module" />
              <TableHead text="State" />
              <TableHead text="Progress" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow>
                <TableCell>
                  <Text class="font-mono text-xs font-bold text-foreground">{row[0]}</Text>
                </TableCell>
                <TableCell>
                  <Text class="font-mono text-xs font-bold">{row[1]}</Text>
                </TableCell>
                <TableCell>
                  <Badge label={String(row[2]).toLowerCase()} variant={row[2] === "READY" ? "accent" : "outline"} />
                </TableCell>
                <TableCell>
                  <AsciiMeter
                    value={Number(row[3])}
                    width={10}
                    accessibilityLabel={`${row[1]} progress`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section
        index="02"
        title="Meters"
        description="ASCII progress remains readable in logs, screenshots and plain text."
      >
        <View class="flex-row flex-wrap gap-4">
          <Card class="min-w-0 basis-full flex-1 lg:basis-[360px]">
            <CodeLabel>BUILD / TOTAL</CodeLabel>
            <AsciiMeter value={progress()} width={34} accessibilityLabel="Build progress" />
            <AsciiMeter value={100} width={34} accessibilityLabel="Tests progress" />
            <AsciiMeter value={28} width={34} accessibilityLabel="Docs progress" />
            <AsciiMeter value={0} width={34} accessibilityLabel="Deploy progress" />
          </Card>
          <Card class="min-w-[280px] flex-1">
            <Eyebrow>RUNTIME SNAPSHOT</Eyebrow>
            <View class="gap-3">
              <StatusLine label="CPU" value="18%" tone="success" />
              <StatusLine label="MEMORY" value="64 MB" tone="success" />
              <StatusLine label="QUEUE" value="03 JOBS" tone="active" />
              <StatusLine label="ERRORS" value="00" tone="muted" />
            </View>
          </Card>
        </View>
      </Section>

      <Section
        index="03"
        title="Log stream"
        description="Muted metadata, bright events and stable column rhythm."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="LOG / LIVE" class="min-w-0 basis-full flex-[2] lg:basis-[520px]">
            <View class="gap-2">
              <Text class="font-mono text-xs text-muted-foreground">12:04:01  build   compile core ................. OK</Text>
              <Text class="font-mono text-xs text-muted-foreground">12:04:02  build   compile ascii ................ OK</Text>
              <Text class="font-mono text-xs text-accent-foreground">12:04:03  emit    tsx declarations .............. OK</Text>
              <Text class="font-mono text-xs text-muted-foreground">12:04:04  test    controls ....................... 10/10</Text>
              <Text class="font-mono text-xs text-foreground">12:04:05  warn    docs / no screenshot baseline</Text>
              <Text class="font-mono text-xs text-muted-foreground">12:04:06  ready   gallery listening on localhost</Text>
              <Text class="font-mono text-xs text-accent-foreground">_</Text>
            </View>
          </Panel>
          <Card class="min-w-[240px] flex-1">
            <Eyebrow>EVENT MIX</Eyebrow>
            <View class="gap-2">
              <Mono>INFO ....... 12</Mono>
              <Mono>WARN ....... 01</Mono>
              <Mono>ERROR ...... 00</Mono>
              <Mono>DEBUG ...... 04</Mono>
            </View>
            <View class="h-px w-full bg-border" />
            <Muted>One line per event. No cards inside cards.</Muted>
          </Card>
        </View>
      </Section>

      <Section
        index="04"
        title="Structured rows"
        description="Item rows and fixed-ratio media keep dense data visually ordered."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="MODULES / ITEMS" class="min-w-0 basis-full flex-[2] lg:basis-[420px]">
            <ItemGroup>
              <Item>
                <ItemMedia>
                  <PixelIcon name="box" size="md" tone="primary" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle text="Core runtime" />
                  <ItemDescription text="native renderer / input / platform adapters" />
                </ItemContent>
                <ItemActions>
                  <Badge label="running" variant="accent" />
                </ItemActions>
              </Item>
              <ItemSeparator />
              <Item selected>
                <ItemMedia>
                  <PixelIcon name="code" size="md" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle text="ASCII components" />
                  <ItemDescription text="display / forms / navigation" />
                </ItemContent>
                <ItemActions>
                  <Badge label="selected" />
                </ItemActions>
              </Item>
              <ItemSeparator />
              <Item disabled>
                <ItemMedia>
                  <PixelIcon name="circle" size="md" tone="muted" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle text="Overlay batch" />
                  <ItemDescription text="in progress by the next agent wave" />
                </ItemContent>
                <ItemActions>
                  <Badge label="pending" variant="outline" />
                </ItemActions>
              </Item>
            </ItemGroup>
          </Panel>
          <Card class="min-w-[240px] flex-1">
            <CodeLabel>MEDIA / 4:3</CodeLabel>
            <AspectRatio ratio={4 / 3}>
              <View class="h-full w-full items-center justify-center border border-border bg-card">
                <Text class="font-mono text-2xl font-bold tracking-widest text-foreground">[4:3]</Text>
              </View>
            </AspectRatio>
          </Card>
        </View>
      </Section>

      <Section
        index="05"
        title="Pagination"
        description="One-based page controls with current, previous, next and ellipsis states."
      >
        <Pagination
          page={page()}
          totalPages={12}
          accessibilityLabel="Data pages"
          onChange={(event) => page.set(event.page)}
        />
      </Section>

      <Section
        index="06"
        title="Display kit"
        description="Cards, avatars, loading placeholders and empty states share the same pixel grid."
      >
        <View class="flex-row flex-wrap gap-4">
          <AsciiCard eyebrow="MODULE / CORE" title="Native runtime" class="min-w-[280px] flex-1">
            <View class="gap-4">
              <Text class="text-sm leading-relaxed text-muted-foreground">
                One implementation renders through AppKit, Android, Win32 and the web runtime.
              </Text>
              <View class="flex-row items-center gap-2">
                <Avatar fallback="CL" alt="Clara Lee" size="sm" />
                <Avatar fallback="AY" alt="Avery Yang" />
                <Avatar fallback="!!" alt="Pending member" size="lg" />
              </View>
              <View class="flex-row items-center gap-3">
                <Spinner label="syncing" size="sm" />
                <Badge label="native" variant="accent" />
              </View>
            </View>
          </AsciiCard>
          <Card class="min-w-[260px] flex-1">
            <Eyebrow>LOADING</Eyebrow>
            <View class="gap-2">
              <Skeleton class="h-3 w-full" />
              <Skeleton class="h-3 w-4/5" />
              <Skeleton class="h-3 w-2/3" />
            </View>
            <Muted>Placeholders keep the final rhythm before data arrives.</Muted>
          </Card>
          <Empty class="min-w-[280px] flex-1">
            <EmptyHeader>
              <EmptyMedia variant="icon" icon="check" />
              <EmptyTitle title="No errors" />
              <EmptyDescription description="The current run has no warnings or failed modules." />
            </EmptyHeader>
            <EmptyContent>
              <Badge label="clean run" variant="accent" />
            </EmptyContent>
          </Empty>
        </View>
      </Section>

      <Section
        index="07"
        title="Chart and hierarchy"
        description="Native Plot-backed charts and a native tree keep quantitative and nested data inspectable."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="THROUGHPUT / 24H" class="min-w-0 basis-full flex-1 lg:basis-[400px]">
            <Chart
              accessibilityLabel="Build throughput and errors"
              config={[
                { key: "builds", label: "BUILDS", color: "chart-2", tone: "accent" },
                { key: "errors", label: "ERRORS", color: "destructive", tone: "danger" },
              ]}
              data={[
                { builds: 3, errors: 0 },
                { builds: 5, errors: 1 },
                { builds: 4, errors: 0 },
                { builds: 8, errors: 2 },
                { builds: 6, errors: 0 },
                { builds: 10, errors: 1 },
                { builds: 9, errors: 0 },
                { builds: 12, errors: 0 },
              ]}
              labels={["01", "02", "03", "04", "05", "06", "07", "08"]}
              xAxisLabels={["01", "02", "03", "04", "05", "06", "07", "08"]}
              xScale={{ type: "band", paddingInner: 0.1, paddingOuter: 0.05, groupPadding: 0.04 }}
              yScale={{ type: "linear", domain: [0, 12] }}
              grid={[0, 4, 8, 12]}
              legend
            >
              <ChartArea dataKey="builds" />
              <ChartLine dataKey="builds" dot />
              <ChartBar dataKey="errors" />
            </Chart>
            <Sparkline
              accessibilityLabel="Build throughput mini chart"
              series={[
                { label: "builds", values: [3, 5, 4, 8, 6, 10, 9, 12], tone: "accent" },
                { label: "errors", values: [0, 1, 0, 2, 0, 1, 0, 0], tone: "danger" },
              ]}
            />
            <ChartLegend
              config={[
                { key: "builds", label: "BUILDS", color: "chart-2", tone: "accent" },
                { key: "errors", label: "ERRORS", color: "destructive", tone: "danger" },
              ]}
            />
          </Panel>
          <Card class="min-w-[240px]">
            <ChartTooltip
              label="12:04"
              items={[
                { name: "BUILDS", value: 12, color: "chart-2", tone: "accent" },
                { name: "ERRORS", value: 0, color: "destructive", tone: "danger" },
              ]}
              indicator="dashed"
            />
            <Muted>Chart tooltips are composition primitives for the chart container; Plot draws its own anchored tooltip.</Muted>
          </Card>
          <Panel title="SOURCE TREE" class="min-w-[260px] flex-1">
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
          </Panel>
        </View>
      </Section>

      <Section
        index="08"
        title="Data table"
        description="Native sorting and selection on a dense terminal grid."
      >
        <View class="w-full min-w-0 overflow-hidden border border-border bg-card">
          <DataTable
            class="w-full min-w-0"
            accessibilityLabel="Component inventory"
            rowSelectable
            horizontalScrollbar
            columns={[
              { key: "component", title: "Component", width: 190, minWidth: 140, fixed: "left", sortable: true },
              { key: "family", title: "Family", width: 130, sortable: true },
              { key: "state", title: "State", width: 120 },
              { key: "coverage", title: "Coverage", width: 100, align: "end", grow: 1 },
            ]}
            data={[
              { component: "Button", family: "actions", state: "ready", coverage: "100%" },
              { component: "Dialog", family: "overlays", state: "ready", coverage: "100%" },
              { component: "DataTable", family: "data", state: "ready", coverage: "100%" },
              { component: "Sidebar", family: "layout", state: "ready", coverage: "100%" },
            ]}
          />
        </View>
      </Section>
    </View>
  );
}

