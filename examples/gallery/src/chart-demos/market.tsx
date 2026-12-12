import type { JSX, TextStyle, ViewStyle } from "nsh";
import { cleanup, signal, Text, token, View } from "nsh";
import {
  Area,
  Bar,
  Button,
  Card,
  Grid,
  Line,
  Plot,
  PlotAxis,
  PlotLabel,
  Rule,
} from "nsh-ascii";

/**
 * Market and time-series showcase cards.
 *
 * The data is deterministic and synthetic. Every chart keeps the official
 * NSH gallery's core reading model: the row under the pointer is also the row
 * the keyboard can step through, and the controls change the visible period or
 * segment without remounting the card.
 */

type Tone = "up" | "down";
type MarketPalette = {
  ink: string;
  paper: string;
  surface: string;
  muted: string;
  faint: string;
  border: string;
  accent: string;
  accentSoft: string;
  series: string;
  up: string;
  down: string;
};

const palette = (): MarketPalette => ({
  ink: token("foreground"),
  paper: token("background"),
  surface: token("card"),
  muted: token("muted-foreground"),
  faint: token("muted-foreground"),
  border: token("border"),
  accent: token("primary"),
  accentSoft: token("chart-2"),
  series: token("foreground"),
  up: token("accent-foreground"),
  down: token("destructive"),
});

const alpha = (color: string, opacity: number) => {
  const byte = Math.max(0, Math.min(255, Math.round(opacity * 255)));
  const suffix = byte.toString(16).padStart(2, "0");
  const value = color.trim();
  if (/^#[0-9a-f]{8}$/i.test(value)) return `${value.slice(0, 7)}${suffix}`;
  if (/^#[0-9a-f]{6}$/i.test(value)) return `${value}${suffix}`;
  return value;
};

const fixed = (value: number, digits = 2) => value.toFixed(digits);
const signed = (value: number, digits = 2) =>
  `${value >= 0 ? "+" : "-"}${Math.abs(value).toFixed(digits)}`;
const count = (value: number) => Math.round(value).toLocaleString("en-US");
const shares = (millions: number) =>
  millions >= 1000
    ? `${fixed(millions / 1000, millions % 1000 === 0 ? 0 : 1)}B`
    : `${fixed(millions, 0)}M`;

/** Grid values at a nice step (1, 2 or 5 x 10^k) strictly inside lo..hi. */
function ticks(low: number, high: number, want = 4) {
  if (!Number.isFinite(low) || !Number.isFinite(high) || high <= low) return [];
  const raw = (high - low) / want;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step =
    [1, 2, 2.5, 5, 10]
      .map((multiple) => multiple * magnitude)
      .find((candidate) => candidate >= raw) ?? raw;
  const out: number[] = [];
  for (let value = Math.ceil(low / step) * step; value < high; value += step) {
    if (value > low) out.push(Math.round(value / step) * step);
  }
  return out;
}

/** A repeatable stream of numbers in [0, 1). */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state % 100000) / 100000;
  };
}

const axisText = (): TextStyle => ({
  fontFamily: "monospace",
  fontSize: 10,
  fontWeight: "500",
  color: palette().muted,
});

const below = (): TextStyle => ({
  ...axisText(),
  lineHeight: 13,
  paddingTop: 7,
});

const tipCard = (): ViewStyle => {
  const p = palette();
  return {
    minWidth: 112,
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: p.border,
    backgroundColor: p.surface,
  };
};

const tipTitle = (): TextStyle => {
  const p = palette();
  return {
    fontFamily: "monospace",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.7,
    color: p.muted,
  };
};

const chartStyle = (
  height: number,
  margins: { left?: number; right?: number; bottom?: number } = {},
): ViewStyle => ({
  width: "auto",
  alignSelf: "stretch",
  height,
  minHeight: 0,
  marginLeft: margins.left ?? 0,
  marginRight: margins.right ?? 0,
  marginBottom: margins.bottom ?? 0,
  borderWidth: 0,
  backgroundColor: "transparent",
});

const gridStyle = (): ViewStyle => {
  const p = palette();
  return {
    stroke: p.border,
    strokeWidth: 1,
    opacity: 0.55,
  };
};

const baselineStyle = (): ViewStyle => {
  const p = palette();
  return {
    stroke: p.ink,
    strokeWidth: 1,
    opacity: 0.3,
  };
};

const referenceStyle = (): ViewStyle => {
  const p = palette();
  return {
    stroke: p.muted,
    strokeWidth: 1,
    strokeDasharray: "2 3",
    opacity: 0.55,
  };
};

const toneInk = (tone: Tone) => (tone === "up" ? palette().up : palette().down);
const toneClass = (tone: Tone) =>
  tone === "up" ? "text-accent-foreground" : "text-destructive";

function MarketCard(props: {
  code: string;
  title: string;
  note: string;
  children: JSX.Element;
}) {
  return (
    <Card
      eyebrow={`MARKET / ${props.code}`}
      title={props.title}
      style={{ width: "100%", minWidth: 0 }}
    >
      <View style={{ width: "100%", minWidth: 0, gap: 12 }}>
        <Text class="text-sm leading-relaxed text-muted-foreground">{props.note}</Text>
        {props.children}
      </View>
    </Card>
  );
}

function Figure(props: {
  label: string;
  value: string;
  tone?: Tone;
  note?: string;
}) {
  return (
    <View style={{ flexGrow: 1, flexBasis: 108, minWidth: 96, gap: 2 }}>
      <Text class="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        {props.label}
      </Text>
      <Text
        class={`font-mono text-sm font-bold ${
          props.tone ? toneClass(props.tone) : "text-foreground"
        }`}
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {props.value}
      </Text>
      <If when={props.note}>
        <Text class="font-mono text-[10px] text-muted-foreground">{props.note}</Text>
      </If>
    </View>
  );
}

function Readout(props: { children: JSX.Element }) {
  const p = palette();
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: p.border,
      }}
    >
      {props.children}
    </View>
  );
}

function LegendKey(props: {
  color: string;
  label: string;
  value?: string;
  kind?: "line" | "bar" | "dot";
}) {
  const kind = props.kind ?? "line";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <If when={kind === "line"}>
        <View
          style={{
            width: 18,
            height: 2,
            backgroundColor: props.color,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: props.color,
            }}
          />
        </View>
      </If>
      <If when={kind === "bar"}>
        <View style={{ width: 9, height: 9, backgroundColor: props.color }} />
      </If>
      <If when={kind === "dot"}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: props.color,
          }}
        />
      </If>
      <Text class="font-mono text-xs text-muted-foreground">
        {props.label}
        <If when={props.value}>
          <Text
            class="text-foreground"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {` ${props.value ?? ""}`}
          </Text>
        </If>
      </Text>
    </View>
  );
}

function ChoiceBar<T extends string>(props: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <View
      role="tablist"
      accessibilityLabel={props.label}
      style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}
    >
      {props.options.map((option) => (
        <Button
          label={option.label}
          size="sm"
          variant={option.value === props.value ? "default" : "outline"}
          selected={option.value === props.value}
          accessibilityState={{ selected: option.value === props.value }}
          onPress={() => props.onChange(option.value)}
        />
      ))}
    </View>
  );
}

function AxisTitle(props: { children: string; align?: "left" | "right" }) {
  return (
    <Text
      class="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground"
      style={{ textAlign: props.align ?? "left" }}
    >
      {props.children}
    </Text>
  );
}

// ---------------------------------------------------------------------------
// Live price
// ---------------------------------------------------------------------------

const LIVE_POINTS = 60;
const LIVE_CHANNEL = 10;
const LIVE_OPEN = 184.2;
const LIVE_HEIGHT = 184;
const LIVE_START = 10 * 3600 + 42 * 60;
const LIVE_SECONDS = ["-60s", "-45s", "-30s", "-15s", "now"];

type LivePoint = {
  t: number;
  price: number;
  high: number;
  low: number;
};

