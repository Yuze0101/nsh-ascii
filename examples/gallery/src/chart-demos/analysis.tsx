import type { JSX } from "nsh";
import { Scroll, signal, Text, token, View } from "nsh";
import { Button } from "nsh/base";
import {
  Area,
  Cell,
  Dot,
  Grid,
  Line,
  Plot,
  PlotAppearScope,
  PlotAxis,
  PlotLabel,
  RadialGrid,
  RadialLine,
  Rule,
} from "nsh-ascii";

type Tone = "default" | "up" | "down";

function paint() {
  return {
    paper: token("background"),
    surface: token("card"),
    text: token("foreground"),
    muted: token("muted-foreground"),
    rule: token("border"),
    accent: token("primary"),
    accentInk: token("primary-foreground"),
    danger: token("destructive"),
    soft: token("chart-2"),
    mid: token("chart-3"),
    low: token("chart-4"),
    high: token("chart-5"),
    ring: token("ring"),
  };
}

const mono = () => token("font-mono");
const fixed = (value: number, digits = 2) => value.toFixed(digits);
const signed = (value: number, digits = 1) => `${value >= 0 ? "+" : "-"}${Math.abs(value).toFixed(digits)}`;
const pct = (value: number, digits = 1) => `${signed(value, digits)}%`;
const dollars = (value: number) => `$${value >= 1000 ? Math.round(value).toLocaleString("en-US") : fixed(value, value < 100 ? 2 : 0)}`;
const thousands = (value: number) => `${fixed(value, 1)}k`;

function axisStyle() {
  return {
    fontFamily: mono(),
    fontSize: 9.5,
    color: token("muted-foreground"),
  };
}

function belowStyle() {
  return { ...axisStyle(), lineHeight: 12, paddingTop: 7 };
}

function gridStyle() {
  return { stroke: token("border"), strokeWidth: 1, opacity: 0.32 };
}

function baselineStyle() {
  return { stroke: token("border"), strokeWidth: 1.5, opacity: 0.8 };
}

function focusStyle() {
  return {
    outlineWidth: 2,
    outlineOffset: 3,
    outlineColor: token("ring"),
    borderRadius: 1,
  };
}

function toneColor(tone?: Tone) {
  if (tone === "up") return token("accent-foreground");
  if (tone === "down") return token("destructive");
  return token("foreground");
}

function DemoCard(props: { index: string; title: string; note: string; children: JSX.Element }) {
  return (
    <View class="w-full min-w-0 flex-col gap-3 border-2 border-border bg-card p-4">
      <View class="min-w-0 flex-col gap-1">
        <Text class="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
          {`ANALYSIS / ${props.index}`}
        </Text>
        <Text
          role="header"
          accessibilityLevel={2}
          class="font-mono text-lg font-bold uppercase tracking-tight text-foreground"
        >
          {props.title}
        </Text>
        <Text class="text-xs leading-relaxed text-muted-foreground">{props.note}</Text>
      </View>
      {props.children}
    </View>
  );
}

function Segmented<T extends string>(props: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
}) {
  return (
    <View
      role="tablist"
      accessibilityLabel={props.accessibilityLabel}
      class="flex-row flex-wrap items-center gap-1 border-2 border-border bg-background p-1"
    >
      {props.options.map((option) => {
        const active = props.value === option.value;
        return (
          <Button
            role="tab"
            selected={active}
            accessibilityState={{ selected: active }}
            onPress={() => props.onChange(option.value)}
            class={
              active
                ? "h-7 items-center justify-center border border-border bg-primary px-2.5"
                : "h-7 items-center justify-center border border-border bg-background px-2.5 hover:bg-accent"
            }
          >
            <Text
              class={
                active
                  ? "font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-primary-foreground"
                  : "font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
              }
            >
              {option.label}
            </Text>
          </Button>
        );
      })}
    </View>
  );
}

function Readout(props: { kicker: string; value: string; detail: string; tone?: Tone }) {
  return (
    <View class="min-w-[190px] flex-1 flex-col gap-1">
      <Text class="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {props.kicker}
      </Text>
      <Text
        style={{ color: toneColor(props.tone) }}
        class="font-mono text-[22px] font-bold leading-none tracking-tight"
      >
        {props.value}
      </Text>
      <Text class="text-[11px] leading-relaxed text-muted-foreground">{props.detail}</Text>
    </View>
  );
}

function ChartFooter(props: { children: JSX.Element }) {
  return (
    <View class="flex-row flex-wrap items-end justify-between gap-4 border-t border-border pt-3">
      {props.children}
    </View>
  );
}

