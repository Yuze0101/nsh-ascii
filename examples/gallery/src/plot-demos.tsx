import type { JSX } from "nsh";
import { effect, signal, Text, View } from "nsh";
import { ScrollArea } from "nsh-ascii";
import {
  AnalysisCorrelationMatrix,
  AnalysisFactorRadar,
  AnalysisMonthlyReturns,
  AnalysisPriceTargets,
  AnalysisRiskReturn,
  AnalysisTradingActivity,
  AnalysisWatchlist,
} from "./chart-demos/analysis";
import {
  MarketCandles,
  MarketDrawdown,
  MarketLivePrice,
  MarketOrderBookDepth,
  MarketRevenueMargin,
  MarketVolumePrice,
} from "./chart-demos/market";
import {
  StructureAllocationMap,
  StructureCapacityRings,
  StructureConversionFunnel,
  StructureIncomeFlows,
  StructureMarketMap,
  StructureProfitBridge,
  StructureRevenueShare,
  StructureSalesBars,
} from "./chart-demos/structure";
import { Muted } from "./ui";

type PlotScenario = {
  id: string;
  code: string;
  title: string;
  group: string;
  note: string;
  render: () => JSX.Element;
};

const SCENARIOS: PlotScenario[] = [
  { id: "live-price", code: "01", title: "Live price", group: "Market and time series", note: "Streaming line with a rolling high-low channel and a pauseable tick.", render: () => <MarketLivePrice /> },
  { id: "order-book-depth", code: "02", title: "Order book depth", group: "Market and time series", note: "Step areas on both sides of the spread, with range and side readouts.", render: () => <MarketOrderBookDepth /> },
  { id: "drawdown", code: "03", title: "Drawdown", group: "Market and time series", note: "Portfolio value over its underwater plot, with the worst run marked.", render: () => <MarketDrawdown /> },
  { id: "daily-candles", code: "04", title: "Daily candles", group: "Market and time series", note: "Open-close bodies, high-low wicks and matching volume bands.", render: () => <MarketCandles /> },
  { id: "volume-and-price", code: "05", title: "Volume and price", group: "Market and time series", note: "Shares and close price on aligned dual scales.", render: () => <MarketVolumePrice /> },
  { id: "revenue-and-margin", code: "06", title: "Revenue and margin", group: "Market and time series", note: "Revenue bars and net margin share one zero line across five quarters.", render: () => <MarketRevenueMargin /> },
  { id: "capacity", code: "07", title: "Capacity", group: "Part-to-whole and structure", note: "Rings of live load against each resource limit.", render: () => <StructureCapacityRings /> },
  { id: "revenue-by-region", code: "08", title: "Revenue by region", group: "Part-to-whole and structure", note: "Donut and pie views with labeled, keyboard-readable slices.", render: () => <StructureRevenueShare /> },
  { id: "sales", code: "09", title: "Sales", group: "Part-to-whole and structure", note: "Grouped and stacked monthly sales with channel mix.", render: () => <StructureSalesBars /> },
  { id: "profit-bridge", code: "10", title: "Profit bridge", group: "Part-to-whole and structure", note: "Revenue walks through signed changes to net profit.", render: () => <StructureProfitBridge /> },
  { id: "conversion-funnel", code: "11", title: "Conversion funnel", group: "Part-to-whole and structure", note: "Stage widths, drop-offs and channel switching on one scale.", render: () => <StructureConversionFunnel /> },
  { id: "income-flows", code: "12", title: "Income flows", group: "Part-to-whole and structure", note: "Segments feed revenue, profit and net income in one Sankey.", render: () => <StructureIncomeFlows /> },
  { id: "market-map", code: "13", title: "Market map", group: "Part-to-whole and structure", note: "Sector treemap sized by cap and colored by period return.", render: () => <StructureMarketMap /> },
  { id: "allocation", code: "14", title: "Allocation", group: "Part-to-whole and structure", note: "A live asset hierarchy, from today to a year ago.", render: () => <StructureAllocationMap /> },
  { id: "risk-vs-return", code: "15", title: "Risk vs return", group: "Comparison and analysis", note: "Holdings as market-cap bubbles across volatility and return.", render: () => <AnalysisRiskReturn /> },
  { id: "price-targets", code: "16", title: "Price targets", group: "Comparison and analysis", note: "Analyst targets, street range and prior mean in one readout.", render: () => <AnalysisPriceTargets /> },
  { id: "holdings-correlation", code: "17", title: "Holdings correlation", group: "Comparison and analysis", note: "Pairwise daily-return correlation across the holdings.", render: () => <AnalysisCorrelationMatrix /> },
  { id: "monthly-returns", code: "18", title: "Monthly returns", group: "Comparison and analysis", note: "A year-by-month heatmap with compounded annual totals.", render: () => <AnalysisMonthlyReturns /> },
  { id: "trading-activity", code: "19", title: "Trading activity", group: "Comparison and analysis", note: "Half-hour trade counts across the trading week.", render: () => <AnalysisTradingActivity /> },
  { id: "factor-exposure", code: "20", title: "Factor exposure", group: "Comparison and analysis", note: "Portfolio and index factors on a shared radar.", render: () => <AnalysisFactorRadar /> },
  { id: "watchlist", code: "21", title: "Watchlist", group: "Comparison and analysis", note: "Compact sparklines for every followed symbol.", render: () => <AnalysisWatchlist /> },
];