const clock = (t: number) => {
  const value = LIVE_START + t;
  const two = (number: number) => String(number).padStart(2, "0");
  return `${two(Math.floor(value / 3600))}:${two(Math.floor(value / 60) % 60)}:${two(
    value % 60,
  )}`;
};

const fitLive = (rows: LivePoint[]): [number, number] => {
  const low = Math.min(...rows.map((row) => row.low));
  const high = Math.max(...rows.map((row) => row.high));
  const pad = Math.max(0.2, (high - low) * 0.28);
  return [
    Math.floor((low - pad) * 10) / 10,
    Math.ceil((high + pad) * 10) / 10,
  ];
};

const liveY = (value: number, domain: [number, number]) =>
  (1 - (value - domain[0]) / (domain[1] - domain[0])) * LIVE_HEIGHT;

export function MarketLivePrice() {
  const p = palette();
  const next = random(29);
  let time = 0;
  let price = LIVE_OPEN;
  const recent: number[] = [];

  const step = (): LivePoint => {
    price = Math.max(1, price + (next() - 0.485) * 0.18);
    time += 1;
    const rounded = Math.round(price * 100) / 100;
    recent.push(rounded);
    if (recent.length > LIVE_CHANNEL) recent.shift();
    return {
      t: time,
      price: rounded,
      high: Math.max(...recent),
      low: Math.min(...recent),
    };
  };

  const points = signal<LivePoint[]>(
    Array.from({ length: LIVE_POINTS }, () => step()),
  );
  const domain = signal<[number, number]>(fitLive(points()));
  const running = signal(true);
  const hover = signal<number | null>(null);
  const tip = signal(LIVE_POINTS - 1);

  const timer = setInterval(() => {
    if (!running()) return;
    const rows = [...points().slice(1), step()];
    const previous = domain();
    const low = Math.min(...rows.map((row) => row.low));
    const high = Math.max(...rows.map((row) => row.high));
    const refit =
      low < previous[0] ||
      high > previous[1] ||
      high - low < (previous[1] - previous[0]) * 0.28;
    points.set(rows);
    if (refit) domain.set(fitLive(rows));
  }, 1000);
  cleanup(() => clearInterval(timer));

  const last = () => points()[points().length - 1].price;
  const change = () => last() - LIVE_OPEN;
  const tone = (): Tone => (change() >= 0 ? "up" : "down");
  const color = () => toneInk(tone());
  const high = () => Math.max(...points().map((row) => row.price));
  const low = () => Math.min(...points().map((row) => row.price));
  const peak = () => points().findIndex((row) => row.price === high());
  const peakAlign = (): "left" | "center" | "right" =>
    peak() < 8 ? "left" : peak() > LIVE_POINTS - 9 ? "right" : "center";
  const shown = () => points()[Math.max(0, Math.min(tip(), points().length - 1))];

  return (
    <MarketCard
      code="01"
      title="Live price"
      note="A simulated tick each second, with a rolling high-low channel and a pauseable stream."
    >
      <View style={{ gap: 8 }}>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <View style={{ gap: 4 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <Text class="font-mono text-xs font-bold text-foreground">NSHL</Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <View
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 4,
                    backgroundColor: running() ? p.up : p.faint,
                  }}
                />
                <Text
                  class="font-mono text-[10px] font-bold uppercase tracking-widest"
                  style={{ color: running() ? p.up : p.faint }}
                >
                  {running() ? "LIVE" : "PAUSED"}
                </Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <Text
                class="font-mono text-3xl font-bold tracking-tight text-foreground"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {fixed(last())}
              </Text>
              <Text
                class={`font-mono text-sm font-bold ${toneClass(tone())}`}
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {`${signed(change())}  ${signed((change() / LIVE_OPEN) * 100)}%`}
              </Text>
            </View>
          </View>
          <Button
            label={running() ? "Pause" : "Resume"}
            variant="outline"
            size="sm"
            onPress={() => running.set(!running())}
          />
        </View>

        <Plot
          data={points()}
          y="price"
          yScale={{ type: "linear", domain: domain() }}
          appearGeneration={1}
          motion={{
            appear: { duration: 700, easing: "easeOut" },
            update: { duration: 350, easing: "easeInOut" },
            enter: { duration: 100 },
            exit: { duration: 120 },
          }}
          accessibilityLabel={`NSHL last minute, ${fixed(last())}, ${signed(
            (change() / LIVE_OPEN) * 100,
          )} percent on the session`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `${clock(points()[hover()!].t)}, ${fixed(points()[hover()!].price)}`,
          }}
          crossLineStyle={{ width: 1, backgroundColor: alpha(p.ink, 0.12) }}
          tooltipPlacement="pointer"
          tooltipOffset={8}
          tooltipContent={
            <View style={tipCard()}>
              <Text style={tipTitle()}>{clock(shown().t)}</Text>
              <Text
                style={{
                  fontFamily: "monospace",
                  fontSize: 13,
                  fontWeight: "600",
                  color: p.ink,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {fixed(shown().price)}
              </Text>
            </View>
          }
          onHoverChange={({ index }) => {
            hover.set(index);
            if (index != null) tip.set(index);
          }}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: p.accent,
            outlineOffset: 2,
          }}
          style={chartStyle(LIVE_HEIGHT, { right: 62, bottom: 25 })}
        >
          <Grid y={ticks(domain()[0], domain()[1], 4)} style={gridStyle()} />
          <Grid
            y={
              LIVE_OPEN > domain()[0] && LIVE_OPEN < domain()[1]
                ? [LIVE_OPEN]
                : []
            }
            style={referenceStyle()}
          />
          <Area
            style={{
              fill: alpha(color(), 0.12),
              stroke: "none",
              opacity: 1,
            }}
            hoverDotClass="hidden"
          />
          <Area
            y1="high"
            y0="low"
            style={{
              fill: alpha(color(), 0.08),
              stroke: "none",
              opacity: 1,
            }}
            hoverDotClass="hidden"
          />
          <Line
            style={{ stroke: color(), strokeWidth: 1.75, fill: "none" }}
            hoverDotStyle={{
              width: 10,
              height: 10,
              borderRadius: 5,
              borderWidth: 2,
              borderColor: p.surface,
              backgroundColor: color(),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: "100%",
              top: liveY(last(), domain()),
              width: 0,
              height: 0,
              pointerEvents: "none",
            }}
          >
            <View
              style={{
                position: "absolute",
                left: -4.5,
                top: -4.5,
                width: 9,
                height: 9,
                borderRadius: 4.5,
                borderWidth: 2,
                borderColor: p.surface,
                backgroundColor: color(),
              }}
            />
          </View>
          <PlotAxis
            placement="right"
            tickValues={ticks(domain()[0], domain()[1], 4)}
            format={(value) => fixed(value)}
            labelStyle={{ ...axisText(), paddingLeft: 10 }}
          />
          <PlotLabel
            texts={[
              {
                text: `HIGH ${fixed(high())}`,
                x: peak(),
                y: high(),
                align: peakAlign(),
                style: {
                  ...axisText(),
                  color: p.muted,
                  marginTop: -17,
                  paddingHorizontal: 4,
                  backgroundColor: p.surface,
                },
              },
              {
                text: fixed(last()),
                x: LIVE_POINTS - 1,
                y: last(),
                align: "right",
                style: {
                  marginLeft: 7,
                  paddingHorizontal: 5,
                  lineHeight: 18,
                  borderRadius: 2,
                  backgroundColor: color(),
                  fontFamily: "monospace",
                  fontSize: 10,
                  fontWeight: "700",
                  color: p.surface,
                  fontVariant: ["tabular-nums"],
                  translate: "-2px -9px",
                },
              },
            ]}
          />
          <PlotAxis
            tickValues={[0, 15, 30, 45, LIVE_POINTS - 1]}
            format={(_, index) => LIVE_SECONDS[index] ?? ""}
            labelStyle={below()}
          />
        </Plot>
      </View>

      <Readout>
        <Figure label="Open" value={fixed(LIVE_OPEN)} />
        <Figure label="High" value={fixed(high())} />
        <Figure label="Low" value={fixed(low())} />
        <Figure
          label="Range"
          value={`${fixed(((high() - low()) / low()) * 100)}%`}
          note="rolling window"
        />
      </Readout>
    </MarketCard>
  );
}