function Figures(props: { items: { label: string; value: string; tone?: Tone }[] }) {
  return (
    <View class="flex-row flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3">
      {props.items.map((item) => (
        <View class="min-w-[104px] flex-1 flex-col gap-0.5">
          <Text class="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {item.label}
          </Text>
          <Text style={{ color: toneColor(item.tone) }} class="font-mono text-xs font-bold">
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

function DotKey(props: { color: string; label: string; hollow?: boolean }) {
  return (
    <View class="flex-row items-center gap-1.5">
      <View
        style={{
          width: 9,
          height: 9,
          borderRadius: 5,
          backgroundColor: props.hollow ? token("card") : props.color,
          borderWidth: props.hollow ? 1.5 : 0,
          borderColor: props.color,
        }}
      />
      <Text class="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">{props.label}</Text>
    </View>
  );
}

function LineKey(props: { color: string; label: string }) {
  return (
    <View class="flex-row items-center gap-1.5">
      <View style={{ width: 14, height: 2, backgroundColor: props.color }} />
      <Text class="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">{props.label}</Text>
    </View>
  );
}

function LegendRow(props: { children: JSX.Element }) {
  return <View class="flex-row flex-wrap items-center gap-x-4 gap-y-2">{props.children}</View>;
}

function Ramp(props: { colors: string[]; labels: string[] }) {
  return (
    <View class="w-full flex-col gap-1">
      <View class="h-2 w-full flex-row overflow-hidden border border-border">
        {props.colors.map((color) => (
          <View style={{ flexGrow: 1, backgroundColor: color }} />
        ))}
      </View>
      <View class="flex-row justify-between gap-2">
        {props.labels.map((label) => (
          <Text class="font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">{label}</Text>
        ))}
      </View>
    </View>
  );
}

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state % 100000) / 100000;
  };
}

const RISK_PERIODS = [
  { value: "1Y", label: "1Y" },
  { value: "3Y", label: "3Y" },
  { value: "5Y", label: "5Y" },
] as const;
type RiskPeriod = (typeof RISK_PERIODS)[number]["value"];

const SECTORS = ["CHIPS", "SOFTWARE", "CONSUMER", "FINANCE", "ENERGY", "HEALTH", "HEDGE"] as const;
type Sector = (typeof SECTORS)[number];
type Holding = {
  ticker: string;
  name: string;
  sector: Sector;
  cap: number;
  p: Record<RiskPeriod, [number, number]>;
};

const HOLDINGS: Holding[] = [
  { ticker: "NVDA", name: "NVIDIA", sector: "CHIPS", cap: 4400, p: { "1Y": [52, 44], "3Y": [48, 63], "5Y": [46, 52] } },
  { ticker: "AMD", name: "AMD", sector: "CHIPS", cap: 380, p: { "1Y": [47, 18], "3Y": [44, 26], "5Y": [42, 31] } },
  { ticker: "MSFT", name: "Microsoft", sector: "SOFTWARE", cap: 3700, p: { "1Y": [28, 12], "3Y": [27, 22], "5Y": [26, 24] } },
  { ticker: "AAPL", name: "Apple", sector: "SOFTWARE", cap: 3600, p: { "1Y": [26, 8], "3Y": [25, 18], "5Y": [24, 21] } },
  { ticker: "AMZN", name: "Amazon", sector: "CONSUMER", cap: 2400, p: { "1Y": [31, 8], "3Y": [34, 11], "5Y": [33, 10] } },
  { ticker: "GOOGL", name: "Alphabet", sector: "SOFTWARE", cap: 2200, p: { "1Y": [29, 14], "3Y": [28, 20], "5Y": [27, 18] } },
  { ticker: "META", name: "Meta Platforms", sector: "SOFTWARE", cap: 1500, p: { "1Y": [38, 12], "3Y": [36, 29], "5Y": [34, 24] } },
  { ticker: "TSLA", name: "Tesla", sector: "CONSUMER", cap: 1100, p: { "1Y": [58, -4], "3Y": [55, 9], "5Y": [52, 16] } },
  { ticker: "JPM", name: "JPMorgan", sector: "FINANCE", cap: 650, p: { "1Y": [23, 10], "3Y": [22, 15], "5Y": [21, 13] } },
  { ticker: "GS", name: "Goldman Sachs", sector: "FINANCE", cap: 260, p: { "1Y": [30, 34], "3Y": [29, 30], "5Y": [28, 22] } },
  { ticker: "XOM", name: "Exxon Mobil", sector: "ENERGY", cap: 480, p: { "1Y": [22, -6], "3Y": [24, 4], "5Y": [23, 9] } },
  { ticker: "CVX", name: "Chevron", sector: "ENERGY", cap: 280, p: { "1Y": [20, -2], "3Y": [21, 7], "5Y": [20, 10] } },
  { ticker: "JNJ", name: "Johnson & Johnson", sector: "HEALTH", cap: 460, p: { "1Y": [15, 14], "3Y": [14.5, 2], "5Y": [16, 5] } },
  { ticker: "UNH", name: "UnitedHealth", sector: "HEALTH", cap: 300, p: { "1Y": [42, -26], "3Y": [30, -4], "5Y": [31, 4] } },
  { ticker: "GLD", name: "Gold ETF", sector: "HEDGE", cap: 310, p: { "1Y": [17, 14], "3Y": [15.5, 18], "5Y": [17.5, 14] } },
];

const SPX: Record<RiskPeriod, [number, number]> = {
  "1Y": [16, 16],
  "3Y": [15.5, 18],
  "5Y": [17.5, 14],
};

type RiskRow = {
  ticker: string;
  name: string;
  sector?: Sector;
  vol: number;
  ret: number;
  cap?: number;
  bench?: number;
};

const RISK_ORDER = [...HOLDINGS.map((holding) => ({ ticker: holding.ticker, vol: holding.p["3Y"][0] })), { ticker: "SPX", vol: SPX["3Y"][0] }]
  .sort((a, b) => a.vol - b.vol)
  .map((row) => row.ticker);

function riskRows(period: RiskPeriod): RiskRow[] {
  return RISK_ORDER.map((ticker) => {
    if (ticker === "SPX") {
      const [vol, ret] = SPX[period];
      return { ticker, name: "S&P 500", vol, ret, bench: ret };
    }
    const holding = HOLDINGS.find((item) => item.ticker === ticker)!;
    const [vol, ret] = holding.p[period];
    return { ticker, name: holding.name, sector: holding.sector, vol, ret, cap: holding.cap };
  });
}

const RISK_FREE = 4;
const sharpe = (row: { ret: number; vol: number }) => (row.ret - RISK_FREE) / row.vol;

function riskColor(index: number) {
  const colors = paint();
  return [colors.accent, colors.soft, colors.mid, colors.low, colors.high, colors.muted, colors.danger][index];
}

export function AnalysisRiskReturn() {
  const period = signal<RiskPeriod>("3Y");
  const hover = signal<number | null>(null);
  const colors = paint();
  const rows = () => riskRows(period());
  const holdings = () => rows().filter((row) => row.bench == null);
  const index = () => rows().find((row) => row.bench != null)!;
  const shown = () => (hover() == null ? undefined : rows()[hover()!]);
  const mean = (pick: (row: RiskRow) => number) => holdings().reduce((sum, row) => sum + pick(row), 0) / holdings().length;
  const best = () => holdings().reduce((a, b) => (sharpe(b) > sharpe(a) ? b : a));
  const ahead = () => holdings().filter((row) => sharpe(row) > sharpe(index())).length;
  const capOf = (cap: number) => (cap >= 1000 ? `$${fixed(cap / 1000, 1)}T` : `$${fixed(cap, 0)}B`);
  const ring = { outlineWidth: 1.5, outlineOffset: 2, outlineColor: colors.text };
  const corner = {
    ...axisStyle(),
    color: colors.muted,
    paddingHorizontal: 4,
    paddingVertical: 2,
    backgroundColor: colors.surface,
  };

  return (
    <DemoCard
      index="01"
      title="Risk vs return"
      note="Holdings as market-cap bubbles: annualized volatility across, return up. The S&P 500 anchors the quadrants."
    >
      <LegendRow>
        {SECTORS.map((sector, indexValue) => (
          <DotKey color={riskColor(indexValue)} label={sector} />
        ))}
        <DotKey color={colors.text} label="S&P 500" hollow />
      </LegendRow>
      <View class="w-full">
        <Text class="self-end font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          RETURN, ANNUALIZED
        </Text>
        <Plot
          data={rows()}
          x="vol"
          xScale={{ type: "linear", domain: [8, 60] }}
          yScale={{ type: "linear", domain: [-36, 58] }}
          colorScale={{
            type: "ordinal",
            domain: [...SECTORS],
            range: SECTORS.map((_, indexValue) => riskColor(indexValue)),
          }}
          appearGeneration={period()}
          motion={{
            appear: { duration: 700, easing: "easeOut" },
            update: { duration: 450, easing: "easeInOut" },
            enter: { duration: 120 },
            exit: { duration: 160 },
            pointer: { stiffness: 320, damping: 32 },
          }}
          accessibilityLabel={`Risk and return of ${HOLDINGS.length} holdings, ${period()}: best Sharpe ${best().ticker}, ${ahead()} ahead of the S&P 500`}
          accessibilityValue={{
            text: shown() && `${shown()!.name}: ${pct(shown()!.ret)} return, ${fixed(shown()!.vol, 1)}% volatility, Sharpe ${fixed(sharpe(shown()!))}`,
          }}
          onHoverChange={({ index: next }) => hover.set(next)}
          focusVisibleStyle={focusStyle()}
          class="w-full"
          style={{ height: 272, marginRight: 46, marginBottom: 25 }}
        >
          <Grid x={[10, 20, 30, 40, 50]} y={[-20, 0, 20, 40]} style={gridStyle()} />
          <Grid y={[0]} style={baselineStyle()} />
          <Grid
            x={[index().vol]}
            y={[index().ret]}
            style={{ stroke: colors.muted, strokeWidth: 1, strokeDasharray: "3 4", opacity: 0.7 }}
          />
          <PlotLabel
            texts={[
              { text: "LESS RISK / MORE RETURN", x: 9, y: 56, style: corner },
              {
                text: "MORE RISK / LESS RETURN",
                x: 59,
                y: -34,
                align: "right",
                style: corner,
              },
            ]}
          />
          <Dot
            value="ret"
            r="cap"
            rScale={{ type: "sqrt", range: [4, 18] }}
            color="sector"
            stagger={0.45}
            inactiveOpacity={0.24}
            hitRadius={6}
            style={{ stroke: colors.surface, strokeWidth: 1.5 }}
            hoverDotClass="rounded-full"
            hoverDotStyle={ring}
          />
          <Dot value="bench" r={9} inactiveOpacity={0.3} style={{ fill: colors.surface }} hoverDotClass="hidden" />
          <Dot
            value="bench"
            r={5}
            inactiveOpacity={0.3}
            style={{ fill: colors.surface, stroke: colors.text, strokeWidth: 2 }}
            hoverDotClass="rounded-full"
            hoverDotStyle={ring}
          />
          <PlotAxis
            placement="right"
            tickValues={[-20, 0, 20, 40]}
            format={(value) => (value === 0 ? "0" : `${signed(value, 0)}%`)}
            labelStyle={{ ...axisStyle(), width: 42, paddingLeft: 8, textAlign: "right" }}
          />
          <PlotAxis
            tickValues={[10, 20, 30, 40, 50]}
            format={(value) => `${value}%`}
            labelStyle={belowStyle()}
          />
        </Plot>
        <Text
          class="self-end font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground"
          style={{ marginRight: 46, marginTop: 2 }}
        >
          {"VOLATILITY ->"}
        </Text>
      </View>
      <Figures
        items={[
          { label: "Best Sharpe", value: `${best().ticker} ${fixed(sharpe(best()))}`, tone: "up" },
          { label: "S&P 500", value: pct(index().ret), tone: index().ret >= 0 ? "up" : "down" },
          { label: "Ahead", value: `${ahead()} / ${HOLDINGS.length}` },
        ]}
      />
      <ChartFooter>
        <Readout
          kicker={shown() ? `${shown()!.ticker} / ${shown()!.name.toUpperCase()}` : `PORTFOLIO / ${period()}`}
          value={pct(shown()?.ret ?? mean((row) => row.ret))}
          detail={
            shown()
              ? `${fixed(shown()!.vol, 1)}% vol | Sharpe ${fixed(sharpe(shown()!))}${shown()!.cap ? ` | ${capOf(shown()!.cap!)}` : " | THE BENCHMARK"}`
              : `Mean annual return | ${fixed(mean((row) => row.vol), 1)}% mean vol`
          }
          tone={(shown()?.ret ?? mean((row) => row.ret)) >= 0 ? "up" : "down"}
        />
        <Segmented
          accessibilityLabel="Risk return period"
          options={RISK_PERIODS}
          value={period()}
          onChange={(next) => {
            period.set(next);
            hover.set(null);
          }}
        />
      </ChartFooter>
    </DemoCard>
  );
}

const COVERAGE = [
  { value: "semis", label: "Semis" },
  { value: "software", label: "Software" },
  { value: "banks", label: "Banks" },
] as const;
type Coverage = (typeof COVERAGE)[number]["value"];
type Covered = [ticker: string, price: number, low: number, mean: number, high: number, prior: number, analysts: number];

const TARGETS: Record<Coverage, Covered[]> = {
  semis: [
    ["NVDA", 186, 140, 228, 300, 210, 64],
    ["AMD", 238, 150, 255, 350, 190, 45],
    ["AVGO", 342, 280, 405, 460, 380, 41],
    ["TSM", 298, 250, 345, 400, 320, 18],
    ["INTC", 38, 20, 36, 52, 28, 38],
    ["QCOM", 168, 130, 185, 230, 188, 34],
  ],
  software: [
    ["MSFT", 512, 450, 625, 710, 600, 58],
    ["ORCL", 258, 175, 330, 400, 290, 40],
    ["CRM", 242, 200, 330, 430, 345, 50],
    ["ADBE", 345, 280, 430, 560, 460, 36],
    ["NOW", 905, 750, 1130, 1300, 1100, 42],
    ["PLTR", 182, 100, 160, 255, 130, 25],
  ],
  banks: [
    ["JPM", 305, 255, 330, 375, 315, 26],
    ["BAC", 51, 44, 57, 63, 54, 25],
    ["WFC", 82, 70, 90, 101, 86, 24],
    ["C", 98, 80, 112, 128, 102, 22],
    ["GS", 780, 560, 790, 940, 700, 24],
    ["MS", 152, 120, 158, 180, 160, 25],
  ],
};

type TargetRow = {
  ticker: string;
  price: number;
  mean: number;
  analysts: number;
  lowUp: number;
  meanUp: number;
  highUp: number;
  priorUp: number;
  revised: number;
  dir: "up" | "down";
};

const upside = (target: number, price: number) => (target / price - 1) * 100;

function targetRows(list: Coverage): TargetRow[] {
  return TARGETS[list]
    .map(([ticker, price, low, mean, high, prior, analysts]) => ({
      ticker,
      price,
      mean,
      analysts,
      lowUp: upside(low, price),
      meanUp: upside(mean, price),
      highUp: upside(high, price),
      priorUp: upside(prior, price),
      revised: (mean / prior - 1) * 100,
      dir: (mean >= price ? "up" : "down") as "up" | "down",
    }))
    .sort((a, b) => b.meanUp - a.meanUp);
}

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length % 2
    ? sorted[(sorted.length - 1) / 2]
    : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
}

export function AnalysisPriceTargets() {
  const list = signal<Coverage>("semis");
  const hover = signal<number | null>(null);
  const colors = paint();
  const rows = () => targetRows(list());
  const shown = () => (hover() == null || hover()! >= rows().length ? undefined : rows()[hover()!]);
  const label = () => COVERAGE.find((option) => option.value === list())!.label;
  const top = () => rows()[0];
  const widest = () => rows().reduce((a, b) => (b.highUp - b.lowUp > a.highUp - a.lowUp ? b : a));
  const raised = () => rows().filter((row) => row.revised > 0).length;

  return (
    <DemoCard
      index="02"
      title="Price targets"
      note="Analysts' one-year mean targets against today's price, with the street's low-to-high range and the mean from three months ago."
    >
      <LegendRow>
        <DotKey color={colors.accent} label="Mean target" />
        <DotKey color={colors.muted} label="3 months ago" hollow />
        <LineKey color={colors.muted} label="Low to high" />
      </LegendRow>
      <Plot
        data={rows()}
        xScale={{ type: "linear", domain: [-55, 85] }}
        yScale={{ type: "band", paddingInner: 0.3, paddingOuter: 0.15 }}
        colorScale={{ type: "ordinal", domain: ["up", "down"], range: [colors.accent, colors.danger] }}
        appearGeneration={list()}
        motion={{
          appear: { duration: 650, easing: "easeOut" },
          update: { duration: 450, easing: "easeInOut" },
          enter: { duration: 120 },
          exit: { duration: 160 },
          pointer: { stiffness: 320, damping: 32 },
        }}
        accessibilityLabel={`Analysts' price targets, ${label()}: a median upside of ${pct(median(rows().map((row) => row.meanUp)))}, the most for ${top().ticker} at ${pct(top().meanUp)}`}
        accessibilityValue={{
          text: shown() && `${shown()!.ticker}: mean target ${dollars(shown()!.mean)}, ${pct(shown()!.meanUp)} from ${dollars(shown()!.price)}`,
        }}
        crossLineClass="w-full h-full"
        crossLineStyle={{ backgroundColor: colors.text, opacity: 0.04 }}
        onHoverChange={({ index: next }) => hover.set(next)}
        focusVisibleStyle={focusStyle()}
        class="w-full"
        style={{ height: rows().length * 34, marginLeft: 48, marginBottom: 24 }}
      >
        <Grid x={[-50, -25, 25, 50, 75]} style={gridStyle()} />
        <Grid x={[0]} style={baselineStyle()} />
        <Rule value="highUp" base="lowUp" stagger={0.35} inactiveOpacity={0.34} style={{ stroke: colors.muted, strokeWidth: 1.5 }} />
        <Dot
          value="priorUp"
          r={3.5}
          stagger={0.35}
          inactiveOpacity={0.34}
          style={{ fill: colors.surface, stroke: colors.muted, strokeWidth: 1.5 }}
          hoverDotClass="hidden"
        />
        <Dot
          value="meanUp"
          r={5.5}
          color="dir"
          stagger={0.35}
          inactiveOpacity={0.34}
          hitRadius={16}
          style={{ stroke: colors.surface, strokeWidth: 2 }}
          hoverDotClass="rounded-full"
          hoverDotStyle={{ outlineWidth: 1.5, outlineOffset: 1.5, outlineColor: colors.text }}
        />
        <PlotAxis
          placement="left"
          format={(value) => rows()[value]?.ticker ?? ""}
          labelStyle={{ ...axisStyle(), width: 44, paddingRight: 8, textAlign: "right" }}
        />
        <PlotAxis
          tickValues={[-50, -25, 0, 25, 50, 75]}
          format={(value) => (value === 0 ? "TODAY" : `${signed(value, 0)}%`)}
          labelStyle={belowStyle()}
        />
      </Plot>
      <Figures
        items={[
          { label: "Most upside", value: `${top().ticker} ${pct(top().meanUp, 0)}`, tone: top().dir },
          { label: "Widest", value: widest().ticker },
          { label: "Raised", value: `${raised()} / ${rows().length}` },
        ]}
      />
      <ChartFooter>
        <Readout
          kicker={shown() ? `${shown()!.ticker} / ${shown()!.analysts} ANALYSTS` : `${label().toUpperCase()} / ${rows().length} STOCKS`}
          value={shown() ? dollars(shown()!.mean) : pct(median(rows().map((row) => row.meanUp)))}
          detail={
            shown()
              ? `${pct(shown()!.meanUp)} from ${dollars(shown()!.price)} | ${dollars(shown()!.price * (1 + shown()!.lowUp / 100))} to ${dollars(shown()!.price * (1 + shown()!.highUp / 100))}`
              : `${raised()} of ${rows().length} raised in the last 3 months`
          }
          tone={shown()?.dir}
        />
        <Segmented
          accessibilityLabel="Price target list"
          options={COVERAGE}
          value={list()}
          onChange={(next) => {
            list.set(next);
            hover.set(null);
          }}
        />
      </ChartFooter>
    </DemoCard>
  );
}

const PAIR_TICKERS = ["NVDA", "AMD", "MSFT", "AAPL", "TSLA", "JPM", "XOM", "GLD"] as const;
type PairTicker = (typeof PAIR_TICKERS)[number];
const LOOKBACKS = [
  { value: "1Y", label: "1 year" },
  { value: "3Y", label: "3 years" },
] as const;
type Lookback = (typeof LOOKBACKS)[number]["value"];

const EXPOSURES: Record<Lookback, Record<PairTicker, number[]>> = {
  "1Y": {
    NVDA: [0.7, 0.45, 0.85, 0, 0, 0, 0.25],
    AMD: [0.7, 0.4, 0.85, 0, 0, 0, 0.35],
    MSFT: [0.7, 0.55, 0.15, 0, 0, 0, 0.3],
    AAPL: [0.65, 0.35, 0, 0, 0, 0, 0.5],
    TSLA: [0.6, 0.25, 0, 0, 0, 0, 1.1],
    JPM: [0.65, -0.05, 0, 0.6, 0.2, 0, 0.3],
    XOM: [0.3, -0.25, 0, 0.3, 0.8, 0.1, 0.3],
    GLD: [-0.2, -0.1, -0.05, -0.15, 0.15, 0.85, 0.3],
  },
  "3Y": {
    NVDA: [0.75, 0.45, 0.7, 0, 0, 0, 0.35],
    AMD: [0.75, 0.4, 0.7, 0, 0, 0, 0.45],
    MSFT: [0.75, 0.5, 0.1, 0, 0, 0, 0.35],
    AAPL: [0.75, 0.45, 0.05, 0, 0, 0, 0.4],
    TSLA: [0.7, 0.3, 0, 0, 0, 0, 0.95],
    JPM: [0.7, 0, 0, 0.55, 0.05, 0, 0.35],
    XOM: [0.45, -0.1, 0, 0.2, 0.75, 0.05, 0.3],
    GLD: [0.05, 0, 0, -0.1, 0.1, 0.8, 0.35],
  },
};

type CorrelationCell = { a: PairTicker; b: PairTicker; r: number };

function correlations(lookback: Lookback): CorrelationCell[] {
  const loads = PAIR_TICKERS.map((ticker) => EXPOSURES[lookback][ticker].slice(0, 6));
  const own = PAIR_TICKERS.map((ticker) => EXPOSURES[lookback][ticker][6]);
  const covariance = (i: number, j: number) =>
    loads[i].reduce((sum, value, factor) => sum + value * loads[j][factor], 0) + (i === j ? own[i] : 0);
  return PAIR_TICKERS.flatMap((a, i) =>
    PAIR_TICKERS.map((b, j) => ({
      a,
      b,
      r: i === j ? 1 : Math.round((covariance(i, j) / Math.sqrt(covariance(i, i) * covariance(j, j))) * 100) / 100,
    })),
  );
}

const CORRELATIONS: Record<Lookback, CorrelationCell[]> = {
  "1Y": correlations("1Y"),
  "3Y": correlations("3Y"),
};

const pairsOf = (cells: CorrelationCell[]) =>
  cells.filter((cell) => PAIR_TICKERS.indexOf(cell.a) < PAIR_TICKERS.indexOf(cell.b));
const coefficient = (value: number) => `${value < 0 ? "-" : ""}${fixed(Math.abs(value))}`;
const kinship = (cell: CorrelationCell) => {
  if (cell.a === cell.b) return "A HOLDING AGAINST ITSELF";
  if (cell.r >= 0.7) return "MOVE TOGETHER CLOSELY";
  if (cell.r >= 0.4) return "MOVE TOGETHER";
  if (cell.r >= 0.15) return "LOOSELY RELATED";
  if (cell.r > -0.15) return "BARELY RELATED";
  return "MOVE APART: A HEDGE";
};

export function AnalysisCorrelationMatrix() {
  const lookback = signal<Lookback>("1Y");
  const hover = signal<number | null>(null);
  const width = signal(0);
  const colors = paint();
  const cells = () => CORRELATIONS[lookback()];
  const shown = () => (hover() == null ? undefined : cells()[hover()!]);
  const pairs = () => pairsOf(cells());
  const mean = () => pairs().reduce((sum, pair) => sum + pair.r, 0) / pairs().length;
  const closest = () => pairs().reduce((a, b) => (b.r > a.r ? b : a));
  const hedge = () => pairs().reduce((a, b) => (b.r < a.r ? b : a));
  const compact = () => width() > 0 && width() < 350;
  const ramp = [colors.danger, colors.mid, colors.accent];

  return (
    <DemoCard
      index="03"
      title="Holdings correlation"
      note="Daily-return correlation for every pair. Positive moves toward the acid end; negative moves toward the warning end."
    >
      <View class="w-full" style={{ paddingLeft: compact() ? 34 : 42, paddingRight: 2 }}>
        <Ramp colors={ramp} labels={["-1.0", "0.0", "+1.0"]} />
      </View>
      <View class="w-full" onLayout={({ bounds }) => width.set(bounds.size.width)}>
        <Plot
          data={cells()}
          xScale={{ type: "band", domain: [...PAIR_TICKERS], paddingInner: 0.06 }}
          yScale={{ type: "band", domain: [...PAIR_TICKERS], paddingInner: 0.06 }}
          colorScale={{ type: "diverging", domain: [-1, 1], range: ramp }}
          appearGeneration={lookback()}
          motion={{
            appear: { duration: 700, easing: "easeOut" },
            update: { duration: 450, easing: "easeInOut" },
            enter: { duration: 120 },
            exit: { duration: 160 },
            pointer: { stiffness: 380, damping: 34 },
          }}
          accessibilityLabel={`Correlation of ${PAIR_TICKERS.length} holdings over ${lookback()}: closest ${closest().a} and ${closest().b} at ${coefficient(closest().r)}, best hedge ${hedge().a} and ${hedge().b} at ${coefficient(hedge().r)}`}
          accessibilityValue={{
            text: shown() && `${shown()!.a} and ${shown()!.b}: ${coefficient(shown()!.r)}`,
          }}
          onHoverChange={({ index: next }) => hover.set(next)}
          focusVisibleStyle={focusStyle()}
          class="w-full"
          style={{ height: compact() ? 316 : 372, marginLeft: compact() ? 34 : 42, marginTop: 22 }}
        >
          <Cell
            x="b"
            y="a"
            value="r"
            cornerRadii={2}
            stagger={0.4}
            inactiveOpacity={0.38}
            label={compact() ? undefined : (cell: CorrelationCell) => coefficient(cell.r)}
            labelClass="font-mono text-[9px] font-bold text-primary-foreground"
            hoverCellClass="rounded-[2px]"
            hoverCellStyle={{ outlineWidth: 1.5, outlineOffset: 1.5, outlineColor: colors.text }}
          />
          <PlotAxis
            placement="top"
            labelStyle={{ ...axisStyle(), fontSize: compact() ? 8.5 : 9.5, lineHeight: 13, paddingBottom: 5 }}
          />
          <PlotAxis
            placement="left"
            labelStyle={{
              ...axisStyle(),
              fontSize: compact() ? 8.5 : 9.5,
              width: compact() ? 34 : 42,
              paddingRight: 7,
              textAlign: "right",
            }}
          />
        </Plot>
      </View>
      <Figures
        items={[
          { label: "Closest", value: `${closest().a}/${closest().b} ${coefficient(closest().r)}`, tone: "up" },
          { label: "Best hedge", value: `${hedge().a}/${hedge().b} ${coefficient(hedge().r)}`, tone: "down" },
          { label: "Mean", value: coefficient(mean()) },
        ]}
      />
      <ChartFooter>
        <Readout
          kicker={shown() ? `${shown()!.a} x ${shown()!.b}` : `${PAIR_TICKERS.length} HOLDINGS / ${lookback()}`}
          value={coefficient(shown()?.r ?? mean())}
          detail={shown() ? kinship(shown()!) : `Mean of the ${pairs().length} pairs | lower means more diversification`}
          tone={shown()?.r == null ? "default" : shown()!.r >= 0 ? "up" : "down"}
        />
        <Segmented
          accessibilityLabel="Correlation lookback"
          options={LOOKBACKS}
          value={lookback()}
          onChange={(next) => {
            lookback.set(next);
            hover.set(null);
          }}
        />
      </ChartFooter>
    </DemoCard>
  );
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CAL_YEARS = ["2020", "2021", "2022", "2023", "2024", "2025", "2026"];
const MONTHS_2026 = 11;
const CAL_SYMBOLS = [
  { value: "SPX", label: "S&P 500" },
  { value: "NVDA", label: "NVDA" },
] as const;
type CalSymbol = (typeof CAL_SYMBOLS)[number]["value"];
const DRIFT: Record<CalSymbol, number[]> = {
  SPX: [1.3, 2.1, -1.6, 1.8, 1.8, 1.3, 0.9],
  NVDA: [5, 4.5, -4, 7, 5, 3.5, 2],
};
const SWING: Record<CalSymbol, number> = { SPX: 7, NVDA: 26 };
const MONTH_SHOCKS: Record<CalSymbol, Record<string, number>> = {
  SPX: {
    "2020 Mar": -12.5,
    "2020 Apr": 12.7,
    "2022 Jun": -8.4,
    "2022 Sep": -9.3,
    "2022 Oct": 8,
    "2023 Nov": 8.9,
    "2025 Apr": -0.8,
  },
  NVDA: {
    "2020 Mar": -2.4,
    "2022 Sep": -19.6,
    "2023 May": 36.3,
    "2024 Feb": 28.6,
    "2025 Apr": 0.4,
  },
};

type MonthReturn = { year: string; month: string; ret: number };

function monthly(symbol: CalSymbol): MonthReturn[] {
  const next = random(symbol === "SPX" ? 7 : 29);
  return CAL_YEARS.flatMap((year, yearIndex) =>
    MONTH_NAMES.slice(0, year === "2026" ? MONTHS_2026 : 12).map((month) => {
      const swing = (next() - 0.5) * SWING[symbol];
      const ret = MONTH_SHOCKS[symbol][`${year} ${month}`] ?? DRIFT[symbol][yearIndex] + swing;
      return { year, month, ret: Math.round(ret * 10) / 10 };
    }),
  );
}

const MONTHLY: Record<CalSymbol, MonthReturn[]> = {
  SPX: monthly("SPX"),
  NVDA: monthly("NVDA"),
};

function yearReturn(rows: MonthReturn[], year: string) {
  return (rows.filter((row) => row.year === year).reduce((value, row) => value * (1 + row.ret / 100), 1) - 1) * 100;
}

const tenths = (value: number) => {
  const digits = Math.abs(value) >= 10 ? 0 : 1;
  return value < 0 ? `-${fixed(-value, digits)}` : fixed(value, digits);
};

export function AnalysisMonthlyReturns() {
  const symbol = signal<CalSymbol>("SPX");
  const hover = signal<number | null>(null);
  const width = signal(0);
  const colors = paint();
  const rows = () => MONTHLY[symbol()];
  const shown = () => (hover() == null ? undefined : rows()[hover()!]);
  const name = () => CAL_SYMBOLS.find((option) => option.value === symbol())!.label;
  const reach = () => Math.max(...rows().map((row) => Math.abs(row.ret)));
  const total = () => (rows().reduce((value, row) => value * (1 + row.ret / 100), 1) - 1) * 100;
  const best = () => rows().reduce((a, b) => (b.ret > a.ret ? b : a));
  const worst = () => rows().reduce((a, b) => (b.ret < a.ret ? b : a));
  const gains = () => rows().filter((row) => row.ret > 0).length;
  const compact = () => width() > 0 && width() < 350;
  const ramp = [colors.danger, colors.mid, colors.accent];
  const gutter = compact() ? 32 : 36;
  const totals = compact() ? 44 : 54;
  const yearsOf = (cells: MonthReturn[]) => (value: number) => pct(yearReturn(cells, CAL_YEARS[value]));

  return (
    <DemoCard
      index="04"
      title="Monthly returns"
      note="Seven years of monthly moves in one calendar. Each row compounds to the year total at the right."
    >
      <View style={{ marginLeft: gutter, marginRight: totals }}>
        <Ramp colors={ramp} labels={[`-${fixed(reach(), 1)}%`, "0", `+${fixed(reach(), 1)}%`]} />
      </View>
      <View class="w-full" onLayout={({ bounds }) => width.set(bounds.size.width)}>
        <Plot
          data={rows()}
          xScale={{ type: "band", domain: MONTH_NAMES, paddingInner: 0.1 }}
          yScale={{ type: "band", domain: CAL_YEARS, paddingInner: 0.12 }}
          colorScale={{ type: "diverging", range: ramp }}
          appearGeneration={symbol()}
          motion={{
            appear: { duration: 700, easing: "easeOut" },
            update: { duration: 450, easing: "easeInOut" },
            enter: { duration: 120 },
            exit: { duration: 160 },
            pointer: { stiffness: 380, damping: 34 },
          }}
          accessibilityLabel={`${name()} monthly returns since 2020: best ${best().month} ${best().year} at ${pct(best().ret)}, worst ${worst().month} ${worst().year} at ${pct(worst().ret)}`}
          accessibilityValue={{
            text: shown() && `${shown()!.month} ${shown()!.year}: ${pct(shown()!.ret)}`,
          }}
          onHoverChange={({ index: next }) => hover.set(next)}
          focusVisibleStyle={focusStyle()}
          class="w-full"
          style={{
            height: CAL_YEARS.length * (compact() ? 23 : 27),
            marginLeft: gutter,
            marginRight: totals,
            marginTop: 22,
          }}
        >
          <Cell
            x="month"
            y="year"
            value="ret"
            cornerRadii={2}
            stagger={0.45}
            inactiveOpacity={0.4}
            label={compact() ? undefined : (row: MonthReturn) => tenths(row.ret)}
            labelClass="font-mono text-[9px] font-bold text-primary-foreground"
            hoverCellClass="rounded-[2px]"
            hoverCellStyle={{ outlineWidth: 1.5, outlineOffset: 1.5, outlineColor: colors.text }}
          />
          <PlotAxis
            placement="top"
            ticks={compact() ? 4 : 12}
            labelStyle={{ ...axisStyle(), fontSize: compact() ? 8.5 : 9.5, lineHeight: 13, paddingBottom: 5 }}
          />
          <PlotAxis
            placement="left"
            labelStyle={{
              ...axisStyle(),
              fontSize: compact() ? 8.5 : 9.5,
              width: gutter,
              paddingRight: 7,
              textAlign: "right",
            }}
          />
          <PlotAxis
            placement="right"
            format={yearsOf(rows())}
            labelStyle={{
              ...axisStyle(),
              fontSize: compact() ? 8.5 : 9.5,
              width: totals,
              paddingLeft: 7,
              textAlign: "right",
              color: colors.muted,
            }}
          />
        </Plot>
      </View>
      <Figures
        items={[
          { label: "Best month", value: `${best().month} ${best().year} ${pct(best().ret)}`, tone: "up" },
          { label: "Worst month", value: `${worst().month} ${worst().year} ${pct(worst().ret)}`, tone: "down" },
          { label: "Up months", value: `${gains()} / ${rows().length}` },
        ]}
      />
      <ChartFooter>
        <Readout
          kicker={shown() ? `${shown()!.month.toUpperCase()} ${shown()!.year}` : `${name().toUpperCase()} / 2020-2026`}
          value={pct(shown()?.ret ?? total())}
          detail={
            shown()
              ? `${name()} / ${shown()!.year} ${pct(yearReturn(rows(), shown()!.year))}`
              : "Total return, months compounded"
          }
          tone={(shown()?.ret ?? total()) >= 0 ? "up" : "down"}
        />
        <Segmented
          accessibilityLabel="Monthly return symbol"
          options={CAL_SYMBOLS}
          value={symbol()}
          onChange={(next) => {
            symbol.set(next);
            hover.set(null);
          }}
        />
      </ChartFooter>
    </DemoCard>
  );
}

const SLOTS = ["9:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const MARKETS = [
  { value: "US", label: "US" },
  { value: "HK", label: "HK" },
] as const;
type Market = (typeof MARKETS)[number]["value"];
const INTRADAY: Record<Market, (number | null)[]> = {
  US: [1, 0.74, 0.6, 0.52, 0.46, 0.42, 0.4, 0.41, 0.45, 0.5, 0.58, 0.72, 1.05],
  HK: [1, 0.7, 0.56, 0.5, 0.58, null, null, 0.66, 0.5, 0.46, 0.5, 0.6, 0.84],
};
const BUSY = [0.92, 1, 0.97, 1.03, 1.1];
const OPENING: Record<Market, number> = { US: 46, HK: 21 };
type HalfHour = { day: string; slot: string; trades: number };

function activity(market: Market): HalfHour[] {
  const next = random(market === "US" ? 5 : 13);
  return WEEKDAYS.flatMap((day, dayIndex) =>
    SLOTS.flatMap((slot, slotIndex) => {
      const shape = INTRADAY[market][slotIndex];
      if (shape == null) return [];
      return [{
        day,
        slot,
        trades: Math.round(OPENING[market] * shape * BUSY[dayIndex] * (0.9 + next() * 0.2) * 10) / 10,
      }];
    }),
  );
}

const ACTIVITY: Record<Market, HalfHour[]> = { US: activity("US"), HK: activity("HK") };
const slotEnd = (slot: string) => {
  const [hour, minute] = slot.split(":").map(Number);
  return minute === 30 ? `${hour + 1}:00` : `${hour}:30`;
};

export function AnalysisTradingActivity() {
  const market = signal<Market>("US");
  const hover = signal<number | null>(null);
  const width = signal(0);
  const colors = paint();
  const rows = () => ACTIVITY[market()];
  const shown = () => (hover() == null || hover()! >= rows().length ? undefined : rows()[hover()!]);
  const dayTotal = (day: string) => rows().reduce((sum, row) => (row.day === day ? sum + row.trades : sum), 0);
  const perDay = () => rows().reduce((sum, row) => sum + row.trades, 0) / WEEKDAYS.length;
  const busiest = () => rows().reduce((a, b) => (b.trades > a.trades ? b : a));
  const quietest = () => rows().reduce((a, b) => (b.trades < a.trades ? b : a));
  const meanAt = (slot: string) => {
    const at = rows().filter((row) => row.slot === slot);
    return at.reduce((sum, row) => sum + row.trades, 0) / at.length;
  };
  const compact = () => width() > 0 && width() < 350;
  const ramp = [colors.low, colors.accent];

  return (
    <DemoCard
      index="05"
      title="Trading activity"
      note="Trades per half hour across a trading week. The sequence runs from the quiet open of the day to the closing burst."
    >
      <View style={{ marginLeft: compact() ? 32 : 36 }}>
        <Ramp colors={ramp} labels={[`${thousands(quietest().trades)} QUIETEST`, `${thousands(busiest().trades)} BUSIEST`]} />
      </View>
      <View class="w-full" onLayout={({ bounds }) => width.set(bounds.size.width)}>
        <Plot
          data={rows()}
          xScale={{ type: "band", domain: SLOTS, paddingInner: 0.14 }}
          yScale={{ type: "band", domain: WEEKDAYS, paddingInner: 0.14 }}
          colorScale={{ type: "sequential", range: ramp }}
          appearGeneration={market()}
          motion={{
            appear: { duration: 650, easing: "easeOut" },
            update: { duration: 450, easing: "easeInOut" },
            enter: { duration: 120 },
            exit: { duration: 160 },
            pointer: { stiffness: 380, damping: 34 },
          }}
          accessibilityLabel={`Trades per half hour in ${market()}: busiest ${busiest().day} at ${busiest().slot} with ${thousands(busiest().trades)}, quietest ${quietest().day} at ${quietest().slot}`}
          accessibilityValue={{
            text: shown() && `${shown()!.day} ${shown()!.slot}: ${thousands(shown()!.trades)} trades`,
          }}
          onHoverChange={({ index: next }) => hover.set(next)}
          focusVisibleStyle={focusStyle()}
          class="w-full"
          style={{
            height: WEEKDAYS.length * (compact() ? 25 : 28),
            marginLeft: compact() ? 32 : 36,
            marginTop: 22,
          }}
        >
          <Cell
            x="slot"
            y="day"
            value="trades"
            cornerRadii={3}
            stagger={0.45}
            inactiveOpacity={0.4}
            hoverCellClass="rounded-[3px]"
            hoverCellStyle={{ outlineWidth: 1.5, outlineOffset: 1.5, outlineColor: colors.text }}
          />
          <PlotAxis
            placement="top"
            tickValues={compact() ? [0, 4, 8, 12] : [0, 2, 4, 6, 8, 10, 12]}
            format={(value) => SLOTS[value]}
            labelStyle={{ ...axisStyle(), fontSize: compact() ? 8.5 : 9.5, lineHeight: 13, paddingBottom: 5 }}
          />
          <PlotAxis
            placement="left"
            labelStyle={{
              ...axisStyle(),
              fontSize: compact() ? 8.5 : 9.5,
              width: compact() ? 32 : 36,
              paddingRight: 7,
              textAlign: "right",
            }}
          />
        </Plot>
      </View>
      <Figures
        items={[
          { label: "Busiest", value: `${busiest().day} ${busiest().slot}` },
          { label: "Quietest", value: `${quietest().day} ${quietest().slot}` },
          { label: "Open vs 13:30", value: `${fixed(meanAt("9:30") / meanAt("13:30"), 1)}x` },
        ]}
      />
      <ChartFooter>
        <Readout
          kicker={shown() ? `${shown()!.day.toUpperCase()} ${shown()!.slot}-${slotEnd(shown()!.slot)}` : `${market()} / TRADES PER HALF HOUR`}
          value={thousands(shown()?.trades ?? perDay())}
          detail={
            shown()
              ? `${fixed((shown()!.trades / dayTotal(shown()!.day)) * 100, 1)}% of ${shown()!.day}'s trades`
              : market() === "HK"
                ? "9:30 to 16:00 | closed 12:00 to 13:00 for lunch"
                : "9:30 to 16:00 | one session"
          }
        />
        <Segmented
          accessibilityLabel="Trading activity market"
          options={MARKETS}
          value={market()}
          onChange={(next) => {
            market.set(next);
            hover.set(null);
          }}
        />
      </ChartFooter>
    </DemoCard>
  );
}

const FACTORS = [
  { name: "VALUE", ours: 72, index: 46, peers: 64 },
  { name: "MOMENTUM", ours: 58, index: 62, peers: 40 },
  { name: "QUALITY", ours: 86, index: 55, peers: 71 },
  { name: "SIZE", ours: 34, index: 70, peers: 52 },
  { name: "LOW VOL", ours: 64, index: 42, peers: 78 },
  { name: "YIELD", ours: 48, index: 52, peers: 66 },
] as const;
type Factor = (typeof FACTORS)[number];
const BENCHMARKS = [
  { value: "index", label: "vs Index", name: "Index" },
  { value: "peers", label: "vs Peers", name: "Peers" },
] as const;
type Benchmark = (typeof BENCHMARKS)[number]["value"];
const RADAR_SIZE = 224;
const RADAR_RIM = "76%";
const LABEL_AT = 45;

function factorMean(pick: (factor: Factor) => number) {
  return FACTORS.reduce((sum, factor) => sum + pick(factor), 0) / FACTORS.length;
}

function away(value: number) {
  if (value > 0.01) return "flex-start" as const;
  if (value < -0.01) return "flex-end" as const;
  return "center" as const;
}

export function AnalysisFactorRadar() {
  const benchmark = signal<Benchmark>("index");
  const hover = signal<number | null>(null);
  const colors = paint();
  const shown = () => (hover() == null ? undefined : FACTORS[hover()!]);
  const benchName = () => BENCHMARKS.find((option) => option.value === benchmark())!.name;
  const ours = () => shown()?.ours ?? factorMean((factor) => factor.ours);
  const theirs = () => (shown() ? shown()![benchmark()] : factorMean((factor) => factor[benchmark()]));
  const spread = () => ours() - theirs();
  const lead = FACTORS.reduce((a, b) => (b.ours > a.ours ? b : a));

  return (
    <DemoCard
      index="06"
      title="Factor exposure"
      note="Six portfolio factors against an index or peer set. Hover a spoke or use the arrow keys to read the nearest factor."
    >
      <View class="flex-row flex-wrap items-center justify-center gap-4">
        <View class="relative" style={{ width: RADAR_SIZE, height: RADAR_SIZE }}>
          <Plot
            data={[...FACTORS]}
            yScale={{ type: "linear", domain: [0, 100] }}
            appearGeneration={benchmark()}
            motion={{
              appear: { duration: 650, easing: "easeOut" },
              update: { duration: 400, easing: "easeInOut" },
              enter: { duration: 120 },
              exit: { duration: 160 },
              pointer: { stiffness: 380, damping: 34 },
            }}
            accessibilityLabel={`Factor exposure against the ${benchName().toLowerCase()}, leaning most on ${lead.name} at ${lead.ours}`}
            accessibilityValue={{
              text: shown() && `${shown()!.name}: ${shown()!.ours}, ${benchName().toLowerCase()} ${theirs()}`,
            }}
            onHoverChange={({ index: next }) => hover.set(next)}
            focusVisibleStyle={{ ...focusStyle(), borderRadius: RADAR_SIZE / 2 }}
            style={{ width: RADAR_SIZE, height: RADAR_SIZE }}
          >
            <RadialGrid rings={[25, 50, 75]} outerRadius={RADAR_RIM} style={gridStyle()} />
            <RadialGrid rings={[100]} spokes outerRadius={RADAR_RIM} style={baselineStyle()} />
            <RadialLine
              radius={(factor: Factor) => factor[benchmark()]}
              closed
              outerRadius={RADAR_RIM}
              style={{ fill: "transparent", stroke: colors.muted, strokeWidth: 1.5, strokeDasharray: "4 4" }}
              hoverDotStyle={{
                width: 7,
                height: 7,
                borderRadius: 4,
                borderWidth: 1.5,
                borderColor: colors.surface,
                backgroundColor: colors.muted,
              }}
            />
            <RadialLine
              radius="ours"
              closed
              outerRadius={RADAR_RIM}
              dot
              dotStyle={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.accent }}
              backgroundStyle={{ backgroundColor: colors.soft, opacity: 0.18 }}
              style={{ fill: colors.soft, stroke: colors.accent, strokeWidth: 2 }}
              hoverDotStyle={{
                width: 10,
                height: 10,
                borderRadius: 5,
                borderWidth: 2,
                borderColor: colors.surface,
                backgroundColor: colors.accent,
              }}
            />
          </Plot>
          {FACTORS.map((factor, factorIndex) => {
            const angle = (2 * Math.PI * factorIndex) / FACTORS.length;
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);
            return (
              <View
                style={{
                  position: "absolute",
                  left: `${50 + LABEL_AT * sin}%`,
                  top: `${50 - LABEL_AT * cos}%`,
                  width: 0,
                  height: 0,
                  alignItems: away(sin),
                  justifyContent: away(-cos),
                  pointerEvents: "none",
                }}
              >
                <Text
                  style={{
                    width: 66,
                    numberOfLines: 1,
                    fontSize: 9,
                    fontFamily: mono(),
                    fontWeight: "700",
                    letterSpacing: 0.5,
                    textAlign: sin > 0.01 ? "left" : sin < -0.01 ? "right" : "center",
                    color: hover() === factorIndex ? colors.accent : colors.muted,
                  }}
                >
                  {factor.name}
                </Text>
              </View>
            );
          })}
        </View>
        <View class="min-w-[190px] flex-1 flex-col gap-3">
          <Readout
            kicker={shown()?.name ?? "ALL SIX FACTORS"}
            value={fixed(ours(), 1)}
            detail={`${shown() ? "Score" : "Mean score"} | ${benchName().toLowerCase()} ${fixed(theirs(), 1)}`}
          />
          <LegendRow>
            <LineKey color={colors.accent} label="Portfolio" />
            <LineKey color={colors.muted} label={benchName()} />
          </LegendRow>
          <Figures
            items={[
              { label: "Spread", value: signed(spread(), 1), tone: spread() >= 0 ? "up" : "down" },
              { label: "Lead", value: lead.name },
            ]}
          />
        </View>
      </View>
      <ChartFooter>
        <Text class="min-w-[190px] flex-1 text-[11px] leading-relaxed text-muted-foreground">
          {`PORTFOLIO MEAN ${fixed(factorMean((factor) => factor.ours), 1)} / ${benchName().toUpperCase()} MEAN ${fixed(factorMean((factor) => factor[benchmark()]), 1)}`}
        </Text>
        <Segmented
          accessibilityLabel="Factor benchmark"
          options={BENCHMARKS}
          value={benchmark()}
          onChange={(next) => {
            benchmark.set(next);
            hover.set(null);
          }}
        />
      </ChartFooter>
    </DemoCard>
  );
}

