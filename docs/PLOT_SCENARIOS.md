# Plot and chart scenario contract

The Plot showcase is complete only when every scenario below is mounted in the
TSX gallery and has its own axes, grid, labels, interaction and accessible
description. This list mirrors the official NSH gallery's Charts page.

## Market and time series

| Scenario | Required behavior |
|---|---|
| Live price | Streaming line, pause/resume, newest point, high/low/range readout. |
| Order book depth | Step areas on both sides of the spread, hover side readout, range toggle. |
| Drawdown | Value line over an underwater plot, hover/keyboard day readout. |
| Candles | Open/close bodies over high/low wicks, volume plot, period toggle. |
| Volume and price | Bars and a line on aligned dual y scales, period toggle. |
| Revenue and margin | Revenue bars and margin line with zero aligned, segment toggle. |

## Part-to-whole and structure

| Scenario | Required behavior |
|---|---|
| Capacity rings | Multiple arc gauges with period toggle and numeric readout. |
| Revenue share | Donut/pie toggle, slice labels, hover slice readout. |
| Sales bars | Side-by-side and stacked modes, per-bar and per-stack values. |
| Profit bridge | Waterfall bars, signed steps, totals, quarter toggle. |
| Conversion funnel | Centered stage bars, conversion/drop labels, channel toggle. |
| Income flows | Sankey from revenue segments to net income, quarter toggle. |
| Market map | Sector treemap sized by market cap, colored by period change. |
| Allocation | Nested treemap of asset classes and positions, period toggle. |

## Comparison and analysis

| Scenario | Required behavior |
|---|---|
| Risk vs return | Bubble plot sized by market cap, hover/keyboard readout, period toggle. |
| Price targets | Dot plot of analyst targets, list toggle, hover/keyboard stock readout. |
| Correlation | Heatmap matrix, hover/keyboard pair readout, lookback toggle. |
| Monthly returns | Calendar heatmap by year/month, symbol toggle. |
| Trading activity | Weekday by half-hour heatmap, market toggle, lunch gaps. |
| Factor radar | Multi-series radar, benchmark toggle, nearest-factor readout. |
| Watchlist | Sparkline rows, period toggle, accessible value summaries. |

## Shared quality bar

- No ASCII mirror overlay stands in for native Plot paint.
- Every chart uses printable-ASCII labels and theme tokens.
- Every chart has one accessible image/list description and readable values.
- Hover and keyboard selection report the same underlying row.
- Toggles preserve the chart's scale semantics and update labels.
- Charts fill their card width and reflow at compact widths.
- The page must render in Chromium (Aside) without Safari-specific fallbacks.

## Reusable recipes

The Rust crate also exports `WaterfallChart`, `FunnelChart`,
`CandlestickChart`, `HeatmapChart` and `RadarChart`. They use the same native
Plot engine, events, motion and accessibility behavior as the raw plot marks.
The showcase composes the scenarios directly so each keeps its own data model
while the recipes provide compact APIs for application code.