// ---------------------------------------------------------------------------
// Order book depth
// ---------------------------------------------------------------------------

const DEPTH_MID = 100;
const DEPTH_TICK = 0.02;
const DEPTH_LEVELS = 40;
const DEPTH_HEIGHT = 184;
const DEPTH_RANGES = [
  { value: "10", label: "10 ticks" },
  { value: "20", label: "20 ticks" },
  { value: "40", label: "40 ticks" },
] as const;
type DepthRange = (typeof DEPTH_RANGES)[number]["value"];

type DepthLevel = { price: number; bid?: number; ask?: number };

const DEPTH_SIDES = (() => {
  const next = random(83);
  const side = () =>
    Array.from({ length: DEPTH_LEVELS }, (_, index) => {
      const wall = next() > 0.9 ? 3.2 : 1;
      return Math.round((30 + next() * 140) * (1 + index / 14) * wall);
    });
  return { bids: side(), asks: side() };
})();

function depthBook(levels: number): DepthLevel[] {
  const bids: DepthLevel[] = [];
  let sum = 0;
  for (let index = 0; index < levels; index += 1) {
    sum += DEPTH_SIDES.bids[index];
    bids.unshift({
      price:
        Math.round((DEPTH_MID - DEPTH_TICK - index * DEPTH_TICK) * 100) / 100,
      bid: sum,
    });
  }
  const asks: DepthLevel[] = [];
  sum = 0;
  for (let index = 0; index < levels; index += 1) {
    sum += DEPTH_SIDES.asks[index];
    asks.push({
      price:
        Math.round((DEPTH_MID + DEPTH_TICK + index * DEPTH_TICK) * 100) / 100,
      ask: sum,
    });
  }
  return [...bids, ...asks];
}

export function MarketOrderBookDepth() {
  const p = palette();
  const range = signal<DepthRange>("20");
  const hover = signal<number | null>(null);
  const tip = signal(0);
  const rows = () => depthBook(Number(range()));
  const low = () => rows()[0].price - DEPTH_TICK;
  const high = () => rows()[rows().length - 1].price + DEPTH_TICK;
  const top = () =>
    Math.max(...rows().map((row) => row.bid ?? row.ask ?? 0)) * 1.18;
  const bids = () => rows().reduce((sum, row) => Math.max(sum, row.bid ?? 0), 0);
  const asks = () => rows().reduce((sum, row) => Math.max(sum, row.ask ?? 0), 0);
  const shown = () => rows()[Math.max(0, Math.min(tip(), rows().length - 1))];
  const side = (): "bid" | "ask" => (shown().bid != null ? "bid" : "ask");
  const hoverSide = () => {
    if (hover() == null) return null;
    return rows()[hover()!]?.bid != null ? "bid" : "ask";
  };
  const hoverDot = (which: "bid" | "ask", color: string) => ({
    backgroundColor: color,
    borderColor: p.surface,
    borderWidth: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    opacity: hoverSide() === which ? 1 : 0,
  });

  return (
    <MarketCard
      code="02"
      title="Order book depth"
      note="Cumulative bids and asks step out from the spread; the pointer reads either side."
    >
      <View style={{ gap: 12 }}>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "baseline",
            gap: 10,
          }}
        >
          <Text
            class="font-mono text-2xl font-bold tracking-tight text-foreground"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {fixed(DEPTH_MID)}
          </Text>
          <Text class="font-mono text-xs text-muted-foreground">
            {`mid / spread ${fixed(DEPTH_TICK * 2)} (${fixed(
              ((DEPTH_TICK * 2) / DEPTH_MID) * 100,
            )}%)`}
          </Text>
          <View style={{ flexGrow: 1 }} />
          <LegendKey
            color={p.up}
            label="Bids"
            value={count(bids())}
            kind="bar"
          />
          <LegendKey
            color={p.down}
            label="Asks"
            value={count(asks())}
            kind="bar"
          />
        </View>

        <Plot
          data={rows()}
          x="price"
          xScale={{ type: "linear", domain: [low(), high()] }}
          yScale={{ type: "linear", domain: [0, top()] }}
          appearGeneration={Number(range())}
          motion={{
            appear: { duration: 550, easing: "easeOut" },
            enter: { duration: 100 },
            exit: { duration: 120 },
          }}
          accessibilityLabel={`Order book depth within ${range()} ticks: ${count(
            bids(),
          )} bid, ${count(asks())} asked`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `${side() === "bid" ? "Bids" : "Asks"} to ${fixed(
                    shown().price,
                  )}: ${count(shown().bid ?? shown().ask ?? 0)}`,
          }}
          crossLineStyle={{ width: 1, backgroundColor: alpha(p.ink, 0.1) }}
          tooltipPlacement="pointer"
          tooltipOffset={7}
          tooltipContent={
            <View style={tipCard()}>
              <Text
                style={{
                  ...tipTitle(),
                  color: side() === "bid" ? p.up : p.down,
                }}
              >
                {side() === "bid"
                  ? `BIDS >= ${fixed(shown().price)}`
                  : `ASKS <= ${fixed(shown().price)}`}
              </Text>
              <Text
                style={{
                  fontFamily: "monospace",
                  fontSize: 13,
                  fontWeight: "600",
                  color: p.ink,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {count(shown().bid ?? shown().ask ?? 0)}
              </Text>
            </View>
          }
          onHoverChange={({ index }) => {
            hover.set(index);
            if (index != null) tip.set(index);
          }}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: p.accent,
            outlineOffset: 2,
          }}
          style={chartStyle(DEPTH_HEIGHT, { right: 46, bottom: 25 })}
        >
          <Grid y={ticks(0, top(), 3)} style={gridStyle()} />
          <View
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              bottom: 0,
              borderLeftWidth: 1,
              borderStyle: "dashed",
              borderColor: alpha(p.ink, 0.22),
              pointerEvents: "none",
            }}
          />
          <Area
            y1="bid"
            curve="stepAfter"
            style={{
              fill: alpha(p.up, 0.16),
              stroke: "none",
              opacity: 1,
            }}
            hoverDotClass="hidden"
          />
          <Area
            y1="ask"
            curve="stepAfter"
            style={{
              fill: alpha(p.down, 0.16),
              stroke: "none",
              opacity: 1,
            }}
            hoverDotClass="hidden"
          />
          <Line
            y="bid"
            curve="stepAfter"
            style={{ stroke: p.up, strokeWidth: 1.6, fill: "none" }}
            hoverDotStyle={hoverDot("bid", p.up)}
          />
          <Line
            y="ask"
            curve="stepAfter"
            style={{ stroke: p.down, strokeWidth: 1.6, fill: "none" }}
            hoverDotStyle={hoverDot("ask", p.down)}
          />
          <Grid y={[0]} style={baselineStyle()} />
          <PlotAxis
            tickValues={[low(), DEPTH_MID, high()]}
            format={(value) => fixed(value)}
            labelStyle={below()}
          />
          <PlotAxis
            placement="right"
            ticks={3}
            format={(value) => count(value)}
            labelStyle={{ ...axisText(), paddingLeft: 9 }}
          />
        </Plot>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Text
            class="font-mono text-xs text-muted-foreground"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {hover() == null
              ? `Bids ${fixed((bids() / (bids() + asks())) * 100, 0)}% / Asks ${fixed(
                  (asks() / (bids() + asks())) * 100,
                  0,
                )}%`
              : `${
                  side() === "bid" ? "BID" : "ASK"
                } ${fixed(shown().price)} / ${count(
                  shown().bid ?? shown().ask ?? 0,
                )} cumulative`}
          </Text>
          <View style={{ flexGrow: 1 }} />
          <ChoiceBar
            label="Depth range"
            value={range()}
            options={DEPTH_RANGES}
            onChange={(next) => {
              range.set(next);
              hover.set(null);
              tip.set(0);
            }}
          />
        </View>

        <Readout>
          <Figure label="Bid depth" value={count(bids())} tone="up" />
          <Figure label="Ask depth" value={count(asks())} tone="down" />
          <Figure
            label="Balance"
            value={`${fixed((bids() / (bids() + asks())) * 100, 0)} / ${fixed(
              (asks() / (bids() + asks())) * 100,
              0,
            )}`}
            note="bid / ask share"
          />
          <Figure label="Levels" value={`${Number(range())} each side`} />
        </Readout>
      </View>
    </MarketCard>
  );
}

