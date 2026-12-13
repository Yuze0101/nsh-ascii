import type { JSX, TextStyle, ViewStyle } from "nsh";
import { Text, token, View } from "nsh";
import { Button } from "nsh-ascii";

export type ChartTone = "default" | "accent" | "danger" | "up" | "down";

export function chartToneColor(tone?: ChartTone) {
  if (tone === "danger" || tone === "down") return token("destructive");
  if (tone === "accent" || tone === "up") return token("accent-foreground");
  return token("foreground");
}

export function chartAlpha(color: string, opacity: number) {
  const byte = Math.max(0, Math.min(255, Math.round(opacity * 255)))
    .toString(16)
    .padStart(2, "0");
  const value = color.trim();
  if (/^#[0-9a-f]{8}$/i.test(value)) return `${value.slice(0, 7)}${byte}`;
  if (/^#[0-9a-f]{6}$/i.test(value)) return `${value}${byte}`;
  return value;
}

export function chartAxisStyle(
  size = 10,
  color = token("muted-foreground"),
): TextStyle {
  return {
    fontFamily: "monospace",
    fontSize: size,
    fontWeight: "500",
    color,
    fontVariant: "tabular-nums",
  };
}

export function chartBelowAxisStyle(
  size = 10,
  color = token("muted-foreground"),
): TextStyle {
  return {
    ...chartAxisStyle(size, color),
    lineHeight: size + 3,
    paddingTop: 7,
  };
}

export function chartGridStyle(
  opacity = 0.45,
  color = token("border"),
): ViewStyle {
  return {
    stroke: color,
    strokeWidth: 1,
    opacity,
  };
}

export function chartBaselineStyle(
  opacity = 0.55,
  color = token("border"),
  width = 1.5,
): ViewStyle {
  return {
    stroke: color,
    strokeWidth: width,
    opacity,
  };
}

export function chartReferenceStyle(
  color = token("muted-foreground"),
  opacity = 0.55,
): ViewStyle {
  return {
    stroke: color,
    strokeWidth: 1,
    strokeDasharray: "2 3",
    opacity,
  };
}

export function chartFocusStyle(): ViewStyle {
  return {
    outlineWidth: 2,
    outlineOffset: 3,
    outlineColor: token("ring"),
    borderRadius: 1,
  };
}

export function ChartCard(props: {
  code?: string;
  index?: string;
  title: string;
  note: string;
  level?: 2 | 3;
  children: JSX.Element;
}) {
  const eyebrow = props.code
    ? `MARKET / ${props.code}`
    : props.index
      ? `ANALYSIS / ${props.index}`
      : null;
  return (
    <View class="flex w-full min-w-0 flex-col gap-4 border-2 border-border bg-card p-4">
      <View class="flex w-full min-w-0 flex-col gap-1">
        {eyebrow ? (
          <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
            {eyebrow}
          </Text>
        ) : null}
        <Text
          role="header"
          accessibilityLevel={props.level ?? 3}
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

export function ChartChoice<T extends string>(props: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  variant?: "row" | "plain";
}) {
  const tabs = (
    <View
      role="tablist"
      accessibilityLabel={props.accessibilityLabel ?? props.label}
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
            accessibilityState={{ selected }}
            onPress={() => props.onChange(option.value)}
          />
        );
      })}
    </View>
  );
  if (props.variant === "plain") return tabs;
  return (
    <View class="flex w-full flex-row flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
      <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {props.label}
      </Text>
      {tabs}
    </View>
  );
}

export function ChartReadout(props: {
  label: string;
  value: string;
  note: string;
  tone?: ChartTone;
}) {
  return (
    <View class="flex w-full flex-col gap-1 border-t border-border pt-3">
      <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {props.label}
      </Text>
      <View class="flex w-full flex-row flex-wrap items-baseline gap-2">
        <Text
          style={{
            color: chartToneColor(props.tone),
            fontFamily: "monospace",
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

export function ChartReadoutRow(props: { children: JSX.Element }) {
  return (
    <View class="flex w-full flex-row flex-wrap gap-3 border-t border-border pt-3">
      {props.children}
    </View>
  );
}

export function ChartFigure(props: {
  label: string;
  value: string;
  note?: string;
  tone?: ChartTone;
}) {
  return (
    <View class="min-w-[96px] flex-1 flex-col gap-1">
      <Text class="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
        {props.label}
      </Text>
      <Text
        style={{
          color: chartToneColor(props.tone),
          fontFamily: "monospace",
          fontSize: 13,
          fontWeight: 600,
          fontVariant: "tabular-nums",
        }}
      >
        {props.value}
      </Text>
      {props.note ? (
        <Text class="font-mono text-[11px] text-muted-foreground">{props.note}</Text>
      ) : null}
    </View>
  );
}

export function ChartFigures(props: {
  items?: { label: string; value: string; tone?: ChartTone }[];
  children?: JSX.Element;
}) {
  return (
    <View class="flex w-full flex-row flex-wrap gap-x-5 gap-y-3 border-t border-border pt-3">
      {props.items
        ? props.items.map((item) => (
            <ChartFigure label={item.label} value={item.value} tone={item.tone} />
          ))
        : props.children}
    </View>
  );
}

export function ChartLegendKey(props: {
  color: string;
  label: string;
  value?: string;
  kind?: "line" | "bar" | "dot" | "square";
  hollow?: boolean;
}) {
  const kind = props.kind ?? "dot";
  return (
    <View class="flex flex-row items-center gap-1.5">
      {kind === "line" ? (
        <View style={{ width: 18, height: 2, backgroundColor: props.color }} />
      ) : kind === "bar" || kind === "square" ? (
        <View style={{ width: 8, height: 8, backgroundColor: props.color }} />
      ) : (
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
      )}
      <Text class="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
        {props.label}
      </Text>
      {props.value ? (
        <Text class="font-mono text-xs font-bold tabular-nums text-foreground">{props.value}</Text>
      ) : null}
    </View>
  );
}

export function ChartLegendRow(props: { children: JSX.Element }) {
  return <View class="flex flex-row flex-wrap items-center gap-x-4 gap-y-2">{props.children}</View>;
}

export function ChartRamp(props: { colors: string[]; labels: string[] }) {
  return (
    <View class="w-full flex-col gap-1">
      <View class="flex h-2 w-full flex-row overflow-hidden border border-border">
        {props.colors.map((color) => (
          <View style={{ flexGrow: 1, backgroundColor: color }} />
        ))}
      </View>
      <View class="flex flex-row justify-between gap-2">
        {props.labels.map((label) => (
          <Text class="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

export function ChartFooter(props: { children: JSX.Element }) {
  return (
    <View class="flex flex-row flex-wrap items-end justify-between gap-4 border-t border-border pt-3">
      {props.children}
    </View>
  );
}
