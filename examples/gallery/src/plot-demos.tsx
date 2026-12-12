import type { JSX } from "nsh";
import { Text, View } from "nsh";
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

function ScenarioCell(props: { children: JSX.Element }) {
  return <View class="min-w-0 flex-1 basis-full xl:basis-[520px]">{props.children}</View>;
}

function ScenarioSection(props: {
  index: string;
  title: string;
  note: string;
  children: JSX.Element;
}) {
  return (
    <View class="w-full flex-col gap-4 border-t-2 border-border pt-6">
      <View class="flex-row flex-wrap items-end justify-between gap-3">
        <View class="min-w-0 gap-1">
          <Text class="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-accent-foreground">
            {`${props.index} / SCENARIO GROUP`}
          </Text>
          <Text role="header" accessibilityLevel={2} class="font-mono text-2xl font-bold tracking-tight">
            {props.title}
          </Text>
          <Muted class="max-w-[720px]">{props.note}</Muted>
        </View>
        <Text class="border-2 border-border bg-card px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
          CHROMIUM / READY
        </Text>
      </View>
      <View class="w-full flex-row flex-wrap items-stretch gap-4">{props.children}</View>
    </View>
  );
}

function Stat(props: { label: string; value: string; note: string }) {
  return (
    <View class="min-w-[140px] flex-1 flex-col gap-1 border-l-2 border-border pl-3">
      <Text class="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        {props.label}
      </Text>
      <Text class="font-mono text-xl font-bold tracking-tight text-foreground">{props.value}</Text>
      <Text class="text-[10px] leading-relaxed text-muted-foreground">{props.note}</Text>
    </View>
  );
}

export function PlotDemo() {
  return (
    <View class="w-full gap-8">
      <View class="w-full flex-col gap-4 border-2 border-foreground bg-card p-5">
        <View class="flex-row flex-wrap items-start justify-between gap-4">
          <View class="min-w-0 flex-[2] basis-full gap-2 lg:basis-[520px]">
            <Text class="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-accent-foreground">
              NSH / PLOT + CHART SYSTEM
            </Text>
            <Text role="header" accessibilityLevel={1} class="font-mono text-3xl font-bold tracking-tight">
              21 chart scenarios.
            </Text>
            <Muted class="max-w-[760px]">
              The same native Plot engine, now exercised across market, structural and analytical chart
              families: axes, grids, dual scales, marks, hover, keyboard selection, accessible values and
              responsive readouts. No ASCII mirror substitutes for native paint.
            </Muted>
          </View>
          <View class="min-w-[190px] flex-1 gap-1 border-2 border-border bg-background p-3">
            <Text class="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              VERIFICATION
            </Text>
            <Text class="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
              ASIDE / CHROMIUM
            </Text>
            <Text class="text-[10px] leading-relaxed text-muted-foreground">
              Each card is rendered by the packaged NSH web runtime.
            </Text>
          </View>
        </View>
        <View class="flex-row flex-wrap gap-4 border-t border-border pt-4">
          <Stat label="SCENARIOS" value="21" note="Official gallery coverage" />
          <Stat label="FAMILIES" value="03" note="Market, structure, analysis" />
          <Stat label="MARKS" value="17" note="Native Plot mark vocabulary" />
          <Stat label="FALLBACKS" value="00" note="No ASCII mirror overlay" />
        </View>
      </View>

      <ScenarioSection
        index="01"
        title="Market and time series"
        note="Streaming and historical market charts: line, depth, drawdown, candles, dual-axis volume and segment margins."
      >
        <ScenarioCell><MarketLivePrice /></ScenarioCell>
        <ScenarioCell><MarketOrderBookDepth /></ScenarioCell>
        <ScenarioCell><MarketDrawdown /></ScenarioCell>
        <ScenarioCell><MarketCandles /></ScenarioCell>
        <ScenarioCell><MarketVolumePrice /></ScenarioCell>
        <ScenarioCell><MarketRevenueMargin /></ScenarioCell>
      </ScenarioSection>

      <ScenarioSection
        index="02"
        title="Part-to-whole and structure"
        note="Rings, pies, grouped and stacked bars, waterfalls, funnels, flows, treemaps and allocation maps."
      >
        <ScenarioCell><StructureCapacityRings /></ScenarioCell>
        <ScenarioCell><StructureRevenueShare /></ScenarioCell>
        <ScenarioCell><StructureSalesBars /></ScenarioCell>
        <ScenarioCell><StructureProfitBridge /></ScenarioCell>
        <ScenarioCell><StructureConversionFunnel /></ScenarioCell>
        <ScenarioCell><StructureIncomeFlows /></ScenarioCell>
        <ScenarioCell><StructureMarketMap /></ScenarioCell>
        <ScenarioCell><StructureAllocationMap /></ScenarioCell>
      </ScenarioSection>

      <ScenarioSection
        index="03"
        title="Comparison and analysis"
        note="Risk and return, analyst targets, correlation, seasonality, activity, factor exposure and sparkline watchlists."
      >
        <ScenarioCell><AnalysisRiskReturn /></ScenarioCell>
        <ScenarioCell><AnalysisPriceTargets /></ScenarioCell>
        <ScenarioCell><AnalysisCorrelationMatrix /></ScenarioCell>
        <ScenarioCell><AnalysisMonthlyReturns /></ScenarioCell>
        <ScenarioCell><AnalysisTradingActivity /></ScenarioCell>
        <ScenarioCell><AnalysisFactorRadar /></ScenarioCell>
        <ScenarioCell><AnalysisWatchlist /></ScenarioCell>
      </ScenarioSection>
    </View>
  );
}