// ---------------------------------------------------------------------------
// Drawdown
// ---------------------------------------------------------------------------

type EquityDay = { day: number; value: number; drawdown: number };

const EQUITY: EquityDay[] = (() => {
  const next = random(5);
  let value = 10000;
  let peak = value;
  return Array.from({ length: 120 }, (_, day) => {
    const drift = day < 38 ? 0.004 : day < 66 ? -0.0062 : 0.0058;
    value *= 1 + drift + (next() - 0.5) * 0.018;
    peak = Math.max(peak, value);
    return {
      day,
      value: Math.round(value),
      drawdown: (value / peak - 1) * 100,
    };
  });
})();

const EQUITY_TROUGH = EQUITY.reduce((worst, row) =>
  row.drawdown < worst.drawdown ? row : worst,
);
const EQUITY_PEAK = EQUITY.slice(0, EQUITY_TROUGH.day + 1).reduce((best, row) =>
  row.value > best.value ? row : best,
);
const EQUITY_WORST_RUN = EQUITY.slice(EQUITY_PEAK.day, EQUITY_TROUGH.day + 1);
const EQUITY_RECOVERED = EQUITY.find(
  (row) => row.day > EQUITY_TROUGH.day && row.value >= EQUITY_PEAK.value,
);
const EQUITY_UNDERWATER =
  EQUITY.filter((row) => row.drawdown < -0.05).length / EQUITY.length;
const EQUITY_HEIGHT = 154;
const WATER_HEIGHT = 80;
const EQUITY_LOW = Math.min(...EQUITY.map((row) => row.value)) * 0.97;
const EQUITY_HIGH = Math.max(...EQUITY.map((row) => row.value)) * 1.03;
const WATER_FLOOR = Math.floor(EQUITY_TROUGH.drawdown * 1.3);
const EQUITY_DAYS = [0, 29, 59, 89, 119];

const across = (day: number): `${number}%` =>
  `${(day / (EQUITY.length - 1)) * 100}%`;
const equityY = (value: number) =>
  (1 - (value - EQUITY_LOW) / (EQUITY_HIGH - EQUITY_LOW)) * EQUITY_HEIGHT;
const waterY = (drawdown: number) =>
  ((drawdown - WATER_FLOOR) / -WATER_FLOOR) * WATER_HEIGHT;

export function MarketDrawdown() {
  const p = palette();
  const hover = signal<number | null>(null);
  const over = signal<"equity" | "water" | null>(null);
  const shown = () => EQUITY[hover() ?? EQUITY.length - 1];
  const follow =
    (which: "equity" | "water") =>
    ({ index }: { index: number | null }) => {
      hover.set(index);
      over.set(index == null ? null : which);
    };
  const total = (EQUITY[EQUITY.length - 1].value / EQUITY[0].value - 1) * 100;

  const marker = (which: "equity" | "water", color: string) => (
    <If when={hover() != null && over() !== which}>
      <View
        style={{
          position: "absolute",
          left: across(hover() ?? 0),
          top: 0,
          bottom: 0,
          width: 1,
          backgroundColor: alpha(p.ink, 0.22),
          pointerEvents: "none",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: across(hover() ?? 0),
          top:
            which === "equity"
              ? equityY(shown().value)
              : waterY(shown().drawdown),
          width: 0,
          height: 0,
          pointerEvents: "none",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: -4,
            top: -4,
            width: 8,
            height: 8,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: p.surface,
            backgroundColor: color,
          }}
        />
      </View>
    </If>
  );

  return (
    <MarketCard
      code="03"
      title="Drawdown"
      note="Portfolio value against its running high, with the worst underwater run shaded on both plots."
    >
      <View style={{ gap: 8 }}>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "baseline",
            gap: 8,
          }}
        >
          <Text
            class="font-mono text-2xl font-bold tracking-tight text-foreground"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {`$${count(shown().value)}`}
          </Text>
          <Text
            class={`font-mono text-xs font-bold ${
              shown().drawdown < -0.05 ? "text-destructive" : "text-muted-foreground"
            }`}
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {shown().drawdown < -0.05
              ? `${signed(shown().drawdown, 1)}% from the high`
              : "at a high"}
          </Text>
          <View style={{ flexGrow: 1 }} />
          <Text class="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {`DAY ${shown().day + 1}`}
          </Text>
        </View>

        <Plot
          data={EQUITY}
          x="day"
          xScale={{ type: "linear", domain: [0, EQUITY.length - 1] }}
          y="value"
          yScale={{ type: "linear", domain: [EQUITY_LOW, EQUITY_HIGH] }}
          appearGeneration={1}
          motion={{
            appear: { duration: 700, easing: "easeOut" },
            enter: { duration: 100 },
            exit: { duration: 120 },
          }}
          accessibilityLabel={`Portfolio value over 120 days, ${signed(
            total,
            1,
          )} percent; worst drawdown ${signed(
            EQUITY_TROUGH.drawdown,
            1,
          )} percent from day ${EQUITY_PEAK.day + 1} to day ${
            EQUITY_TROUGH.day + 1
          }`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `Day ${shown().day + 1}, $${count(shown().value)}, ${signed(
                    shown().drawdown,
                    1,
                  )} percent`,
          }}
          crossLineStyle={{ width: 1, backgroundColor: alpha(p.ink, 0.14) }}
          onHoverChange={follow("equity")}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: p.accent,
            outlineOffset: 2,
          }}
          style={chartStyle(EQUITY_HEIGHT, { bottom: 2 })}
        >
          <View
            style={{
              position: "absolute",
              left: across(EQUITY_PEAK.day),
              width: `${
                ((EQUITY_TROUGH.day - EQUITY_PEAK.day) /
                  (EQUITY.length - 1)) *
                100
              }%`,
              top: 0,
              bottom: 0,
              backgroundColor: alpha(p.down, 0.045),
              pointerEvents: "none",
            }}
          >
            <Text
              style={{
                ...axisText(),
                position: "absolute",
                left: 5,
                top: 5,
                fontWeight: "700",
                color: p.down,
              }}
            >
              {`MAX ${signed(EQUITY_TROUGH.drawdown, 1)}%`}
            </Text>
          </View>
          <Grid
            y={ticks(EQUITY_LOW, EQUITY_HIGH, 3)}
            style={gridStyle()}
          />
          <Area
            style={{
              fill: alpha(p.accent, 0.1),
              stroke: "none",
              opacity: 1,
            }}
            hoverDotClass="hidden"
          />
          <Area
            data={EQUITY_WORST_RUN}
            x="day"
            style={{
              fill: alpha(p.down, 0.1),
              stroke: "none",
              opacity: 1,
            }}
            hoverDotClass="hidden"
          />
          <Line
            style={{ stroke: p.accent, strokeWidth: 1.75, fill: "none" }}
            hoverDotStyle={{
              width: 9,
              height: 9,
              borderRadius: 4.5,
              borderWidth: 2,
              borderColor: p.surface,
              backgroundColor: p.accent,
            }}
          />
          {marker("equity", p.accent)}
        </Plot>

        <Plot
          data={EQUITY}
          x="day"
          xScale={{ type: "linear", domain: [0, EQUITY.length - 1] }}
          y="drawdown"
          yScale={{ type: "linear", domain: [WATER_FLOOR, 0] }}
          appearGeneration={1}
          motion={{
            appear: { duration: 700, easing: "easeOut" },
            enter: { duration: 100 },
            exit: { duration: 120 },
          }}
          accessibilityLabel={`Drawdown from the high, at worst ${signed(
            EQUITY_TROUGH.drawdown,
            1,
          )} percent on day ${EQUITY_TROUGH.day + 1}`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `Day ${shown().day + 1}, ${signed(
                    shown().drawdown,
                    1,
                  )} percent from the high`,
          }}
          crossLineStyle={{ width: 1, backgroundColor: alpha(p.ink, 0.14) }}
          dotStyle={{
            width: 8,
            height: 8,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: p.surface,
            backgroundColor: p.down,
          }}
          onHoverChange={follow("water")}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: p.accent,
            outlineOffset: 2,
          }}
          style={chartStyle(WATER_HEIGHT, { bottom: 25 })}
        >
          <Grid y={[0]} style={baselineStyle()} />
          <Area
            y0={0}
            style={{
              fill: alpha(p.down, 0.15),
              stroke: "none",
              opacity: 1,
            }}
            hoverDotClass="hidden"
          />
          <Line
            style={{ stroke: p.down, strokeWidth: 1.35, fill: "none" }}
            hoverDotStyle={{
              width: 9,
              height: 9,
              borderRadius: 4.5,
              borderWidth: 2,
              borderColor: p.surface,
              backgroundColor: p.down,
            }}
          />
          <PlotAxis
            placement="left"
            labelPlacement="inside"
            tickValues={[WATER_FLOOR]}
            format={(value) => `${fixed(value, 0)}%`}
            labelStyle={{ ...axisText(), paddingBottom: 2 }}
          />
          <View
            style={{
              position: "absolute",
              left: across(EQUITY_TROUGH.day),
              top: waterY(EQUITY_TROUGH.drawdown),
              width: 0,
              height: 0,
              pointerEvents: "none",
            }}
          >
            <View
              style={{
                position: "absolute",
                left: -3.5,
                top: -3.5,
                width: 7,
                height: 7,
                borderRadius: 3.5,
                borderWidth: 1.5,
                borderColor: p.surface,
                backgroundColor: p.down,
              }}
            />
            <Text
              style={{
                ...axisText(),
                lineHeight: 13,
                position: "absolute",
                left: -34,
                top: 5,
                width: 68,
                textAlign: "center",
                fontWeight: "700",
                color: p.down,
              }}
            >
              {`${signed(EQUITY_TROUGH.drawdown, 1)}%`}
            </Text>
          </View>
          {marker("water", p.down)}
          <PlotAxis
            tickValues={EQUITY_DAYS}
            format={(value) => (value === 0 ? "Day 1" : String(value + 1))}
            labelStyle={below()}
          />
        </Plot>
      </View>

      <Readout>
        <Figure
          label="Return"
          value={`${signed(total, 1)}%`}
          tone={total >= 0 ? "up" : "down"}
        />
        <Figure
          label="Worst"
          value={`${signed(EQUITY_TROUGH.drawdown, 1)}%`}
          tone="down"
        />
        <Figure
          label="Recovery"
          value={
            EQUITY_RECOVERED
              ? `${EQUITY_RECOVERED.day - EQUITY_TROUGH.day} days`
              : "not yet"
          }
        />
        <Figure
          label="Underwater"
          value={`${fixed(EQUITY_UNDERWATER * 100, 0)}%`}
        />
      </Readout>
    </MarketCard>
  );
}

