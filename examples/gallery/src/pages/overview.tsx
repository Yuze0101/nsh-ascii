import { Text, View } from "nsh";
import { AsciiFrame, AsciiMeter, AsciiRule, Badge, Button, Kbd, StatusLine } from "nsh-ascii";
import { catalog } from "../catalog";
import { presses } from "../state";
import { Card, Eyebrow, Metric, Mono, Muted, Panel, Section } from "../ui";

const bootLines = `> handshake ...... OK
> renderer ....... PIXEL
> input .......... NATIVE
> chroma .......... 2 COLORS
> ascii ........... PRINTABLE
_`;

export function Overview() {
  return (
    <View class="gap-10">
      <View class="flex-row flex-wrap items-stretch gap-6">
        <View class="min-w-0 basis-full flex-1 justify-center gap-5 lg:basis-[380px]">
          <Eyebrow>NSH / COMPONENT SYSTEM / BUILD 0001</Eyebrow>
          <Text class="font-mono text-4xl font-bold leading-tight tracking-tight">
            SMALL PIXELS.{"\n"}LOUD INTERFACES.
          </Text>
          <Muted>
            A Rust component language for Native Shell: hard edges, printable ASCII, native behavior and just enough
            acid green to keep the machine awake.
          </Muted>
          <View class="flex-row flex-wrap items-center gap-3">
            <Button label="Execute demo" onPress={() => presses.update((value) => value + 1)} />
          </View>
          <View class="flex-row flex-wrap items-center gap-3">
            <Badge label="Rust native" variant="accent" />
            <Badge label="TSX ready" variant="outline" />
            <Kbd label="CTRL" />
            <Kbd label="K" />
          </View>
        </View>

        <AsciiFrame title="SYSTEM BOOT" tone="accent" class="w-[430px]">
          <View class="gap-4">
            <View class="gap-1">
              <Text class="font-mono text-3xl font-bold tracking-[0.24em] text-accent-foreground">N S H</Text>
              <Text class="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-muted-foreground">
                ASCII / PIXEL SYSTEM
              </Text>
            </View>
            <AsciiRule length={18} />
            <Text class="font-mono text-xs leading-relaxed">{bootLines}</Text>
            <AsciiMeter value={74} width={30} accessibilityLabel="Boot progress" />
          </View>
        </AsciiFrame>
      </View>

      <View class="flex-row flex-wrap gap-3">
        <Metric label="COMPONENTS" value={String(catalog.length)} note="Rust nshm exports" />
        <Metric label="PIXEL UNIT" value="02PX" note="Inside a 04px grid" />
        <Metric label="PALETTE" value="02+1" note="Ink, paper, acid" />
        <Metric label="STATES" value="05" note="Quiet to destructive" />
      </View>

      <Section
        index="01"
        title="Runtime"
        description="The system is intentionally small: one implementation, native behavior, visible state."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="RUNTIME / STATUS" class="min-w-[320px] flex-1">
            <View class="gap-3">
              <StatusLine label="ENGINE" value="READY" tone="success" />
              <StatusLine label="INPUT" value="LISTENING" tone="active" />
              <StatusLine label="RENDER" value="PIXEL PERFECT" tone="success" />
              <StatusLine label="NETWORK" value="LOCAL ONLY" tone="muted" />
            </View>
          </Panel>

          <Panel title="DESIGN / MANIFESTO" class="min-w-[320px] flex-1">
            <View class="gap-2">
              <Mono>{"> LEGIBLE BEFORE CLEVER"}</Mono>
              <Mono>{"> ASCII IS STRUCTURE, NOT NOISE"}</Mono>
              <Mono>{"> COLOR NEVER CARRIES MEANING ALONE"}</Mono>
              <Mono>{"> FOCUS MUST BE OBVIOUS"}</Mono>
              <Mono>{"> MOTION MUST EARN ITS FRAMES"}</Mono>
            </View>
          </Panel>
        </View>
      </Section>

      <Section
        index="02"
        title="Glyph inventory"
        description="A compact vocabulary for prompts, state, rules and progress."
      >
        <View class="flex-row flex-wrap gap-4">
          <Card class="min-w-[220px] flex-1">
            <Eyebrow>ACTION</Eyebrow>
            <View class="gap-2">
              <Mono>{"> RUN_"}</Mono>
              <Mono>{"[ EXECUTE ]"}</Mono>
              <Mono>{"< BACK"}</Mono>
            </View>
          </Card>
          <Card class="min-w-[220px] flex-1">
            <Eyebrow>STATE</Eyebrow>
            <View class="gap-2">
              <Mono>{"[x] CHECKED"}</Mono>
              <Mono>{"[ ] EMPTY"}</Mono>
              <Mono>{"[!] ATTENTION"}</Mono>
            </View>
          </Card>
          <Card class="min-w-[220px] flex-1">
            <Eyebrow>STRUCTURE</Eyebrow>
            <View class="gap-2">
              <Mono>{"+----+"}</Mono>
              <Mono>{":: SECTION"}</Mono>
              <Mono>{"// COMMENT"}</Mono>
            </View>
          </Card>
          <Card class="min-w-[220px] flex-1">
            <Eyebrow>PROGRESS</Eyebrow>
            <View class="gap-2">
              <Mono>{"[####......]"}</Mono>
              <Mono>{"[=>        ]"}</Mono>
              <Text class="font-mono text-xs font-bold text-accent-foreground">
                {`ACK ${String(presses()).padStart(2, "0")}`}
              </Text>
            </View>
          </Card>
        </View>
      </Section>
    </View>
  );
}