const WATCH_SYMBOLS = [
  ["AAPL", "Apple"],
  ["MSFT", "Microsoft"],
  ["NVDA", "NVIDIA"],
  ["AMZN", "Amazon"],
  ["GOOGL", "Alphabet"],
  ["META", "Meta Platforms"],
  ["TSLA", "Tesla"],
  ["AVGO", "Broadcom"],
  ["ORCL", "Oracle"],
  ["AMD", "Advanced Micro Devices"],
  ["NFLX", "Netflix"],
  ["ADBE", "Adobe"],
  ["CRM", "Salesforce"],
  ["SHOP", "Shopify"],
] as const;
const WATCH_SPANS = [
  { value: "1D", label: "1D", points: 36 },
  { value: "1W", label: "1W", points: 30 },
  { value: "1M", label: "1M", points: 24 },
] as const;
type WatchSpan = (typeof WATCH_SPANS)[number]["value"];
type Close = { close: number };

function walk(seed: number, length: number): Close[] {
  const next = random(seed);
  let value = 100;
  return Array.from({ length }, () => ({ close: (value *= 1 + (next() - 0.49) * 0.024) }));
}

const WATCHLIST = WATCH_SYMBOLS.map(([symbol, name], indexValue) => {
  const scale = 40 + random(97 * (indexValue + 1))() * 460;
  return {
    symbol,
    name,
    scale,
    closes: Object.fromEntries(
      WATCH_SPANS.map((span, spanIndex) => [span.value, walk(7919 * (indexValue + 1) + 104729 * spanIndex, span.points)]),
    ) as Record<WatchSpan, Close[]>,
  };
});