// ---------------------------------------------------------------------------
// Daily candles
// ---------------------------------------------------------------------------

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const CANDLE_SESSIONS = (() => {
  const out: string[] = [];
  const day = new Date(Date.UTC(2026, 9, 30));
  while (out.length < 61) {
    const weekday = day.getUTCDay();
    if (weekday !== 0 && weekday !== 6) {
      out.unshift(`${MONTH_NAMES[day.getUTCMonth()]} ${day.getUTCDate()}`);
    }
    day.setUTCDate(day.getUTCDate() - 1);
  }
  return out;
})();

type Candle = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  dir: Tone;
  upVolume?: number;
  downVolume?: number;
};

const CANDLES: Candle[] = (() => {
  const next = random(61);
  let close = 168;
  return CANDLE_SESSIONS.map((date, index) => {
    const open = close * (1 + (next() - 0.5) * 0.012);
    const drift = index < 24 ? 0.0035 : index < 40 ? -0.0045 : 0.004;
    close = open * (1 + drift + (next() - 0.5) * 0.026);
    const high = Math.max(open, close) * (1 + next() * 0.011);
    const low = Math.min(open, close) * (1 - next() * 0.011);
    const volume =
      Math.round(
        (6 + next() * 6) *
          (1 + (Math.abs(close - open) / open) * 30) *
          100,
      ) / 100;
    const dir: Tone = close >= open ? "up" : "down";
    const cents = (value: number) => Math.round(value * 100) / 100;
    const candle: Candle = {
      date,
      open: cents(open),
      high: cents(high),
      low: cents(low),
      close: cents(close),
      volume,
      dir,
    };
    if (dir === "up") candle.upVolume = volume;
    else candle.downVolume = volume;
    return candle;
  });
})();

const CANDLE_SPANS = [
  { value: "1M", label: "1M", days: 21 },
  { value: "2M", label: "2M", days: 41 },
  { value: "3M", label: "3M", days: 61 },
] as const;
type CandleSpan = (typeof CANDLE_SPANS)[number]["value"];
const CANDLE_PAD = { inner: 0.3, outer: 0.15 };
const CANDLE_PRICE_HEIGHT = 176;
const CANDLE_VOLUME_HEIGHT = 48;

function candleBand(index: number, length: number) {
  const denominator = length - CANDLE_PAD.inner + 2 * CANDLE_PAD.outer;
  return {
    left: `${((CANDLE_PAD.outer + index) / denominator) * 100}%` as `${number}%`,
    width: `${((1 - CANDLE_PAD.inner) / denominator) * 100}%` as `${number}%`,
  };
}

