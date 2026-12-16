import { Text, View } from "nsh";
import {
  AsciiFrame,
  AsciiMeter,
  Attachment,
  Avatar,
  Badge,
  BootSequence,
  Bubble,
  BubbleContent,
  Button,
  Direction,
  Input,
  LogViewer,
  Marker,
  MarkerContent,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
  MessageScroller,
  ProcessTable,
  StatusDashboard,
  StatusLine,
  TerminalWindow,
} from "nsh-ascii";
import { command, lastCommand, presses, progress } from "../state";
import { Card, CodeLabel, Eyebrow, Mono, Panel, Section } from "../ui";

const banner = `+--------------------------------------------+
|  N S H  /  A S C I I                       |
|  DOT-PIXEL COMPONENT SYSTEM                |
|  build 0001 / rust nshm / tsx showcase     |
+--------------------------------------------+`;

export function Terminal() {
  return (
    <View class="gap-10">
      <Section
        index="01"
        title="Session"
        description="A composed terminal workspace: navigation, commands, state and output."
      >
        <View class="flex-row flex-wrap items-stretch gap-4">
          <AsciiFrame title="SESSION / 001" tone="accent" class="min-w-0 basis-full flex-[2] lg:basis-[560px]">
            <View class="gap-4">
              <Text class="font-mono text-[11px] font-bold leading-tight text-foreground">{banner}</Text>
              <View class="gap-1.5">
                <Text class="font-mono text-xs text-muted-foreground">12:04:01  boot    native runtime ready</Text>
                <Text class="font-mono text-xs text-muted-foreground">12:04:02  build   rust components linked</Text>
                <Text class="font-mono text-xs text-accent-foreground">12:04:03  emit    tsx declarations generated</Text>
                <Text class="font-mono text-xs text-muted-foreground">12:04:04  listen  input loop active</Text>
              </View>
              <View class="h-px w-full bg-border" />
              <View class="flex-row items-center gap-2">
                <Text class="font-mono text-sm font-bold text-accent-foreground">{">"}</Text>
                <Input
                  value={command()}
                  placeholder="enter command"
                  accessibilityLabel="Terminal command"
                  class="flex-1"
                  onChange={(event) => command.set(event.value)}
                  onSubmit={(event) => lastCommand.set(event.value)}
                />
                <Button
                  label="Run"
                  size="sm"
                  onPress={() => {
                    lastCommand.set(command());
                    presses.update((value) => value + 1);
                  }}
                />
              </View>
              <View class="flex-row items-center gap-2">
                <Text class="font-mono text-xs text-muted-foreground">{`LAST / ${lastCommand()}`}</Text>
                <View class="flex-1" />
                <Text class="font-mono text-xs text-foreground">{`EXEC ${String(presses()).padStart(2, "0")}`}</Text>
              </View>
              <Text class="font-mono text-xs text-accent-foreground">_</Text>
            </View>
          </AsciiFrame>

          <Panel title="TELEMETRY" class="min-w-[260px] flex-1">
            <View class="gap-4">
              <View class="flex-row items-center gap-2">
                <Badge label="live" variant="accent" />
                <Text class="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">local</Text>
              </View>
              <View class="gap-3">
                <StatusLine label="RENDER" value="60 FPS" tone="success" />
                <StatusLine label="INPUT" value="READY" tone="active" />
                <StatusLine label="QUEUE" value="01" tone="warning" />
              </View>
              <View class="h-px w-full bg-border" />
              <CodeLabel>JOB / CURRENT</CodeLabel>
              <AsciiMeter value={progress()} width={22} accessibilityLabel="Current job" />
              <Button
                label="Advance job"
                variant="outline"
                size="sm"
                onPress={() => progress.update((value) => (value >= 100 ? 0 : value + 10))}
              />
            </View>
          </Panel>
        </View>
      </Section>

      <Section
        index="02"
        title="Command history"
        description="The same shell can tell a story without becoming a fake product UI."
      >
        <View class="flex-row flex-wrap gap-4">
          <Card class="min-w-[360px] flex-1">
            <Eyebrow>HISTORY</Eyebrow>
            <View class="gap-2">
              <Mono>{"> status --watch"}</Mono>
              <Mono class="text-foreground">{"> build --release"}</Mono>
              <Mono>{"> test controls"}</Mono>
              <Mono>{"> docs --open"}</Mono>
            </View>
          </Card>
          <Card class="min-w-[360px] flex-1">
            <Eyebrow>SHORTCUTS</Eyebrow>
            <View class="gap-2">
              <Mono>CTRL + K .... COMMAND PALETTE</Mono>
              <Mono>CTRL + R .... REBUILD</Mono>
              <Mono>CTRL + L .... CLEAR LOG</Mono>
              <Mono>ESC ......... CLOSE LAYER</Mono>
            </View>
          </Card>
        </View>
      </Section>

      <Section
        index="03"
        title="Composition"
        description="The terminal look is built from reusable frames, badges, inputs and status rows."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="FRAME">
            <Mono>{"> AsciiFrame / default"}</Mono>
          </Panel>
          <Panel title="ACCENT" tone="accent">
            <Mono>{"> AsciiFrame / accent"}</Mono>
          </Panel>
          <Panel title="DANGER" tone="danger">
            <Mono>{"> AsciiFrame / danger"}</Mono>
          </Panel>
        </View>
      </Section>

      <Section
        index="04"
        title="Terminal recipes"
        description="Signature compositions built only from the library's existing primitives."
      >
        <View class="flex-row flex-wrap gap-4">
          <TerminalWindow
            title="nsh-ascii / build"
            status="RUNNING"
            prompt="> build --release"
            class="min-w-0 basis-full flex-[2] lg:basis-[520px]"
            actions={<Badge label="live" variant="accent" />}
          >
            <BootSequence
              progress={78}
              lines={[
                { label: "native", message: "runtime linked", state: "ok" },
                { label: "rust", message: "components compiled", state: "ok" },
                { label: "tsx", message: "declarations emitted", state: "active" },
                { label: "web", message: "waiting for assets", state: "warning" },
              ]}
            />
          </TerminalWindow>
          <StatusDashboard
            eyebrow="SYSTEM / HEALTH"
            title="Runtime"
            progress={progress()}
            metrics={[
              { label: "CPU", value: "18%", tone: "success" },
              { label: "MEMORY", value: "64 MB", tone: "success" },
              { label: "QUEUE", value: "03", tone: "warning" },
              { label: "ERRORS", value: "00", tone: "muted" },
            ]}
            class="min-w-[300px] flex-1"
          />
        </View>

        <View class="mt-4 flex-row flex-wrap gap-4">
          <Panel title="LOG / VIEWER" class="min-w-0 basis-full flex-[2] lg:basis-[480px]">
            <LogViewer
              maxRows={8}
              entries={[
                { time: "12:04:01", level: "info", message: "native runtime ready" },
                { time: "12:04:02", level: "success", message: "rust components linked" },
                { time: "12:04:03", level: "debug", message: "tsx declarations emitted" },
                { time: "12:04:04", level: "warning", message: "docs screenshot missing" },
                { time: "12:04:05", level: "info", message: "gallery listening" },
              ]}
            />
          </Panel>
          <Panel title="PROCESS / TABLE" class="min-w-[360px] flex-1">
            <ProcessTable
              rows={[
                { id: "001", name: "core", state: "running", progress: 82 },
                { id: "002", name: "ascii", state: "ready", progress: 100 },
                { id: "003", name: "forms", state: "review", progress: 64 },
                { id: "004", name: "overlay", state: "queued", progress: 12 },
              ]}
            />
          </Panel>
        </View>
      </Section>

      <Section
        index="05"
        title="Chat surface"
        description="Chat primitives use the same hard borders, markers and status vocabulary."
      >
        <View class="flex-row flex-wrap items-start gap-4">
          <Panel title="TRANSCRIPT / LIVE" class="min-w-0 basis-full flex-[2] lg:basis-[520px]">
            <MessageScroller accessibilityLabel="Build chat" class="h-[340px]">
              <View class="gap-4">
                <Direction direction="system">
                  <Marker variant="separator">
                    <MarkerContent text="TODAY" />
                  </Marker>
                </Direction>
                <Message align="start">
                  <MessageAvatar><Avatar fallback="OP" alt="OP" /></MessageAvatar>
                  <MessageContent>
                    <MessageHeader text="operator">
                      <Text class="font-mono text-[11px] text-muted-foreground">12:04</Text>
                    </MessageHeader>
                    <Text class="text-sm">The web build is online. Native behavior is intact.</Text>
                    <MessageFooter text="delivered" />
                  </MessageContent>
                </Message>
                <Message align="end">
                  <MessageAvatar><Avatar fallback="ME" alt="ME" /></MessageAvatar>
                  <MessageContent>
                    <MessageHeader text="you">
                      <Text class="font-mono text-[11px] text-muted-foreground">12:05</Text>
                    </MessageHeader>
                    <Text class="text-sm">Run the overlay and menu audit next.</Text>
                    <MessageFooter text="read" />
                  </MessageContent>
                </Message>
              </View>
            </MessageScroller>
          </Panel>
          <View class="min-w-[280px] flex-1 gap-4">
            <Card>
              <CodeLabel>BUBBLE / OUTGOING</CodeLabel>
              <Bubble align="end">
                <BubbleContent>
                  <Text class="text-sm">Compiled and ready for review.</Text>
                </BubbleContent>
              </Bubble>
            </Card>
            <Attachment
              name="nsh-ascii-web.zip"
              meta="5.9 MB / application/zip"
              status="ready"
            />
            <Attachment
              name="build.log"
              meta="18 KB / text/plain"
              glyph="LOG"
              status="uploading"
            />
          </View>
        </View>
      </Section>
    </View>
  );
}

