import type { JSX } from "nsh";
import { Text, View } from "nsh";
import { AsciiFrame, Badge } from "nsh-ascii";
import { playgroundFocus } from "./state";

export function Eyebrow(props: { children: string; class?: string }) {
  return (
    <Text class={`font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

export function Muted(props: { children: string; class?: string }) {
  return <Text class={`text-sm leading-relaxed text-muted-foreground ${props.class ?? ""}`}>{props.children}</Text>;
}

export function Mono(props: { children: string; class?: string }) {
  return <Text class={`font-mono text-xs ${props.class ?? ""}`}>{props.children}</Text>;
}

export function Panel(props: {
  title: string;
  tone?: "default" | "accent" | "danger";
  class?: string;
  children: JSX.Element;
}) {
  return (
    <AsciiFrame title={props.title} tone={props.tone ?? "default"} class={props.class}>
      {props.children}
    </AsciiFrame>
  );
}

export function Card(props: { class?: string; children: JSX.Element }) {
  return (
    <View class={`flex-col gap-3 border-2 border-border bg-card p-4 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

export function Section(props: {
  index: string;
  title: string;
  description: string;
  children: JSX.Element;
}) {
  const hidden = () => {
    const focus = playgroundFocus();
    return focus !== null && focus !== props.index;
  };
  return (
    <View class={`gap-4 ${hidden() ? "hidden" : ""}`}>
      <View class="gap-1">
        <Eyebrow>{`${props.index} / ${props.title}`}</Eyebrow>
        <Text role="header" accessibilityLevel={2} class="font-mono text-xl font-bold uppercase tracking-tight">
          {props.title}
        </Text>
        <Muted>{props.description}</Muted>
      </View>
      {props.children}
    </View>
  );
}

export function Metric(props: { label: string; value: string; note: string }) {
  return (
    <Card class="min-w-[150px] flex-1">
      <Eyebrow>{props.label}</Eyebrow>
      <Text class="font-mono text-3xl font-bold tracking-tight text-accent-foreground">{props.value}</Text>
      <Muted>{props.note}</Muted>
    </Card>
  );
}

export function CodeLabel(props: { children: string }) {
  return (
    <View class="flex-row items-center gap-2">
      <View class="h-2 w-2 bg-primary" />
      <Text class="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        {props.children}
      </Text>
    </View>
  );
}