export function MarketCandles() {
  const p = palette();
  const span = signal<CandleSpan>("2M");
  const hover = signal<number | null>(null);
  const over = signal<"price" | "volume" | null>(null);
  const rows = () =>
    CANDLES.slice(-CANDLE_SPANS.find((entry) => entry.value === span())!.days);
  const last = () => rows()[rows().length - 1];
  const shown = () =>
    rows()[
      hover() != null && hover()! < rows().length ? hover()! : rows().length - 1
    ];
  const before = (candle: Candle) => {
    const index = CANDLES.indexOf(candle);
    return index > 0 ? CANDLES[index - 1].close : candle.open;
  };
  const change = () => shown().close - before(shown());
  const tone = (): Tone => (change() >= 0 ? "up" : "down");
  const domain = (): [number, number] => {
    const low = Math.min(...rows().map((row) => row.low));
    const high = Math.max(...rows().map((row) => row.high));
    const pad = (high - low) * 0.08;
    return [Math.floor(low - pad), Math.ceil(high + pad)];
  };
  const grid = () => ticks(domain()[0], domain()[1], 4);
  const topVolume = () => Math.max(...rows().map((row) => row.volume)) * 1.12;
  const total = () => (last().close / rows()[0].open - 1) * 100;
  const ups = () => rows().filter((row) => row.dir === "up").length;
  const dates = () => {
    const n = rows().length - 1;
    return [0, Math.round(n / 3), Math.round((2 * n) / 3), n];
  };
  const follow =
    (which: "price" | "volume") =>
    ({ index }: { index: number | null }) => {
      hover.set(index);
      over.set(index == null ? null : which);
    };
  const band = (index: number) => candleBand(index, rows().length);
  const dayBand = (which: "price" | "volume") => (
    <If when={hover() != null && over() !== which}>
      <View
        style={{
          position: "absolute",
          left: band(hover() ?? 0).left,
          width: band(0).width,
          top: 0,
          bottom: 0,
          backgroundColor: alpha(p.ink, 0.055),
          pointerEvents: "none",
        }}
      />
    </If>
  );
  const ohlc = (label: string, value: number) => (
    <Text style={{ ...axisText(), color: p.faint }}>
      {`${label} `}
      <Text
        style={{
          color: p.ink,
          fontWeight: "600",
          fontVariant: ["tabular-nums"],
        }}
      >
        {fixed(value)}
      </Text>
    </Text>
  );

  return (
    <MarketCard
      code="04"
      title="Daily candles"
      note="Open-to-close bodies over high-low wicks, with the day's volume in the matching tone."
    >
      <View style={{ gap: 8 }}>
        <View style={{ gap: 3 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Text class="font-mono text-xs font-bold text-foreground">NSHL</Text>
            <Text style={{ ...tipTitle(), color: p.muted }}>
              {shown().date.toUpperCase()}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "baseline",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <Text
              class="font-mono text-2xl font-bold tracking-tight text-foreground"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {fixed(shown().close)}
            </Text>
            <Text
              class={`font-mono text-xs font-bold ${toneClass(tone())}`}
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {`${signed(change())}  ${signed(
                (change() / before(shown())) * 100,
              )}%`}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              columnGap: 12,
              rowGap: 2,
            }}
          >
            {ohlc("O", shown().open)}
            {ohlc("H", shown().high)}
            {ohlc("L", shown().low)}
            {ohlc("C", shown().close)}
            <Text style={{ ...axisText(), color: p.faint }}>
              {"VOL "}
              <Text style={{ color: p.ink, fontWeight: "600" }}>
                {`${fixed(shown().volume, 1)}M`}
              </Text>
            </Text>
          </View>
        </View>

        <Plot
          data={rows()}
          xScale={{
            type: "band",
            paddingInner: CANDLE_PAD.inner,
            paddingOuter: CANDLE_PAD.outer,
          }}
          yScale={{ type: "linear", domain: domain() }}
          colorScale={{
            type: "ordinal",
            domain: ["up", "down"],
            range: [p.up, p.down],
          }}
          appearGeneration={span()}
          motion={{
            appear: { duration: 650, easing: "easeOut" },
            enter: { duration: 100 },
            exit: { duration: 120 },
          }}
          accessibilityLabel={`NSHL daily candles, ${span()}: ${fixed(
            rows()[0].open,
          )} to ${fixed(last().close)}, ${signed(total())} percent`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `${shown().date}: open ${fixed(shown().open)}, high ${fixed(
                    shown().high,
                  )}, low ${fixed(shown().low)}, close ${fixed(shown().close)}`,
          }}
          crossLineStyle={{
            width: "100%",
            backgroundColor: alpha(p.ink, 0.055),
          }}
          onHoverChange={follow("price")}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: p.accent,
            outlineOffset: 2,
          }}
          style={chartStyle(CANDLE_PRICE_HEIGHT, { right: 62, bottom: 4 })}
        >
          <Grid y={grid()} style={gridStyle()} />
          <Grid
            y={[last().close]}
            style={{
              stroke: alpha(toneInk(last().dir), 0.6),
              strokeWidth: 1,
              strokeDasharray: "2 3",
            }}
          />
          <Rule
            value="high"
            base="low"
            color="dir"
            stagger={0.55}
            inactiveOpacity={0.32}
            style={{ strokeWidth: 1.15 }}
          />
          <Bar
            value="close"
            base="open"
            color="dir"
            cornerRadii={1}
            stagger={0.55}
            inactiveOpacity={0.32}
          />
          {dayBand("price")}
          <PlotAxis
            placement="right"
            tickValues={grid()}
            format={(value) => fixed(value, 0)}
            labelStyle={{ ...axisText(), paddingLeft: 10 }}
          />
          <PlotAxis
            placement="right"
            tickValues={[last().close]}
            format={(value) => fixed(value)}
            labelStyle={{
              marginLeft: 5,
              paddingHorizontal: 5,
              lineHeight: 18,
              borderRadius: 2,
              backgroundColor: toneInk(last().dir),
              fontFamily: "monospace",
              fontSize: 10,
              fontWeight: "700",
              color: p.surface,
              fontVariant: ["tabular-nums"],
            }}
          />
        </Plot>

        <Plot
          data={rows()}
          xScale={{
            type: "band",
            paddingInner: CANDLE_PAD.inner,
            paddingOuter: CANDLE_PAD.outer,
          }}
          yScale={{ type: "linear", domain: [0, topVolume()] }}
          appearGeneration={span()}
          motion={{
            appear: { duration: 650, easing: "easeOut" },
            enter: { duration: 100 },
            exit: { duration: 120 },
          }}
          accessibilityLabel={`NSHL volume, ${span()}: ${fixed(
            rows().reduce((sum, row) => sum + row.volume, 0) / rows().length,
            1,
          )} million a day`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `${shown().date}: ${fixed(shown().volume, 1)} million`,
          }}
          crossLineStyle={{
            width: "100%",
            backgroundColor: alpha(p.ink, 0.055),
          }}
          onHoverChange={follow("volume")}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: p.accent,
            outlineOffset: 2,
          }}
          style={chartStyle(CANDLE_VOLUME_HEIGHT, {
            right: 62,
            bottom: 25,
          })}
        >
          <Bar
            value="upVolume"
            stack="volume"
            cornerRadii={{ topLeft: 1, topRight: 1 }}
            stagger={0.55}
            inactiveOpacity={0.32}
            style={{ fill: alpha(p.up, 0.46) }}
          />
          <Bar
            value="downVolume"
            stack="volume"
            cornerRadii={{ topLeft: 1, topRight: 1 }}
            stagger={0.55}
            inactiveOpacity={0.32}
            style={{ fill: alpha(p.down, 0.46) }}
          />
          <Grid y={[0]} style={baselineStyle()} />
          {dayBand("volume")}
          <PlotAxis
            placement="right"
            tickValues={[topVolume() / 1.12]}
            format={(value) => `${fixed(value, 0)}M`}
            labelStyle={{ ...axisText(), paddingLeft: 10 }}
          />
          <PlotAxis
            tickValues={dates()}
            format={(value) => rows()[value]?.date ?? ""}
            labelStyle={below()}
          />
        </Plot>
      </View>

      <Readout>
        <Figure
          label="High"
          value={fixed(Math.max(...rows().map((row) => row.high)))}
        />
        <Figure
          label="Low"
          value={fixed(Math.min(...rows().map((row) => row.low)))}
        />
        <Figure
          label="Change"
          value={`${signed(total(), 1)}%`}
          tone={total() >= 0 ? "up" : "down"}
        />
        <Figure label="Up days" value={`${ups()} / ${rows().length}`} />
      </Readout>

      <ChoiceBar
        label="Candle period"
        value={span()}
        options={CANDLE_SPANS}
        onChange={(next) => {
          span.set(next);
          hover.set(null);
        }}
      />
    </MarketCard>
  );
}

// ---------------------------------------------------------------------------
// Volume and price
// ---------------------------------------------------------------------------

const TAPE_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const TAPE = (() => {
  const days: Date[] = [];
  const day = new Date(Date.UTC(2026, 9, 30));
  while (days.length < 504) {
    const weekday = day.getUTCDay();
    if (weekday !== 0 && weekday !== 6) days.unshift(new Date(day));
    day.setUTCDate(day.getUTCDate() - 1);
  }
  const next = random(97);
  let close = 118;
  return days.map((date, index) => {
    const before = close;
    const drift = index < 180 ? 0.0011 : index < 300 ? -0.0016 : 0.0021;
    close =
      Math.round(
        close * (1 + drift + (next() - 0.5) * 0.03) * 100,
      ) / 100;
    const move = Math.abs(close / before - 1);
    const volume =
      Math.round(
        (32 + next() * 18) *
          (1 + move * 22) *
          (index >= 180 && index < 300 ? 1.25 : 1) *
          10,
      ) / 10;
    return { date, close, volume };
  });
})();

