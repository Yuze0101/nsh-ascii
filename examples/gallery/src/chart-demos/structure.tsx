import type { JSX } from "nsh";
import { signal, Text, token, View } from "nsh";
import {
  Arc,
  Bar,
  Button,
  Grid,
  Pie,
  Plot,
  PlotAxis,
  PlotLabel,
  Sankey,
  Treemap,
} from "nsh-ascii";

const MONO = "monospace";

const foreground = () => token("foreground");
const background = () => token("background");
const card = () => token("card");
const muted = () => token("muted-foreground");
const border = () => token("border");
const destructive = () => token("destructive");
const palette = () => [
  token("chart-1"),
  token("chart-2"),
  token("chart-3"),
  token("chart-4"),
  token("chart-5"),
];

const withAlpha = (color: string, opacity: number) => {
  const value = color.trim();
  const amount = Math.round(Math.max(0, Math.min(1, opacity)) * 255)
    .toString(16)
    .padStart(2, "0");
  if (/^#[0-9a-f]{6}$/i.test(value)) return `${value}${amount}`;
  if (/^#[0-9a-f]{8}$/i.test(value)) return `${value.slice(0, 7)}${amount}`;
  return value;
};

const axisStyle = () => ({
  fontFamily: MONO,
  fontSize: 10,
  color: muted(),
  fontVariant: "tabular-nums" as const,
});

const belowAxis = () => ({
  ...axisStyle(),
  lineHeight: 13,
  paddingTop: 8,
});

const fixed = (value: number, digits = 1) => value.toFixed(digits);
const count = (value: number) => Math.round(value).toLocaleString("en-US");
const signed = (value: number, digits = 1) =>
  `${value >= 0 ? "+" : "-"}${Math.abs(value).toFixed(digits)}`;
const signedPct = (value: number, digits = 2) => `${signed(value, digits)}%`;
const pct = (value: number, digits = 1) => `${fixed(value * 100, digits)}%`;

function bandAt(index: number, total: number, padding: { inner: number; outer: number }) {
  const step = 1 / (total - padding.inner + 2 * padding.outer);
  return {
    start: step * (padding.outer + index),
    width: step * (1 - padding.inner),
    step,
  };
}

function ChartCard(props: { title: string; note: string; children: JSX.Element }) {
  return (
    <View class="flex w-full min-w-0 flex-col gap-4 border-2 border-border bg-card p-4">
      <View class="flex w-full flex-col gap-1">
        <Text
          role="header"
          accessibilityLevel={3}
          class="font-mono text-sm font-bold uppercase tracking-[0.18em] text-foreground"
        >
          {props.title}
        </Text>
        <Text class="text-xs leading-relaxed text-muted-foreground">{props.note}</Text>
      </View>
      {props.children}
    </View>
  );
}

function Readout(props: {
  label: string;
  value: string;
  note: string;
  tone?: "default" | "accent" | "danger";
}) {
  const color =
    props.tone === "danger"
      ? destructive()
      : props.tone === "accent"
        ? token("accent-foreground")
        : foreground();
  return (
    <View class="flex w-full flex-col gap-1 border-t border-border pt-3">
      <Text class="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {props.label}
      </Text>
      <View class="flex w-full flex-row flex-wrap items-baseline gap-2">
        <Text
          style={{
            color,
            fontFamily: MONO,
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: -0.4,
            fontVariant: "tabular-nums",
          }}
        >
          {props.value}
        </Text>
        <Text class="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground">
          {props.note}
        </Text>
      </View>
    </View>
  );
}

function Figure(props: { label: string; value: string; tone?: "default" | "accent" | "danger" }) {
  const color =
    props.tone === "danger"
      ? destructive()
      : props.tone === "accent"
        ? token("accent-foreground")
        : foreground();
  return (
    <View class="min-w-[92px] flex-1 flex-col gap-1">
      <Text class="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
        {props.label}
      </Text>
      <Text
        style={{
          color,
          fontFamily: MONO,
          fontSize: 13,
          fontWeight: 500,
          fontVariant: "tabular-nums",
        }}
      >
        {props.value}
      </Text>
    </View>
  );
}

function Figures(props: { children: JSX.Element }) {
  return (
    <View class="flex w-full flex-row flex-wrap gap-3 border-t border-border pt-3">
      {props.children}
    </View>
  );
}

function Legend(props: { color: string; label: string; value?: string }) {
  return (
    <View class="flex flex-row items-center gap-2">
      <View style={{ width: 8, height: 8, backgroundColor: props.color }} />
      <Text class="text-xs text-foreground">{props.label}</Text>
      {props.value ? (
        <Text
          style={{
            color: foreground(),
            fontFamily: MONO,
            fontSize: 12,
            fontVariant: "tabular-nums",
          }}
        >
          {props.value}
        </Text>
      ) : null}
    </View>
  );
}

function ChoiceRow<T extends string>(props: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <View class="flex w-full flex-row flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
      <Text class="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {props.label}
      </Text>
      <View
        role="tablist"
        accessibilityLabel={props.label}
        class="flex flex-row flex-wrap items-center gap-1"
      >
        {props.options.map((option) => {
          const selected = option.value === props.value;
          return (
            <Button
              role="tab"
              label={option.label}
              size="sm"
              variant={selected ? "default" : "outline"}
              selected={selected}
              onPress={() => props.onChange(option.value)}
            />
          );
        })}
      </View>
    </View>
  );
}

const PERIODS = [
  { value: "now", label: "Now" },
  { value: "day", label: "24h peak" },
  { value: "week", label: "7d peak" },
] as const;

type Period = (typeof PERIODS)[number]["value"];

const RESOURCES: {
  name: string;
  color: () => string;
  unit: string;
  total: number;
  used: Record<Period, number>;
}[] = [
  {
    name: "Compute",
    color: () => palette()[0],
    unit: "vCPU",
    total: 64,
    used: { now: 38, day: 51, week: 59 },
  },
  {
    name: "Memory",
    color: () => palette()[2],
    unit: "GB",
    total: 256,
    used: { now: 141, day: 188, week: 214 },
  },
  {
    name: "Network",
    color: () => palette()[4],
    unit: "Gbps",
    total: 10,
    used: { now: 3.2, day: 7.4, week: 8.9 },
  },
];

const RINGS_SIZE = 232;
const RING_WIDTH = 12;
const RING_GAP = 7;

export function StructureCapacityRings() {
  const period = signal<Period>("now");
  const share = (resource: (typeof RESOURCES)[number]) =>
    resource.used[period()] / resource.total;
  const average = () =>
    RESOURCES.reduce((sum, resource) => sum + share(resource), 0) / RESOURCES.length;
  const outer = RINGS_SIZE / 2 - 4;
  const radii = RESOURCES.map((_, index) => {
    const outerRadius = outer - index * (RING_WIDTH + RING_GAP);
    return { outer: outerRadius, inner: outerRadius - RING_WIDTH };
  });

  return (
    <ChartCard
      title="Capacity"
      note="Rings of live load against each resource limit, with peak periods one click away."
    >
      <View class="flex w-full flex-col items-center gap-4 lg:flex-row lg:gap-6">
        <View
          class="relative flex shrink-0 items-center justify-center"
          style={{ width: RINGS_SIZE, height: RINGS_SIZE }}
        >
          <Plot
            data={RESOURCES}
            interactive={false}
            appearGeneration={period()}
            motion={{
              appear: { duration: 900, easing: "easeOut" },
              update: { duration: 650, easing: "easeInOut" },
            }}
            accessibilityLabel={`Capacity, ${
              PERIODS.find((option) => option.value === period())?.label ?? "Now"
            }: ${RESOURCES.map(
              (resource) => `${resource.name} ${fixed(share(resource) * 100, 0)}%`,
            ).join(", ")}`}
            style={{ width: RINGS_SIZE, height: RINGS_SIZE }}
          >
            {RESOURCES.map((resource, index) => (
              <Arc
                innerRadius={radii[index].inner}
                outerRadius={radii[index].outer}
                style={{ fill: withAlpha(resource.color(), 0.14) }}
              />
            ))}
            {RESOURCES.map((resource, index) => (
              <Arc
                innerRadius={radii[index].inner}
                outerRadius={radii[index].outer}
                endAngle={share(resource) * 2 * Math.PI}
                cornerRadius={RING_WIDTH / 2}
                style={{ fill: resource.color() }}
              />
            ))}
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                pointerEvents: "none",
              }}
            >
              <Text
                style={{
                  color: foreground(),
                  fontFamily: MONO,
                  fontSize: 23,
                  fontWeight: 600,
                  letterSpacing: -0.5,
                  fontVariant: "tabular-nums",
                }}
              >
                {`${fixed(average() * 100, 0)}%`}
              </Text>
              <Text class="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                AVG LOAD
              </Text>
            </View>
          </Plot>
        </View>

        <View class="flex w-full min-w-0 flex-1 flex-col justify-center gap-3">
          {RESOURCES.map((resource) => (
            <View class="flex w-full flex-col gap-1">
              <View class="flex w-full flex-row items-center gap-2">
                <View style={{ width: 8, height: 8, backgroundColor: resource.color() }} />
                <Text class="min-w-0 flex-1 text-sm text-foreground">{resource.name}</Text>
                <Text
                  style={{
                    color: foreground(),
                    fontFamily: MONO,
                    fontSize: 14,
                    fontWeight: 600,
                    fontVariant: "tabular-nums",
                  }}
                >
                  {`${fixed(share(resource) * 100, 0)}%`}
                </Text>
              </View>
              <Text style={{ ...axisStyle(), marginLeft: 16 }}>
                {`${resource.used[period()]} / ${resource.total} ${resource.unit}`}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Readout
        label="Average utilization"
        value={`${fixed(average() * 100, 0)}%`}
        note={`Across ${RESOURCES.length} resource pools / ${
          PERIODS.find((option) => option.value === period())?.label ?? "Now"
        }.`}
        tone="accent"
      />
      <ChoiceRow label="Period" value={period()} options={PERIODS} onChange={period.set} />
    </ChartCard>
  );
}

const REGIONS = [
  { name: "North America", revenue: 482 },
  { name: "EMEA", revenue: 312 },
  { name: "APAC", revenue: 268 },
  { name: "Latin America", revenue: 104 },
  { name: "Other", revenue: 74 },
];

const REVENUE_TOTAL = REGIONS.reduce((sum, region) => sum + region.revenue, 0);
const money = (value: number) =>
  value >= 1000 ? `$${fixed(value / 1000, 2)}M` : `$${value}k`;
const portion = (value: number) => `${fixed((value / REVENUE_TOTAL) * 100, 1)}%`;
const wholeShare = (value: number) =>
  `${Math.round((value / REVENUE_TOTAL) * 100)}%`;
const REVENUE_RING = 260;
const PIE_START = Math.PI / 2 - (2 * Math.PI * (REVENUE_TOTAL - 89)) / REVENUE_TOTAL;

export function StructureRevenueShare() {
  const hover = signal<number | null>(null);
  const donut = signal(true);
  const shown = () => (hover() == null ? undefined : REGIONS[hover()!]);

  return (
    <ChartCard
      title="Revenue by region"
      note="A share ring becomes a labeled pie, with every slice readable by pointer or keyboard."
    >
      <Readout
        label={shown()?.name ?? "Quarter revenue"}
        value={money(shown()?.revenue ?? REVENUE_TOTAL)}
        note={
          shown()
            ? `${portion(shown()!.revenue)} of total revenue`
            : `${REGIONS.length} regions / donut and pie views`
        }
        tone="accent"
      />

      <View class="flex w-full flex-col items-center gap-4 lg:flex-row lg:gap-6">
        <View
          class="relative flex shrink-0 items-center justify-center"
          style={{ width: REVENUE_RING, height: REVENUE_RING }}
        >
          <Plot
            data={REGIONS}
            accessibilityLabel={`Revenue by region, ${money(
              REVENUE_TOTAL,
            )} in all; largest North America at ${portion(482)}`}
            accessibilityValue={{
              text: shown()
                ? `${shown()!.name}: ${money(shown()!.revenue)}, ${portion(
                    shown()!.revenue,
                  )}`
                : `${money(REVENUE_TOTAL)} total`,
            }}
            appearGeneration={1}
            motion={{
              appear: { duration: 850, easing: "easeOut" },
              update: { duration: 500, easing: "easeInOut" },
              enter: { duration: 120 },
              exit: { duration: 180 },
              pointer: { stiffness: 420, damping: 40 },
            }}
            colorScale={{
              type: "ordinal",
              domain: REGIONS.map((region) => region.name),
              range: palette(),
            }}
            onHoverChange={({ index }) => hover.set(index)}
            focusVisibleStyle={{
              outlineWidth: 2,
              outlineColor: token("ring"),
              outlineStyle: "solid",
              outlineOffset: 3,
              borderRadius: REVENUE_RING / 2,
            }}
            style={{ width: REVENUE_RING, height: REVENUE_RING }}
          >
            <Pie
              value="revenue"
              startAngle={PIE_START}
              endAngle={PIE_START + 2 * Math.PI}
              innerRadius={donut() ? "54%" : 0}
              outerRadius={donut() ? "88%" : "62%"}
              padAngle={0.025}
              cornerRadius={3}
              color="name"
              hoverLift={5}
              hoverDim={0.62}
              label={donut() ? undefined : (region: (typeof REGIONS)[number]) => wholeShare(region.revenue)}
              labelGap={9}
              labelStyle={{
                color: muted(),
                fontFamily: MONO,
                fontSize: 10,
                fontVariant: "tabular-nums",
              }}
              labelLineClass={(_, index) => `stroke-chart-${(index % 5) + 1}`}
              labelLineStyle={{ strokeWidth: 1 }}
            />
            {donut() ? (
              <View
                class="transition-opacity duration-300 motion-reduce:transition-none"
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  right: 0,
                  bottom: 0,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  pointerEvents: "none",
                }}
              >
                <Text class="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {(shown()?.name ?? "TOTAL").toUpperCase()}
                </Text>
                <Text
                  style={{
                    color: foreground(),
                    fontFamily: MONO,
                    fontSize: 20,
                    fontWeight: 600,
                    letterSpacing: -0.4,
                    fontVariant: "tabular-nums",
                  }}
                >
                  {money(shown()?.revenue ?? REVENUE_TOTAL)}
                </Text>
              </View>
            ) : null}
          </Plot>
        </View>

        <View class="flex w-full min-w-0 flex-1 flex-col gap-1">
          {REGIONS.map((region, index) => {
            const active = hover() === index;
            return (
              <View
                class="flex w-full flex-row items-center gap-2 px-2 py-1.5 transition-opacity duration-150 motion-reduce:transition-none"
                style={{
                  backgroundColor: active ? withAlpha(foreground(), 0.06) : undefined,
                  opacity: hover() == null || active ? 1 : 0.48,
                }}
              >
                <View style={{ width: 8, height: 8, backgroundColor: palette()[index] }} />
                <Text
                  class="min-w-0 flex-1 text-xs text-foreground"
                  style={{ numberOfLines: 1 }}
                >
                  {region.name}
                </Text>
                <Text
                  style={{
                    color: foreground(),
                    fontFamily: MONO,
                    fontSize: 12,
                    fontVariant: "tabular-nums",
                  }}
                >
                  {money(region.revenue)}
                </Text>
                <Text
                  style={{
                    color: muted(),
                    fontFamily: MONO,
                    fontSize: 11,
                    fontVariant: "tabular-nums",
                    width: 46,
                    textAlign: "right",
                  }}
                >
                  {portion(region.revenue)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <ChoiceRow
        label="Shape"
        value={donut() ? "donut" : "pie"}
        options={[
          { value: "donut", label: "Donut" },
          { value: "pie", label: "Pie" },
        ]}
        onChange={(value) => {
          donut.set(value === "donut");
          hover.set(null);
        }}
      />
    </ChartCard>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];
const SALES = [
  [42, 31],
  [51, 28],
  [48, 36],
  [63, 33],
  [58, 40],
  [71, 38],
  [66, 44],
].map(([online, store], index) => ({ month: MONTHS[index], online, store }));

type Sale = (typeof SALES)[number];

const salesTotal = (sale: Sale) => sale.online + sale.store;
const salesLabelStyle = () => ({
  color: muted(),
  fontFamily: MONO,
  fontSize: 10,
  fontVariant: "tabular-nums" as const,
  paddingBottom: 3,
});

export function StructureSalesBars() {
  const mode = signal<"grouped" | "stacked">("grouped");
  const hover = signal<number | null>(null);
  const stacked = () => mode() === "stacked";
  const shown = () => SALES[hover() ?? SALES.length - 1];
  const tip = { topLeft: 3, topRight: 3 };
  const highest = SALES.reduce((largest, sale) =>
    salesTotal(sale) > salesTotal(largest) ? sale : largest,
  );

  return (
    <ChartCard
      title="Sales"
      note="Seven months of online and in-store sales, side by side or stacked, with month-level hover."
    >
      <Readout
        label={shown().month}
        value={`${salesTotal(shown())}k`}
        note={
          hover() == null
            ? `${shown().month}, the latest month`
            : `${shown().online}k online + ${shown().store}k in store`
        }
        tone="accent"
      />
      <View class="flex w-full flex-row flex-wrap items-center gap-4">
        <Legend
          color={palette()[0]}
          label="Online"
          value={`${shown().online}k`}
        />
        <Legend
          color={palette()[2]}
          label="In store"
          value={`${shown().store}k`}
        />
      </View>

      <View class="w-full min-w-0">
        <Plot
          data={SALES}
          xScale={{
            type: "band",
            paddingInner: 0.3,
            paddingOuter: 0.15,
            maxBandWidth: 58,
            groupPadding: 0.12,
          }}
          yScale={{ type: "linear", domain: [0, 130] }}
          appearGeneration={stacked() ? 2 : 1}
          motion={{
            appear: { duration: 600, easing: "easeOut" },
            enter: { duration: 150 },
            exit: { duration: 150 },
            pointer: { stiffness: 320, damping: 32 },
          }}
          accessibilityLabel={`Sales per month, online and in store, highest in ${highest.month}`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `${shown().month}, ${shown().online}k online, ${shown().store}k in store`,
          }}
          crossLineClass="h-full w-full"
          crossLineStyle={{ backgroundColor: withAlpha(foreground(), 0.045) }}
          onHoverChange={({ index }) => hover.set(index)}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: token("ring"),
            outlineStyle: "solid",
            outlineOffset: 3,
          }}
          class="h-[210px] w-full"
          style={{ marginRight: 40, marginBottom: 24 }}
        >
          <Grid y={[40, 80, 120]} style={{ stroke: border(), strokeWidth: 1 }} />
          <Grid y={[0]} style={{ stroke: foreground(), strokeWidth: 1 }} />
          <Bar
            value="online"
            stack={stacked() ? "sales" : undefined}
            cornerRadii={stacked() ? 0 : tip}
            stagger={0.4}
            inactiveOpacity={0.45}
            label={stacked() ? undefined : "online"}
            labelStyle={salesLabelStyle()}
            style={{ fill: palette()[0] }}
          />
          <Bar
            value="store"
            stack={stacked() ? "sales" : undefined}
            cornerRadii={tip}
            stagger={0.4}
            inactiveOpacity={0.45}
            label={stacked() ? (sale: Sale) => String(salesTotal(sale)) : "store"}
            labelStyle={salesLabelStyle()}
            style={{ fill: palette()[2] }}
          />
          <PlotAxis
            placement="right"
            tickValues={[0, 40, 80, 120]}
            format={(value) => `${value}k`}
            labelStyle={{
              ...axisStyle(),
              width: 40,
              paddingLeft: 8,
              textAlign: "right",
            }}
          />
          <PlotAxis
            format={(value) => MONTHS[Math.round(value)] ?? ""}
            labelStyle={belowAxis()}
          />
        </Plot>
      </View>

      <Readout
        label="Channel mix"
        value={`${Math.round((shown().online / salesTotal(shown())) * 100)}% online`}
        note={`${shown().month} total ${salesTotal(shown())}k / online ${
          shown().online
        }k / in store ${shown().store}k`}
      />
      <ChoiceRow
        label="Bar layout"
        value={mode()}
        options={[
          { value: "grouped", label: "Side by side" },
          { value: "stacked", label: "Stacked" },
        ]}
        onChange={mode.set}
      />
    </ChartCard>
  );
}

const BRIDGE_QUARTERS = [
  { value: "1Q26", label: "1Q26" },
  { value: "2Q26", label: "2Q26" },
  { value: "3Q26", label: "3Q26" },
  { value: "4Q26", label: "4Q26" },
] as const;

type BridgeQuarter = (typeof BRIDGE_QUARTERS)[number]["value"];

const STATEMENTS: Record<BridgeQuarter, number[]> = {
  "1Q26": [118.4, -46.2, -19.8, -24.1, 2.6, -7.4],
  "2Q26": [126.9, -48.5, -20.6, -25.3, 1.8, -8.1],
  "3Q26": [131.2, -52.9, -21.9, -26.0, -1.4, -6.6],
  "4Q26": [142.7, -54.1, -22.8, -27.4, 3.9, -9.2],
};

type StepKind = "total" | "increase" | "decrease";
type BridgeStep = {
  name: string;
  short: string;
  kind: StepKind;
  start: number;
  end: number;
};

function bridgeSteps(quarter: BridgeQuarter): BridgeStep[] {
  const [revenue, cost, research, selling, other, tax] = STATEMENTS[quarter];
  const steps: BridgeStep[] = [];
  let level = 0;
  const total = (name: string, short: string) =>
    steps.push({ name, short, kind: "total", start: 0, end: level });
  const line = (name: string, short: string, value: number) => {
    const end = Math.round((level + value) * 10) / 10;
    steps.push({
      name,
      short,
      kind: value >= 0 ? "increase" : "decrease",
      start: level,
      end,
    });
    level = end;
  };

  level = revenue;
  total("Revenue", "Rev");
  line("Cost of sales", "COGS", cost);
  total("Gross profit", "Gross");
  line("R&D", "R&D", research);
  line("SG&A", "SG&A", selling);
  line(other >= 0 ? "Other income" : "Other loss", "Other", other);
  line("Tax", "Tax", tax);
  total("Net profit", "Net");
  return steps;
}

const BRIDGE_PAD = { inner: 0.32, outer: 0.16 };
const BRIDGE_TOP = 160;
const BRIDGE_HEIGHT = 218;
const BRIDGE_CONNECTORS = [0, 1, 2, 3, 4, 5, 6];
const millions = (value: number) => `$${fixed(value, 1)}M`;
const signedMillions = (value: number) =>
  `${value >= 0 ? "+" : "-"}$${fixed(Math.abs(value), 1)}M`;
const bridgeAmount = (step: BridgeStep) =>
  step.kind === "total" ? step.end : step.end - step.start;
const bridgeLabelStyle = () => ({
  color: muted(),
  fontFamily: MONO,
  fontSize: 10,
  fontVariant: "tabular-nums" as const,
  paddingVertical: 3,
});

export function StructureProfitBridge() {
  const quarter = signal<BridgeQuarter>("4Q26");
  const hover = signal<number | null>(null);
  const plotWidth = signal(0);
  const steps = () => bridgeSteps(quarter());
  const revenue = () => steps()[0].end;
  const net = () => steps()[steps().length - 1].end;
  const operating = () => steps()[4].end;
  const margin = (value: number) => `${fixed((value / revenue()) * 100, 1)}%`;
  const shown = () => (hover() == null ? undefined : steps()[hover()!]);
  const gap = () => {
    const band = bandAt(0, BRIDGE_CONNECTORS.length + 1, BRIDGE_PAD);
    return Math.max(0, (band.step - band.width) * Math.max(0, plotWidth() - 44));
  };
  const toneFor = (step: BridgeStep) =>
    step.kind === "increase" ? "accent" : step.kind === "decrease" ? "danger" : "default";
  const valueFor = (step?: BridgeStep) =>
    step
      ? step.kind === "total"
        ? millions(step.end)
        : signedMillions(bridgeAmount(step))
      : millions(net());
  const noteFor = (step?: BridgeStep) =>
    step
      ? `${margin(Math.abs(bridgeAmount(step)))} of revenue`
      : `${margin(net())} net margin`;

  return (
    <ChartCard
      title="Profit bridge"
      note="Revenue walks down the income statement to net profit through signed gains, costs and totals."
    >
      <Readout
        label={shown()?.name ?? "Net profit"}
        value={valueFor(shown())}
        note={noteFor(shown())}
        tone={shown() ? toneFor(shown()!) : "default"}
      />
      <View class="flex w-full flex-row flex-wrap items-center gap-4">
        <Legend color={palette()[2]} label="Total" />
        <Legend color={token("chart-1")} label="Adds" />
        <Legend color={destructive()} label="Takes" />
      </View>

      <View
        class="w-full min-w-0"
        onLayout={({ bounds }) => plotWidth.set(bounds.size.width)}
      >
        <Plot
          data={steps()}
          xScale={{
            type: "band",
            paddingInner: BRIDGE_PAD.inner,
            paddingOuter: BRIDGE_PAD.outer,
          }}
          yScale={{ type: "linear", domain: [0, BRIDGE_TOP] }}
          colorScale={{
            type: "ordinal",
            domain: ["total", "increase", "decrease"],
            range: [palette()[2], token("chart-1"), destructive()],
          }}
          appearGeneration={1}
          motion={{
            appear: { duration: 900, easing: "easeOut" },
            update: { duration: 550, easing: "easeInOut" },
            enter: { duration: 150 },
            exit: { duration: 150 },
            pointer: { stiffness: 320, damping: 32 },
          }}
          accessibilityLabel={`Profit bridge, ${quarter()}: ${millions(
            revenue(),
          )} revenue to ${millions(net())} net profit, a net margin of ${margin(net())}`}
          accessibilityValue={{
            text: shown()
              ? `${shown()!.name}: ${valueFor(shown())}, ${noteFor(shown())}`
              : undefined,
          }}
          crossLineClass="h-full w-full"
          crossLineStyle={{
            backgroundColor: withAlpha(foreground(), 0.045),
            borderRadius: 4,
          }}
          onHoverChange={({ index }) => hover.set(index)}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: token("ring"),
            outlineStyle: "solid",
            outlineOffset: 3,
          }}
          class="w-full"
          style={{ height: BRIDGE_HEIGHT, marginRight: 44, marginBottom: 24 }}
        >
          <Grid y={[40, 80, 120]} style={{ stroke: border(), strokeWidth: 1 }} />
          <PlotLabel
            texts={BRIDGE_CONNECTORS.map((index) => ({
              text: "",
              x: index + (1 - BRIDGE_PAD.inner) / 2,
              y: steps()[index].end,
              style: {
                width: gap(),
                height: 0,
                borderTopWidth: 1,
                borderStyle: "dashed",
                borderColor: withAlpha(foreground(), 0.3),
              },
            }))}
          />
          <Grid y={[0]} style={{ stroke: foreground(), strokeWidth: 1 }} />
          <Bar
            value="end"
            base="start"
            color="kind"
            cornerRadii={2}
            stagger={0.5}
            inactiveOpacity={0.4}
            label={(step: BridgeStep) =>
              step.kind === "total"
                ? fixed(step.end, 1)
                : signed(step.end - step.start, 1)
            }
            labelStyle={bridgeLabelStyle()}
          />
          <PlotAxis
            placement="right"
            tickValues={[0, 40, 80, 120]}
            format={(value) => `${value}`}
            labelStyle={{
              ...axisStyle(),
              width: 44,
              paddingLeft: 8,
              textAlign: "right",
            }}
          />
          <PlotAxis
            format={(value) => steps()[Math.round(value)]?.short ?? ""}
            labelStyle={belowAxis()}
          />
        </Plot>
      </View>

      <Figures>
        <Figure label="Revenue" value={millions(revenue())} />
        <Figure label="Gross" value={margin(steps()[2].end)} />
        <Figure label="Operating" value={margin(operating())} />
        <Figure label="Net" value={margin(net())} tone="accent" />
      </Figures>
      <ChoiceRow
        label="Quarter"
        value={quarter()}
        options={BRIDGE_QUARTERS}
        onChange={(value) => {
          quarter.set(value);
          hover.set(null);
        }}
      />
    </ChartCard>
  );
}

const CHANNELS = [
  { value: "all", label: "All" },
  { value: "app", label: "App" },
  { value: "web", label: "Web" },
] as const;

type Channel = (typeof CHANNELS)[number]["value"];
const STAGE_NAMES = ["Visits", "Sign-ups", "KYC verified", "Funded", "First trade"];
const REACHED: Record<Channel, number[]> = {
  app: [96800, 27110, 19240, 10870, 7830],
  web: [87400, 15250, 9170, 4150, 2410],
  all: [184200, 42360, 28410, 15020, 10240],
};

type FunnelStage = { name: string; count: number; kept: number; tier: string };
const FUNNEL_PAD = { inner: 0.5, outer: 0.08 };
const FUNNEL_HEIGHT = 212;
const FUNNEL_LEFT = 112;
const FUNNEL_RIGHT = 64;
const FUNNEL_MAX = REACHED.all[0];

const funnelStages = (channel: Channel): FunnelStage[] =>
  REACHED[channel].map((value, index) => ({
    name: STAGE_NAMES[index],
    count: value,
    kept: index === 0 ? 1 : value / REACHED[channel][index - 1],
    tier: String(index),
  }));

const funnelHalf = (value: number) => 0.025 + 0.465 * (value / FUNNEL_MAX);

export function StructureConversionFunnel() {
  const channel = signal<Channel>("all");
  const hover = signal<number | null>(null);
  const rows = () => funnelStages(channel());
  const shown = () => (hover() == null ? undefined : rows()[hover()!]);
  const overall = () => rows()[rows().length - 1].count / rows()[0].count;
  const leak = () =>
    rows()
      .slice(1)
      .reduce((largest, stage) => (stage.kept < largest.kept ? stage : largest));
  const active = (index: number) => hover() == null || hover() === index;

  return (
    <ChartCard
      title="Conversion funnel"
      note="From first visit to first trade, each stage sized on one shared scale and switchable by channel."
    >
      <Readout
        label={shown()?.name ?? "Visits to first trade"}
        value={shown() ? count(shown()!.count) : pct(overall())}
        note={
          shown()
            ? hover() === 0
              ? "The top of the funnel"
              : `${pct(shown()!.kept)} of ${rows()[hover()! - 1].name.toLowerCase()} / ${pct(
                  shown()!.count / rows()[0].count,
                )} of visits`
            : `${count(rows()[rows().length - 1].count)} traders of ${count(
                rows()[0].count,
              )} visits`
        }
        tone="accent"
      />

      <View class="flex w-full flex-row gap-2">
        <View style={{ width: FUNNEL_LEFT, height: FUNNEL_HEIGHT }}>
          {rows().map((stage, index) => {
            const band = bandAt(index, rows().length, FUNNEL_PAD);
            const middle = (band.start + band.width / 2) * FUNNEL_HEIGHT;
            return (
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: middle - 18,
                  height: 36,
                  justifyContent: "center",
                  opacity: active(index) ? 1 : 0.35,
                }}
              >
                <View class="items-end gap-0.5">
                  <Text
                    style={{
                      color: muted(),
                      fontFamily: MONO,
                      fontSize: 10,
                      textAlign: "right",
                      numberOfLines: 1,
                    }}
                  >
                    {stage.name}
                  </Text>
                  <Text
                    style={{
                      color: foreground(),
                      fontFamily: MONO,
                      fontSize: 12,
                      fontWeight: 500,
                      fontVariant: "tabular-nums",
                    }}
                  >
                    {count(stage.count)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View class="min-w-0 flex-1">
          <Plot
            data={rows()}
            xScale={{ type: "linear", domain: [-0.5, 0.5] }}
            yScale={{
              type: "band",
              paddingInner: FUNNEL_PAD.inner,
              paddingOuter: FUNNEL_PAD.outer,
            }}
            colorScale={{
              type: "ordinal",
              domain: STAGE_NAMES.map((_, index) => String(index)),
              range: ["1", "0.8", "0.64", "0.5", "0.38"].map((factor) =>
                withAlpha(token("chart-1"), Number(factor)),
              ),
            }}
            appearGeneration={channel()}
            motion={{
              appear: { duration: 850, easing: "easeOut" },
              update: { duration: 550, easing: "easeInOut" },
              enter: { duration: 150 },
              exit: { duration: 150 },
              pointer: { stiffness: 320, damping: 32 },
            }}
            accessibilityLabel={`Conversion funnel, ${
              CHANNELS.find((option) => option.value === channel())?.label ?? "All"
            }: ${count(rows()[0].count)} visits to ${count(
              rows()[rows().length - 1].count,
            )} first trades, ${pct(overall())}`}
            accessibilityValue={{
              text: shown()
                ? `${shown()!.name}: ${count(shown()!.count)}, ${pct(
                    shown()!.kept,
                  )} of the stage before`
                : undefined,
            }}
            crossLineClass="h-full w-full"
            crossLineStyle={{
              backgroundColor: withAlpha(foreground(), 0.045),
              borderRadius: 4,
            }}
            onHoverChange={({ index }) => hover.set(index)}
            focusVisibleStyle={{
              outlineWidth: 2,
              outlineColor: token("ring"),
              outlineStyle: "solid",
              outlineOffset: 3,
            }}
            class="w-full"
            style={{ height: FUNNEL_HEIGHT }}
          >
            <Grid
              x={[-0.25, 0, 0.25]}
              style={{ stroke: withAlpha(foreground(), 0.14), strokeWidth: 1 }}
            />
            <Bar
              base={(stage: FunnelStage) => -funnelHalf(stage.count)}
              value={(stage: FunnelStage) => funnelHalf(stage.count)}
              color="tier"
              cornerRadii={4}
              stagger={0.5}
              inactiveOpacity={0.35}
            />
          </Plot>
        </View>

        <View style={{ width: FUNNEL_RIGHT, height: FUNNEL_HEIGHT }}>
          {rows().map((stage, index) => {
            const band = bandAt(index, rows().length, FUNNEL_PAD);
            const middle = (band.start + band.width / 2) * FUNNEL_HEIGHT;
            return (
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: middle - 10,
                  height: 20,
                  alignItems: "flex-end",
                  justifyContent: "center",
                  opacity: active(index) ? 1 : 0.35,
                }}
              >
                <Text
                  style={{
                    color: foreground(),
                    fontFamily: MONO,
                    fontSize: 10,
                    textAlign: "right",
                    fontVariant: "tabular-nums",
                  }}
                >
                  {index === 0 ? "100%" : pct(stage.kept)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <Figures>
        <Figure label="Overall" value={pct(overall())} tone="accent" />
        <Figure label="Biggest drop" value={leak().name} />
        <Figure label="Lost there" value={`-${pct(1 - leak().kept)}`} tone="danger" />
      </Figures>
      <ChoiceRow
        label="Channel"
        value={channel()}
        options={CHANNELS}
        onChange={(value) => {
          channel.set(value);
          hover.set(null);
        }}
      />
    </ChartCard>
  );
}

const ACCOUNTS = [
  "Products",
  "Services",
  "Revenue",
  "Gross profit",
  "Cost",
  "Operating",
  "OpEx",
  "Net income",
  "Tax",
].map((name) => ({ name }));

const INCOME_PAIRS: [number, number][] = [
  [0, 2],
  [1, 2],
  [2, 3],
  [2, 4],
  [3, 5],
  [3, 6],
  [5, 7],
  [5, 8],
];

const FLOW_QUARTERS = [
  { value: "q3", label: "Q3" },
  { value: "q4", label: "Q4" },
] as const;

type FlowQuarter = (typeof FLOW_QUARTERS)[number]["value"];
const FLOWED: Record<FlowQuarter, number[]> = {
  q3: [61.6, 23.9, 39.7, 45.8, 23.4, 16.3, 19.9, 3.5],
  q4: [68.2, 25.1, 43.6, 49.7, 27.0, 16.6, 23.1, 3.9],
};

const incomeLinks = (quarter: FlowQuarter) =>
  INCOME_PAIRS.map(([source, target], index) => ({
    source,
    target,
    value: FLOWED[quarter][index],
  }));

const through = (quarter: FlowQuarter, account: number) => {
  const incoming = INCOME_PAIRS.reduce(
    (sum, pair, index) =>
      pair[1] === account ? sum + FLOWED[quarter][index] : sum,
    0,
  );
  const outgoing = INCOME_PAIRS.reduce(
    (sum, pair, index) =>
      pair[0] === account ? sum + FLOWED[quarter][index] : sum,
    0,
  );
  return Math.max(incoming, outgoing);
};

const FLOW_NODE = [
  "fill-chart-2",
  "fill-chart-3",
  "fill-chart-1",
  "fill-chart-1",
  "fill-chart-4",
  "fill-chart-1",
  "fill-chart-4",
  "fill-chart-1",
  "fill-chart-4",
];
const FLOW_FROM = [
  "from-chart-2/30",
  "from-chart-3/30",
  "from-chart-1/30",
  "from-chart-1/30",
  "from-chart-4/30",
  "from-chart-1/30",
  "from-chart-4/30",
  "from-chart-1/30",
  "from-chart-4/30",
];
const FLOW_TO = [
  "to-chart-2/30",
  "to-chart-3/30",
  "to-chart-1/30",
  "to-chart-1/30",
  "to-chart-4/30",
  "to-chart-1/30",
  "to-chart-4/30",
  "to-chart-1/30",
  "to-chart-4/30",
];
const billions = (value: number) => `$${fixed(value, 1)}B`;

export function StructureIncomeFlows() {
  const quarter = signal<FlowQuarter>("q3");
  const hover = signal<number | null>(null);
  const revenue = () => through(quarter(), 2);
  const shown = () => hover() ?? 2;
  const share = (value: number) => `${fixed((value / revenue()) * 100, 1)}%`;
  const margin = (account: number) => share(through(quarter(), account));
  const quarterLabel = () =>
    FLOW_QUARTERS.find((option) => option.value === quarter())?.label ?? "Q3";

  return (
    <ChartCard
      title="Income flows"
      note="Segments feed revenue, then gross profit, operating income and net income in one Sankey."
    >
      <Readout
        label={ACCOUNTS[shown()].name}
        value={billions(through(quarter(), shown()))}
        note={`${margin(shown())} of ${quarterLabel()} revenue`}
        tone="accent"
      />

      <View class="w-full min-w-0">
        <Plot
          data={ACCOUNTS}
          appearGeneration={1}
          motion={{
            appear: { duration: 1000, easing: "easeOut" },
            update: { duration: 600, easing: "easeInOut" },
            enter: { duration: 120 },
            exit: { duration: 180 },
            pointer: { stiffness: 420, damping: 40 },
          }}
          accessibilityLabel={`Income flows, ${quarterLabel()}: ${billions(
            revenue(),
          )} revenue, ${billions(through(quarter(), 7))} net income, a net margin of ${margin(
            7,
          )}`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `${ACCOUNTS[hover()!].name}: ${billions(
                    through(quarter(), hover()!),
                  )}, ${margin(hover()!)} of revenue`,
          }}
          onHoverChange={({ index }) => hover.set(index)}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: token("ring"),
            outlineStyle: "solid",
            outlineOffset: 3,
          }}
          class="w-full"
          style={{
            height: 258,
            marginTop: 14,
            marginLeft: 50,
            marginRight: 68,
            marginBottom: 8,
          }}
        >
          <Sankey
            links={incomeLinks(quarter())}
            nodeAlign="left"
            nodeWidth={3}
            nodePadding={18}
            nodeCornerRadius={1.5}
            hoverDim={0.68}
            nodeClass={(_, index) => FLOW_NODE[index % FLOW_NODE.length]}
            linkBackgroundClass={(link) =>
              `bg-linear-to-r ${FLOW_FROM[link.source]} ${FLOW_TO[link.target]}`
            }
            nodeLabel="name"
            nodeLabelClass="px-1"
            nodeLabelStyle={{
              ...axisStyle(),
              color: muted(),
              padding: 5,
            }}
          />
        </Plot>
      </View>

      <Figures>
        <Figure label="Revenue" value={billions(revenue())} />
        <Figure label="Gross margin" value={margin(3)} />
        <Figure label="Operating" value={margin(5)} />
        <Figure label="Net margin" value={margin(7)} tone="accent" />
      </Figures>
      <ChoiceRow
        label="Quarter"
        value={quarter()}
        options={FLOW_QUARTERS}
        onChange={(value) => {
          quarter.set(value);
          hover.set(null);
        }}
      />
    </ChartCard>
  );
}

const MAP_PERIODS = [
  { value: "1D", label: "Day" },
  { value: "1W", label: "Week" },
  { value: "1M", label: "Month" },
] as const;

type MapPeriod = (typeof MAP_PERIODS)[number]["value"];
const MAP_RANGE: Record<MapPeriod, number> = { "1D": 3, "1W": 6, "1M": 12 };

type Listed = [ticker: string, name: string, cap: number, day: number, week: number, month: number];
const MARKET: { sector: string; stocks: Listed[] }[] = [
  {
    sector: "Technology",
    stocks: [
      ["NVDA", "NVIDIA", 4300, 2.41, 5.8, 11.2],
      ["MSFT", "Microsoft", 3700, -0.62, 1.4, 4.1],
      ["AAPL", "Apple", 3600, 0.35, -1.9, 6.3],
      ["AVGO", "Broadcom", 1600, 3.12, 7.4, 14.8],
      ["ORCL", "Oracle", 720, -2.84, -5.1, -9.6],
      ["AMD", "AMD", 380, 1.76, 9.2, 3.4],
      ["CRM", "Salesforce", 240, -1.21, -3.3, -7.8],
      ["ADBE", "Adobe", 150, -0.44, 0.6, -4.2],
    ],
  },
  {
    sector: "Communication",
    stocks: [
      ["GOOGL", "Alphabet", 3100, 1.05, 3.2, 8.7],
      ["META", "Meta", 1800, -1.48, 2.1, -3.6],
      ["NFLX", "Netflix", 480, 0.22, -2.7, 5.1],
      ["DIS", "Disney", 200, -0.31, -1.1, 1.9],
    ],
  },
  {
    sector: "Consumer",
    stocks: [
      ["AMZN", "Amazon", 2400, 0.86, -0.8, 2.6],
      ["TSLA", "Tesla", 1400, -3.65, -8.4, 18.9],
      ["COST", "Costco", 420, 0.12, 0.9, -1.4],
      ["WMT", "Walmart", 820, 0.48, 1.6, 3.8],
      ["HD", "Home Depot", 380, -0.73, -2.2, -4.9],
      ["MCD", "McDonald's", 220, 0.05, 0.4, 1.1],
    ],
  },
  {
    sector: "Financials",
    stocks: [
      ["BRK.B", "Berkshire", 1050, 0.18, 0.7, 2.2],
      ["JPM", "JPMorgan", 830, 1.34, 2.9, 6.6],
      ["V", "Visa", 670, -0.27, 1.2, 3.1],
      ["MA", "Mastercard", 520, -0.39, 0.8, 2.4],
      ["BAC", "Bank of America", 390, 1.92, 3.8, 7.9],
      ["GS", "Goldman Sachs", 240, 2.65, 4.4, 9.8],
    ],
  },
  {
    sector: "Healthcare",
    stocks: [
      ["LLY", "Eli Lilly", 820, -1.94, -4.6, 7.2],
      ["UNH", "UnitedHealth", 300, -4.12, -9.3, -16.4],
      ["JNJ", "Johnson & Johnson", 460, 0.41, 1.3, 2.8],
      ["ABBV", "AbbVie", 380, -0.58, 0.2, -2.1],
      ["MRK", "Merck", 210, -1.07, -2.8, -6.3],
    ],
  },
  {
    sector: "Energy",
    stocks: [
      ["XOM", "Exxon Mobil", 470, -0.96, 1.8, -3.2],
      ["CVX", "Chevron", 300, -1.33, 0.9, -4.7],
      ["COP", "ConocoPhillips", 120, -2.18, -0.6, -8.1],
    ],
  },
];

type MarketRow = {
  id: string;
  parent?: string;
  name: string;
  cap?: number;
  change?: number;
};

const marketChange = (stock: Listed, period: MapPeriod) =>
  period === "1D" ? stock[3] : period === "1W" ? stock[4] : stock[5];

const marketRows = (period: MapPeriod): MarketRow[] => [
  ...MARKET.map((market) => ({ id: market.sector, name: market.sector })),
  ...MARKET.flatMap((market) =>
    market.stocks.map((stock) => {
      const change = marketChange(stock, period);
      return {
        id: stock[0],
        parent: market.sector,
        name: stock[1],
        cap: stock[2] * (1 + change / 100),
        change,
      };
    }),
  ),
];

const capOf = (value: number) =>
  value >= 1000 ? `$${fixed(value / 1000, 1)}T` : `$${fixed(value, 0)}B`;

export function StructureMarketMap() {
  const period = signal<MapPeriod>("1D");
  const hover = signal<number | null>(null);
  const rows = () => marketRows(period());
  const stocks = () => rows().filter((row) => row.parent != null);
  const shown = () => (hover() == null ? undefined : rows()[hover()!]);
  const weightedChange = (selected: MarketRow[]) => {
    const cap = selected.reduce((sum, row) => sum + (row.cap ?? 0), 0);
    return cap === 0
      ? 0
      : selected.reduce(
          (sum, row) => sum + (row.change ?? 0) * (row.cap ?? 0),
          0,
        ) / cap;
  };
  const sectorStocks = (sector: string) =>
    stocks().filter((row) => row.parent === sector);
  const advancing = () => stocks().filter((row) => (row.change ?? 0) > 0).length;
  const range = () => MAP_RANGE[period()];
  const readout = () => {
    const row = shown();
    if (!row) {
      return {
        title: `S&P 500 / TOP ${stocks().length} / ${period()}`,
        value: weightedChange(stocks()),
        note: `${advancing()} up, ${stocks().length - advancing()} down / ${capOf(
          stocks().reduce((sum, stock) => sum + (stock.cap ?? 0), 0),
        )} in all`,
      };
    }
    if (row.parent == null) {
      const members = sectorStocks(row.id);
      return {
        title: `${row.name.toUpperCase()} / ${members.length} STOCKS`,
        value: weightedChange(members),
        note: `${capOf(
          members.reduce((sum, stock) => sum + (stock.cap ?? 0), 0),
        )} market cap / cap-weighted`,
      };
    }
    return {
      title: `${row.id} / ${row.name.toUpperCase()}`,
      value: row.change ?? 0,
      note: `${row.parent} / ${capOf(row.cap ?? 0)} market cap`,
    };
  };
  const tone = (value: number) =>
    value > 0 ? "accent" : value < 0 ? "danger" : "default";

  return (
    <ChartCard
      title="Market map"
      note="The largest public companies grouped by sector, sized by market cap and colored by period return."
    >
      <Readout
        label={readout().title}
        value={signedPct(readout().value, 2)}
        note={readout().note}
        tone={tone(readout().value)}
      />

      <View class="w-full min-w-0">
        <Plot
          data={rows()}
          colorScale={{
            type: "diverging",
            domain: [-range(), range()],
            range: [destructive(), muted(), token("chart-1")],
          }}
          appearGeneration={1}
          motion={{
            appear: { duration: 900, easing: "easeOut" },
            update: { duration: 650, easing: "easeInOut" },
            enter: { duration: 120 },
            exit: { duration: 180 },
            pointer: { stiffness: 380, damping: 36 },
          }}
          accessibilityLabel={`Market map of ${stocks().length} stocks in ${
            MARKET.length
          } sectors, ${period()}: ${advancing()} up`}
          accessibilityValue={{
            text: shown()
              ? `${shown()!.name}: ${signedPct(
                  readout().value,
                  2,
                )}, ${readout().note}`
              : undefined,
          }}
          onHoverChange={({ index }) => hover.set(index)}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: token("ring"),
            outlineStyle: "solid",
            outlineOffset: 3,
          }}
          class="h-[320px] w-full"
        >
          <Treemap
            id="id"
            parent="parent"
            value="cap"
            colorValue="change"
            paddingInner={[3, 1]}
            paddingTop={18}
            cornerRadii={2}
            stagger={0.4}
            inactiveOpacity={0.35}
            label={(row: MarketRow) => row.id}
            valueLabel={(row: MarketRow) => signedPct(row.change ?? 0, 2)}
            labelPlacement="center"
            labelClass="p-1 text-foreground data-dark:text-white"
            labelStyle={{
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 0.2,
            }}
            valueLabelStyle={{
              fontFamily: MONO,
              fontSize: 9,
              fontWeight: 400,
              opacity: 0.88,
              fontVariant: "tabular-nums",
            }}
            groupLabel="name"
            groupLabelClass="px-1 text-muted-foreground"
            groupLabelStyle={{
              ...axisStyle(),
              lineHeight: 18,
              letterSpacing: 0.6,
            }}
            hoverClass="outline-2 outline-foreground"
          />
        </Plot>
      </View>

      <View class="flex w-full flex-col gap-1">
        <View
          style={{
            height: 8,
            backgroundImage: `linear-gradient(90deg, ${[
              destructive(),
              muted(),
              token("chart-1"),
            ].join(", ")})`,
          }}
        />
        <View class="flex w-full flex-row justify-between">
          {[-range(), -range() / 2, 0, range() / 2, range()].map((value) => (
            <Text style={axisStyle()}>
              {value === 0 ? "0" : signedPct(value, value % 1 ? 1 : 0)}
            </Text>
          ))}
        </View>
      </View>
      <ChoiceRow
        label="Period"
        value={period()}
        options={MAP_PERIODS}
        onChange={(value) => {
          period.set(value);
          hover.set(null);
        }}
      />
    </ChartCard>
  );
}

const ALLOCATION_VIEWS = [
  { value: "now", label: "Today" },
  { value: "year", label: "A year ago" },
] as const;

type AllocationView = (typeof ALLOCATION_VIEWS)[number]["value"];
const ASSET_CLASSES = ["Equities", "Bonds", "Alternatives", "Cash"] as const;
type AssetClass = (typeof ASSET_CLASSES)[number];

const assetColor = (asset: AssetClass) =>
  ({
    Equities: palette()[0],
    Bonds: palette()[2],
    Alternatives: palette()[3],
    Cash: palette()[4],
  })[asset];

const ASSET_GROUP: Record<AssetClass, string> = {
  Equities: "fill-chart-1/15",
  Bonds: "fill-chart-3/15",
  Alternatives: "fill-chart-4/15",
  Cash: "fill-chart-5/15",
};

type Position = [
  ticker: string,
  name: string,
  asset: AssetClass,
  now: number | null,
  year: number | null,
];

const POSITIONS: Position[] = [
  ["VOO", "S&P 500 ETF", "Equities", 182, 140],
  ["QQQ", "Nasdaq 100 ETF", "Equities", 96, 64],
  ["VXUS", "Intl. stocks", "Equities", 58, 61],
  ["NVDA", "NVIDIA", "Equities", 41, null],
  ["ARKK", "Innovation ETF", "Equities", null, 22],
  ["BND", "Total bond", "Bonds", 74, 88],
  ["TLT", "20Y Treasuries", "Bonds", 31, null],
  ["TIP", "TIPS", "Bonds", 18, 24],
  ["GLD", "Gold", "Alternatives", 34, 21],
  ["VNQ", "Real estate", "Alternatives", 16, 19],
  ["BTC", "Bitcoin", "Alternatives", 12, 5],
  ["SGOV", "T-bills", "Cash", 44, 52],
  ["USD", "Cash", "Cash", 14, 18],
];

type AllocationRow = {
  id: string;
  parent?: string;
  name: string;
  asset: AssetClass;
  value?: number;
};

const allocationRows = (view: AllocationView): AllocationRow[] => [
  ...ASSET_CLASSES.map((asset) => ({ id: asset, name: asset, asset })),
  ...POSITIONS.filter(
    (position) => (view === "now" ? position[3] : position[4]) != null,
  ).map((position) => ({
    id: position[0],
    parent: position[2],
    name: position[1],
    asset: position[2],
    value: (view === "now" ? position[3] : position[4])!,
  })),
];

const thousands = (value: number) =>
  value >= 1000 ? `$${fixed(value / 1000, 2)}M` : `$${fixed(value, 0)}k`;

export function StructureAllocationMap() {
  const view = signal<AllocationView>("now");
  const hover = signal(0);
  const rows = () => allocationRows(view());
  const total = () =>
    rows().reduce((sum, row) => sum + (row.value ?? 0), 0);
  const valueOf = (row: AllocationRow) =>
    row.value ??
    rows()
      .filter((position) => position.parent === row.id)
      .reduce((sum, position) => sum + (position.value ?? 0), 0);
  const weight = (value: number) => `${fixed((value / total()) * 100, 1)}%`;
  const shown = () => rows()[Math.min(hover(), rows().length - 1)] ?? rows()[0];
  const positionsIn = (row: AllocationRow) =>
    rows().filter((position) => position.parent === row.id).length;

  return (
    <ChartCard
      title="Allocation"
      note="Asset classes hold their positions in a live hierarchy, from today back to the same portfolio a year ago."
    >
      <Figures>
        {ASSET_CLASSES.map((asset) => (
          <Figure
            label={asset}
            value={weight(
              valueOf(rows().find((row) => row.id === asset) ?? rows()[0]),
            )}
          />
        ))}
      </Figures>

      <View class="w-full min-w-0">
        <Plot
          data={rows()}
          colorScale={{
            type: "ordinal",
            domain: [...ASSET_CLASSES],
            range: ASSET_CLASSES.map(assetColor),
          }}
          appearGeneration={1}
          motion={{
            appear: { duration: 900, easing: "easeOut" },
            update: { duration: 700, easing: "easeInOut" },
            enter: { duration: 120 },
            exit: { duration: 160 },
            pointer: { stiffness: 380, damping: 36 },
          }}
          tooltipPlacement="pointer"
          tooltipOffset={12}
          tooltipContent={
            <View class="flex flex-col gap-1 border-2 border-border bg-popover p-2">
              <Text class="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {shown().parent == null
                  ? `${shown().name.toUpperCase()} / ${positionsIn(
                      shown(),
                    )} POSITIONS`
                  : `${shown().id} / ${shown().asset.toUpperCase()}`}
              </Text>
              <Text class="text-xs font-medium text-foreground">{shown().name}</Text>
              <Text
                style={{
                  color: muted(),
                  fontFamily: MONO,
                  fontSize: 11,
                  fontVariant: "tabular-nums",
                }}
              >
                {`${thousands(valueOf(shown()))} / ${weight(
                  valueOf(shown()),
                )} of the portfolio`}
              </Text>
            </View>
          }
          accessibilityLabel={`Allocation of ${thousands(
            total(),
          )} across ${ASSET_CLASSES.length} asset classes`}
          accessibilityValue={{
            text: `${shown().name}: ${thousands(valueOf(shown()))}, ${weight(
              valueOf(shown()),
            )}`,
          }}
          onHoverChange={({ index }) => {
            if (index != null) hover.set(index);
          }}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: token("ring"),
            outlineStyle: "solid",
            outlineOffset: 3,
          }}
          class="h-[300px] w-full"
        >
          <Treemap
            id="id"
            parent="parent"
            value="value"
            color="asset"
            paddingInner={[6, 2]}
            paddingOuter={3}
            paddingTop={20}
            cornerRadii={3}
            inactiveOpacity={0.4}
            groupClass={(row: AllocationRow) => ASSET_GROUP[row.asset]}
            label={(row: AllocationRow) => row.id}
            valueLabel={(_row: AllocationRow, value: number) => weight(value)}
            labelClass="px-2 py-1.5 text-foreground data-dark:text-white"
            labelStyle={{
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 600,
            }}
            valueLabelStyle={{
              fontFamily: MONO,
              fontSize: 10,
              fontWeight: 400,
              opacity: 0.8,
              fontVariant: "tabular-nums",
            }}
            groupLabel="name"
            groupLabelClass="px-2 text-foreground"
            groupLabelStyle={{
              fontFamily: MONO,
              fontSize: 10,
              fontWeight: 500,
              lineHeight: 20,
            }}
            hoverClass="outline-2 outline-foreground"
          />
        </Plot>
      </View>

      <Readout
        label={shown().parent == null ? shown().name : `${shown().id} / ${shown().asset}`}
        value={thousands(valueOf(shown()))}
        note={`${weight(valueOf(shown()))} of the ${thousands(
          total(),
        )} portfolio`}
        tone="accent"
      />
      <ChoiceRow
        label="Snapshot"
        value={view()}
        options={ALLOCATION_VIEWS}
        onChange={(value) => {
          view.set(value);
          hover.set(0);
        }}
      />
    </ChartCard>
  );
}