const GROUPS = [
  { index: "01", title: "Market and time series", note: "Streaming and historical market charts: line, depth, drawdown, candles, dual-axis volume and segment margins." },
  { index: "02", title: "Part-to-whole and structure", note: "Rings, pies, grouped and stacked bars, waterfalls, funnels, flows, treemaps and allocation maps." },
  { index: "03", title: "Comparison and analysis", note: "Risk and return, analyst targets, correlation, seasonality, activity, factor exposure and sparkline watchlists." },
];

export function PlotDemo() {
  const active = signal(SCENARIOS[0].id);
  const ready = signal(false);
  const shown = signal(SCENARIOS[0].id);
  effect(() => {
    const id = active();
    ready.set(false);
    const frame = setTimeout(() => {
      if (active() !== id) return;
      shown.set(id);
      ready.set(true);
    }, 0);
    return () => clearTimeout(frame);
  });
  const current = () => SCENARIOS.find((scenario) => scenario.id === active()) ?? SCENARIOS[0];
  const mounted = () => SCENARIOS.find((scenario) => scenario.id === shown()) ?? SCENARIOS[0];
  const index = () => Math.max(0, SCENARIOS.findIndex((scenario) => scenario.id === current().id));
  const move = (delta: number) => {
    const next = (index() + delta + SCENARIOS.length) % SCENARIOS.length;
    active.set(SCENARIOS[next].id);
  };
  const group = () => GROUPS.find((entry) => entry.title === current().group) ?? GROUPS[0];

  return (
    <View class="w-full min-w-0 gap-5">
      <View class="hidden w-full min-w-0 flex-col gap-3 border-2 border-foreground bg-card p-4 sm:flex">
        <View class="flex-row flex-wrap items-start justify-between gap-3">
          <View class="min-w-0 flex-[2] basis-full gap-2 lg:basis-[480px]">
            <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-accent-foreground">NSH / PLOT + CHART SYSTEM</Text>
            <Text role="header" accessibilityLevel={1} class="font-mono text-lg font-bold tracking-tight sm:text-3xl">21 chart scenarios.</Text>
            <Muted class="hidden max-w-[760px] sm:flex">
              One native scenario mounts at a time. Choose from 21 market, structure and analysis charts.
            </Muted>
          </View>
          <View class="items-end gap-1">
            <Text class="font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{`VIEWING / ${current().code} OF 21`}</Text>
            <Text class="font-mono text-[11px] uppercase tracking-widest text-accent-foreground">{`${group().index} / ${group().title}`}</Text>
          </View>
        </View>
      </View>

      <View class="w-full min-w-0 flex-col gap-2">
        <View class="flex-row flex-wrap items-center justify-between gap-2">
          <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-accent-foreground sm:text-muted-foreground">NSH / PLOT / 21 SCENARIOS</Text>
          <Text class="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{`${current().code} / ${current().title}`}</Text>
        </View>
        <ScrollArea orientation="horizontal" class="w-full">
          <View class="flex-row flex-nowrap gap-1 pb-1">
            {SCENARIOS.map((scenario) => {
              const selected = scenario.id === current().id;
              return (
                <View
                  role="button"
                  accessibilityLabel={`${scenario.code} / ${scenario.title} scenario`}
                  accessibilityState={{ selected }}
                  class={`h-8 shrink-0 flex-row items-center gap-1 border px-2.5 ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground"
                  }`}
                  onPress={() => active.set(scenario.id)}
                >
                  <Text class="font-mono text-[11px] font-bold uppercase tracking-wider">{`${scenario.code} ${scenario.title}`}</Text>
                </View>
              );
            })}
          </View>
        </ScrollArea>
      </View>

      <View class="w-full min-w-0 flex-col gap-3">
        <View class="hidden flex-row flex-wrap items-start justify-between gap-2 border-y-2 border-border py-2 sm:flex">
          <Text class="min-w-0 flex-[1] basis-[220px] font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent-foreground">{`SCENARIO ${current().code} / ${current().title.toUpperCase()}`}</Text>
          <Text class="hidden min-w-0 flex-[2] basis-[260px] text-[11px] leading-relaxed text-muted-foreground sm:flex">{current().note}</Text>
        </View>
        <Text class="text-[11px] leading-relaxed text-muted-foreground sm:hidden">{current().note}</Text>
        <View class="w-full min-w-0">
          {ready() ? (
            mounted().render()
          ) : (
            <View
              class="h-[420px] w-full items-center justify-center border-2 border-border bg-card"
              accessibilityLabel={`Loading ${current().title}`}
            >
              <Text class="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {`LOADING / ${current().title.toUpperCase()}`}
              </Text>
            </View>
          )}
        </View>
        <View class="flex-row flex-wrap items-stretch justify-between gap-3 border-t border-border pt-3">
          <View
            role="button"
            accessibilityLabel="Previous chart scenario"
            class="min-w-[220px] flex-1 gap-1 border-2 border-border bg-card p-4 hover:border-primary"
            onPress={() => move(-1)}
          >
            <Text class="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{"<- PREVIOUS"}</Text>
            <Text class="font-mono text-sm font-bold uppercase">{SCENARIOS[(index() - 1 + SCENARIOS.length) % SCENARIOS.length].title}</Text>
          </View>
          <View
            role="button"
            accessibilityLabel="Next chart scenario"
            class="min-w-[220px] flex-1 items-end gap-1 border-2 border-border bg-card p-4 hover:border-primary"
            onPress={() => move(1)}
          >
            <Text class="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{"NEXT ->"}</Text>
            <Text class="font-mono text-sm font-bold uppercase">{SCENARIOS[(index() + 1) % SCENARIOS.length].title}</Text>
          </View>
        </View>
      </View>

      <View class="w-full min-w-0 flex-col gap-2 border-2 border-border bg-card p-3">
        <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-accent-foreground">SCENARIO INDEX / 21</Text>
        {GROUPS.map((entry) => (
          <View class="w-full flex-col gap-1.5 border-t border-border pt-2">
            <View class="flex-row flex-wrap items-baseline justify-between gap-2">
              <Text class="font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{`${entry.index} / ${entry.title}`}</Text>
              <Text class="font-mono text-[11px] text-muted-foreground">{`${SCENARIOS.filter((scenario) => scenario.group === entry.title).length} CHARTS`}</Text>
            </View>
            <View class="flex-row flex-wrap gap-x-2 gap-y-1">
              {SCENARIOS.filter((scenario) => scenario.group === entry.title).map((scenario) => (
                <Text class="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{`${scenario.code} ${scenario.title}`}</Text>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