type TapeSession = {
  label: string;
  title: string;
  close: number;
  volume: number;
  dir: Tone;
};

function tapeSessions(
  n: number,
  size: number,
  name: (date: Date) => [string, string],
): TapeSession[] {
  const out: TapeSession[] = [];
  for (let index = n; index >= 1; index -= 1) {
    const end = TAPE.length - (index - 1) * size;
    const days = TAPE.slice(end - size, end);
    const lastDay = days[days.length - 1];
    const prior = TAPE[end - size - 1]?.close ?? days[0].close;
    const [label, title] = name(lastDay.date);
    out.push({
      label,
      title,
      close: lastDay.close,
      volume:
        Math.round(days.reduce((sum, day) => sum + day.volume, 0) * 10) / 10,
      dir: lastDay.close >= prior ? "up" : "down",
    });
  }
  return out;
}

const dayLabel = (date: Date): [string, string] => [
  `${TAPE_MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`,
  `${TAPE_MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`,
];

type TapeSpan = "1M" | "6M" | "2Y";
const TAPE_SPANS: {
  value: TapeSpan;
  label: string;
  unit: string;
  rows: TapeSession[];
}[] = [
  {
    value: "1M",
    label: "1M",
    unit: "day",
    rows: tapeSessions(22, 1, dayLabel),
  },
  {
    value: "6M",
    label: "6M",
    unit: "week",
    rows: tapeSessions(26, 5, (date) => [
      dayLabel(date)[0],
      `Week to ${dayLabel(date)[0]}`,
    ]),
  },
  {
    value: "2Y",
    label: "2Y",
    unit: "month",
    rows: tapeSessions(24, 21, (date) => [
      `${TAPE_MONTHS[date.getUTCMonth()]} '${String(date.getUTCFullYear()).slice(2)}`,
      `${TAPE_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`,
    ]),
  },
];
const TAPE_HEIGHT = 184;
const TAPE_SIDE = 46;

export function MarketVolumePrice() {
  const p = palette();
  const span = signal<TapeSpan>("6M");
  const hover = signal<number | null>(null);
  const spec = () => TAPE_SPANS.find((entry) => entry.value === span())!;
  const rows = () => spec().rows;
  const shown = () =>
    rows()[
      hover() != null && hover()! < rows().length ? hover()! : rows().length - 1
    ];
  const prior = () => {
    const index = rows().indexOf(shown());
    return index > 0 ? rows()[index - 1].close : rows()[0].close;
  };
  const change = () => (shown().close / prior() - 1) * 100;
  const total = () => (rows()[rows().length - 1].close / rows()[0].close - 1) * 100;
  const dates = () => {
    const n = rows().length - 1;
    return [0, Math.round(n / 3), Math.round((2 * n) / 3), n];
  };
  const average = () =>
    rows().reduce((sum, row) => sum + row.volume, 0) / rows().length;

  return (
    <MarketCard
      code="05"
      title="Volume and price"
      note="Shares traded on the left scale, close on the right; both axes share aligned grid steps."
    >
      <View style={{ gap: 8 }}>
        <View style={{ gap: 3 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Text class="font-mono text-xs font-bold text-foreground">ORBX</Text>
            <Text style={{ ...tipTitle(), color: p.muted }}>
              {shown().title.toUpperCase()}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "baseline",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <Text
              class="font-mono text-2xl font-bold tracking-tight text-foreground"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {`$${fixed(shown().close)}`}
            </Text>
            <Text
              class={`font-mono text-xs font-bold ${toneClass(
                change() >= 0 ? "up" : "down",
              )}`}
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {`${signed(change())}%`}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              columnGap: 16,
              rowGap: 4,
              marginTop: 3,
            }}
          >
            <LegendKey
              color={alpha(toneInk(shown().dir), 0.65)}
              label="Volume"
              value={shares(shown().volume)}
              kind="bar"
            />
            <LegendKey
              color={p.accent}
              label="Close"
              value={`$${fixed(shown().close)}`}
            />
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginLeft: TAPE_SIDE,
            marginRight: TAPE_SIDE,
          }}
        >
          <AxisTitle>Shares</AxisTitle>
          <AxisTitle align="right">USD</AxisTitle>
        </View>

        <Plot
          data={rows()}
          xScale={{
            type: "band",
            paddingInner: 0.28,
            paddingOuter: 0.14,
          }}
          y2Scale={{ type: "linear" }}
          colorScale={{
            type: "ordinal",
            domain: ["up", "down"],
            range: [alpha(p.up, 0.52), alpha(p.down, 0.52)],
          }}
          appearGeneration={span()}
          motion={{
            appear: { duration: 600, easing: "easeOut" },
            update: { duration: 500, easing: "easeInOut" },
            enter: { duration: 100 },
            exit: { duration: 120 },
          }}
          accessibilityLabel={`ORBX volume and close, ${span()}: ${signed(
            total(),
            1,
          )} percent, ${shares(average())} shares a ${
            spec().unit
          } on average`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `${shown().title}: close $${fixed(
                    shown().close,
                  )}, ${shares(shown().volume)} shares`,
          }}
          crossLineStyle={{
            width: "100%",
            backgroundColor: alpha(p.ink, 0.05),
          }}
          tooltipPlacement="pointer"
          tooltipOffset={8}
          tooltipContent={
            <View style={tipCard()}>
              <Text style={tipTitle()}>{shown().title.toUpperCase()}</Text>
              <Text
                style={{
                  fontFamily: "monospace",
                  fontSize: 12,
                  fontWeight: "600",
                  color: p.ink,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {`Close $${fixed(shown().close)} / ${shares(shown().volume)}`}
              </Text>
            </View>
          }
          dotStyle={{
            width: 9,
            height: 9,
            borderRadius: 4.5,
            borderWidth: 2,
            borderColor: p.accent,
            backgroundColor: p.surface,
          }}
          onHoverChange={({ index }) => hover.set(index)}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: p.accent,
            outlineOffset: 2,
          }}
          style={chartStyle(TAPE_HEIGHT, {
            left: TAPE_SIDE,
            right: TAPE_SIDE,
            bottom: 25,
          })}
        >
          <Grid style={gridStyle()} />
          <Bar
            value="volume"
            color="dir"
            cornerRadii={{ topLeft: 1.5, topRight: 1.5 }}
            stagger={0.45}
            inactiveOpacity={0.38}
          />
          <Line
            y="close"
            scale="y2"
            curve="linear"
            style={{ stroke: p.accent, strokeWidth: 2, fill: "none" }}
            hoverDotStyle={{
              width: 10,
              height: 10,
              borderRadius: 5,
              borderWidth: 2,
              borderColor: p.accent,
              backgroundColor: p.surface,
            }}
          />
          <PlotAxis
            placement="left"
            format={shares}
            labelStyle={{
              ...axisText(),
              width: TAPE_SIDE,
              paddingRight: 8,
              textAlign: "right",
            }}
          />
          <PlotAxis
            placement="right"
            scale="y2"
            format={(value) => fixed(value, 0)}
            labelStyle={{
              ...axisText(),
              width: TAPE_SIDE,
              paddingLeft: 8,
            }}
          />
          <PlotAxis
            tickValues={dates()}
            format={(value) => rows()[value]?.label ?? ""}
            labelStyle={below()}
          />
        </Plot>
      </View>

      <Readout>
        <Figure
          label="Change"
          value={`${signed(total(), 1)}%`}
          tone={total() >= 0 ? "up" : "down"}
        />
        <Figure
          label={`Avg / ${spec().unit}`}
          value={shares(average())}
        />
        <Figure
          label="High"
          value={`$${fixed(Math.max(...rows().map((row) => row.close)))}`}
        />
        <Figure label="Rows" value={`${rows().length} bands`} />
      </Readout>

      <ChoiceBar
        label="Volume and price period"
        value={span()}
        options={TAPE_SPANS.map(({ value, label }) => ({ value, label }))}
        onChange={(next) => {
          span.set(next);
          hover.set(null);
        }}
      />
    </MarketCard>
  );
}