export function AnalysisWatchlist() {
  const span = signal<WatchSpan>("1D");
  const colors = paint();
  const change = (row: (typeof WATCHLIST)[number]) => {
    const closes = row.closes[span()];
    return (closes[closes.length - 1].close / closes[0].close - 1) * 100;
  };
  const up = () => WATCHLIST.filter((row) => change(row) >= 0).length;
  const meanMove = () => WATCHLIST.reduce((sum, row) => sum + change(row), 0) / WATCHLIST.length;

  return (
    <DemoCard
      index="07"
      title="Watchlist"
      note="Compact sparklines for the names followed through the day, week or month. Scroll the full list; every row keeps its own scale."
    >
      <PlotAppearScope id="analysis-watchlist">
        <Scroll class="h-[272px] w-full" contentClass="min-w-0">
          <View class="min-w-0 flex-col">
            {WATCHLIST.map((row) => {
              const move = change(row);
              const closes = row.closes[span()];
              const tone = move >= 0 ? colors.accent : colors.danger;
              const last = (closes[closes.length - 1].close / closes[0].close) * row.scale;
              return (
                <View class="flex-row items-center gap-3 border-b border-border py-2">
                  <View class="w-[92px] flex-col gap-0.5">
                    <Text class="font-mono text-xs font-bold text-foreground">{row.symbol}</Text>
                    <Text class="text-[10px] leading-tight text-muted-foreground" style={{ numberOfLines: 1 }}>
                      {row.name}
                    </Text>
                  </View>
                  <View class="min-w-[90px] flex-1">
                    <Plot
                      data={closes}
                      y="close"
                      interactive={false}
                      appearGeneration={`${row.symbol}-${span()}`}
                      motion={{ appear: { duration: 500, easing: "easeOut" } }}
                      accessibilityLabel={`${row.symbol}, ${span()}: ${pct(move)}`}
                      class="w-full"
                      style={{ height: 30 }}
                    >
                      <Grid
                        y={[closes[0].close]}
                        style={{ stroke: colors.rule, strokeWidth: 1, strokeDasharray: "2 3", opacity: 0.7 }}
                      />
                      <Area style={{ fill: tone, opacity: 0.13 }} />
                      <Line style={{ stroke: tone, strokeWidth: 1.5 }} />
                    </Plot>
                  </View>
                  <View class="w-[68px] flex-col items-end gap-0.5">
                    <Text class="font-mono text-xs font-bold text-foreground">${fixed(last)}</Text>
                    <Text style={{ color: tone }} class="font-mono text-[10px] font-bold">
                      {pct(move)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </Scroll>
      </PlotAppearScope>
      <ChartFooter>
        <Readout
          kicker={`${WATCHLIST.length} SYMBOLS / ${span()}`}
          value={`${up()} UP / ${WATCHLIST.length - up()} DOWN`}
          detail={`Mean move ${pct(meanMove())} | scroll the list for every row`}
          tone={meanMove() >= 0 ? "up" : "down"}
        />
        <Segmented
          accessibilityLabel="Watchlist period"
          options={WATCH_SPANS}
          value={span()}
          onChange={(next) => span.set(next)}
        />
      </ChartFooter>
    </DemoCard>
  );
}