// ---------------------------------------------------------------------------
// Revenue and margin
// ---------------------------------------------------------------------------

const QUARTER_NAMES = [
  "Q1 25",
  "Q2 25",
  "Q3 25",
  "Q4 25",
  "Q1 26",
  "Q2 26",
  "Q3 26",
  "Q4 26",
];

const SEGMENTS = {
  cloud: {
    revenue: [4.1, 4.4, 4.8, 5.3, 5.7, 6.2, 6.6, 7.2],
    margin: [18.0, 19.5, 21.0, 22.4, 23.0, 24.8, 25.5, 27.1],
  },
  devices: {
    revenue: [3.2, 2.9, 3.4, 4.6, 3.1, 2.8, 3.3, 4.9],
    margin: [-6.5, -9.2, -2.1, 5.8, -4.0, -7.4, 1.2, 8.6],
  },
} as const;

type Segment = keyof typeof SEGMENTS;
const MARGIN_SEGMENTS = [
  { value: "cloud" as Segment, label: "Cloud" },
  { value: "devices" as Segment, label: "Devices" },
];
const MARGIN_HEIGHT = 194;
const MARGIN_SIDE = 46;

export function MarketRevenueMargin() {
  const p = palette();
  const segment = signal<Segment>("devices");
  const hover = signal<number | null>(null);
  const rows = () =>
    QUARTER_NAMES.map((quarter, index) => ({
      quarter,
      revenue: SEGMENTS[segment()].revenue[index],
      margin: SEGMENTS[segment()].margin[index],
    }));
  const shown = () => rows()[hover() ?? QUARTER_NAMES.length - 1];
  const year = () => rows().slice(4).reduce((sum, row) => sum + row.revenue, 0);
  const losses = () => rows().filter((row) => row.margin < 0).length;

  return (
    <MarketCard
      code="06"
      title="Revenue and margin"
      note="Quarterly revenue on the left and net margin on the right, aligned so zero is one shared grid line."
    >
      <View style={{ gap: 8 }}>
        <View style={{ gap: 4 }}>
          <Text style={{ ...tipTitle(), color: p.muted }}>
            {shown().quarter.replace(" ", " 20").toUpperCase()}
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              columnGap: 16,
              rowGap: 4,
            }}
          >
            <LegendKey
              color={alpha(p.ink, 0.35)}
              label="Revenue"
              value={`$${fixed(shown().revenue, 1)}B`}
              kind="bar"
            />
            <LegendKey
              color={p.accent}
              label="Net margin"
              value={`${signed(shown().margin, 1)}%`}
            />
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginLeft: MARGIN_SIDE,
            marginRight: MARGIN_SIDE,
          }}
        >
          <AxisTitle>USD</AxisTitle>
          <AxisTitle align="right">Margin</AxisTitle>
        </View>

        <Plot
          data={rows()}
          xScale={{
            type: "band",
            paddingInner: 0.4,
            paddingOuter: 0.2,
            maxBandWidth: 44,
          }}
          y2Scale={{ type: "linear" }}
          appearGeneration={0}
          motion={{
            appear: { duration: 600, easing: "easeOut" },
            update: { duration: 500, easing: "easeInOut" },
            enter: { duration: 100 },
            exit: { duration: 120 },
          }}
          accessibilityLabel={`${
            segment() === "cloud" ? "Cloud" : "Devices"
          } revenue and net margin by quarter: $${fixed(
            year(),
            1,
          )}B over the last four, ${losses()} quarters at a loss`}
          accessibilityValue={{
            text:
              hover() == null
                ? undefined
                : `${shown().quarter}: revenue $${fixed(
                    shown().revenue,
                    1,
                  )}B, net margin ${fixed(shown().margin, 1)} percent`,
          }}
          crossLineStyle={{
            width: "100%",
            backgroundColor: alpha(p.ink, 0.05),
          }}
          tooltipPlacement="pointer"
          tooltipOffset={8}
          tooltipContent={
            <View style={tipCard()}>
              <Text style={tipTitle()}>
                {shown().quarter.replace(" ", " 20").toUpperCase()}
              </Text>
              <Text
                style={{
                  fontFamily: "monospace",
                  fontSize: 12,
                  fontWeight: "600",
                  color: p.ink,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {`$${fixed(shown().revenue, 1)}B / ${signed(
                  shown().margin,
                  1,
                )}%`}
              </Text>
            </View>
          }
          onHoverChange={({ index }) => hover.set(index)}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineColor: p.accent,
            outlineOffset: 2,
          }}
          style={chartStyle(MARGIN_HEIGHT, {
            left: MARGIN_SIDE,
            right: MARGIN_SIDE,
            bottom: 43,
          })}
        >
          <Grid style={gridStyle()} />
          <Grid y={[0]} style={baselineStyle()} />
          <Bar
            value="revenue"
            cornerRadii={{ topLeft: 3, topRight: 3 }}
            stagger={0.35}
            inactiveOpacity={0.42}
            style={{
              fill: alpha(p.ink, 0.32),
              stroke: alpha(p.ink, 0.55),
              strokeWidth: 1,
            }}
          />
          <Line
            y="margin"
            scale="y2"
            curve="linear"
            dot
            dotStyle={{
              width: 7,
              height: 7,
              borderRadius: 3.5,
              borderWidth: 1.5,
              borderColor: p.accent,
              backgroundColor: p.surface,
            }}
            hoverDotStyle={{
              width: 11,
              height: 11,
              borderRadius: 5.5,
              borderWidth: 2,
              borderColor: p.accent,
              backgroundColor: p.surface,
            }}
            style={{ stroke: p.accent, strokeWidth: 2, fill: "none" }}
          />
          <PlotAxis
            placement="left"
            format={(value) =>
              value < 0 ? "" : value === 0 ? "$0" : `$${fixed(value, 0)}B`
            }
            labelStyle={{
              ...axisText(),
              width: MARGIN_SIDE,
              paddingRight: 8,
              textAlign: "right",
            }}
          />
          <PlotAxis
            placement="right"
            scale="y2"
            format={(value) =>
              `${value < 0 ? "-" : ""}${fixed(Math.abs(value), 0)}%`
            }
            labelStyle={{
              ...axisText(),
              width: MARGIN_SIDE,
              paddingLeft: 8,
            }}
          />
          <PlotAxis
            format={(value) => QUARTER_NAMES[value].slice(0, 2)}
            labelStyle={below()}
          />
          <PlotAxis
            tickValues={[1.5, 5.5]}
            format={(value) => (value < 4 ? "2025" : "2026")}
            labelStyle={{ ...below(), paddingTop: 19, color: p.muted }}
          />
        </Plot>
      </View>

      <Readout>
        <Figure label="Last 4Q" value={`$${fixed(year(), 1)}B`} />
        <Figure
          label="Best margin"
          value={`${signed(Math.max(...rows().map((row) => row.margin)), 1)}%`}
          tone="up"
        />
        <Figure
          label="Loss quarters"
          value={`${losses()} / ${rows().length}`}
          tone={losses() > 0 ? "down" : undefined}
        />
        <Figure
          label="This quarter"
          value={`$${fixed(shown().revenue, 1)}B / ${signed(
            shown().margin,
            1,
          )}%`}
        />
      </Readout>

      <ChoiceBar
        label="Business segment"
        value={segment()}
        options={MARGIN_SEGMENTS}
        onChange={(next) => {
          segment.set(next);
          hover.set(null);
        }}
      />
    </MarketCard>
  );
}
