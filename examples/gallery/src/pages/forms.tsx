import { Text, View } from "nsh";
import {
  Alert,
  AsciiMeter,
  Badge,
  Button,
  Calendar,
  Checkbox,
  Field,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputOtp,
  Label,
  NativeSelect,
  Radio,
  RadioGroup,
  Slider,
  Switch,
  Textarea,
  Toggle,
} from "nsh-ascii";
import {
  checkAscii,
  checkBuild,
  command,
  issueState,
  lastCommand,
  nativeSelect,
  notes,
  otp,
  progress,
  radioChoice,
  settingsState,
  slider,
  switchOn,
  toggleOn,
} from "../state";
import { Card, CodeLabel, Eyebrow, Mono, Muted, Panel, Section } from "../ui";

export function Forms() {
  return (
    <View class="gap-10">
      <Section
        index="01"
        title="Text input"
        description="A controlled native field with pixel edges and live state."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="COMMAND INPUT" class="min-w-0 basis-full flex-1 lg:basis-[420px]">
            <View class="gap-4">
              <View class="gap-2">
                <CodeLabel>COMMAND</CodeLabel>
                <Input
                  value={command()}
                  placeholder="type a command"
                  accessibilityLabel="Command"
                  onChange={(event) => command.set(event.value)}
                />
              </View>
              <View class="flex-row flex-wrap items-center gap-3">
                <Button label="Run command" onPress={() => lastCommand.set(command())} />
                <Button label="Clear" variant="outline" onPress={() => command.set("")} />
                <Text class="font-mono text-xs text-muted-foreground">{`${command().length} chars`}</Text>
              </View>
            </View>
          </Panel>
          <Card class="min-w-[300px] flex-1">
            <Eyebrow>LIVE PREVIEW</Eyebrow>
            <Text class="truncate font-mono text-sm font-bold text-accent-foreground">
              {`> ${command() || "_"}`}
            </Text>
            <Text class="font-mono text-xs text-muted-foreground">{`LAST / ${lastCommand()}`}</Text>
            <View class="h-px w-full bg-border" />
            <Muted>Return submits too; the app owns the value and decides what runs.</Muted>
          </Card>
        </View>
      </Section>

      <Section
        index="02"
        title="Configuration"
        description="A terminal setup card composed from checks, inputs and actions."
      >
        <Panel title="PROJECT SETTINGS" tone="accent">
          <View class="gap-5">
            <View class="flex-row flex-wrap gap-5">
              <View class="min-w-[260px] flex-1 gap-2">
                <CodeLabel>PROJECT NAME</CodeLabel>
                <Input defaultValue="nsh-ascii" accessibilityLabel="Project name" />
              </View>
              <View class="min-w-[260px] flex-1 gap-2">
                <CodeLabel>OUTPUT</CodeLabel>
                <Input defaultValue="./dist" accessibilityLabel="Output directory" />
              </View>
            </View>
            <View class="gap-3 border-t-2 border-border pt-4">
              <Checkbox
                label="Build Rust components"
                checked={checkBuild()}
                onCheckedChange={(e) => checkBuild.set(e.checked)}
              />
              <Checkbox
                label="Emit TSX declarations"
                checked={checkAscii()}
                onCheckedChange={(e) => checkAscii.set(e.checked)}
              />
            </View>
            <View class="flex-row items-center justify-between gap-3 border-t-2 border-border pt-4">
              <View class="flex-row items-center gap-2">
                <Badge
                  label={settingsState()}
                  variant={settingsState() === "applied" ? "accent" : "outline"}
                />
                <Text class="font-mono text-xs text-muted-foreground">draft / 003</Text>
              </View>
              <Button label="Apply settings" size="sm" onPress={() => settingsState.set("applied")} />
            </View>
          </View>
        </Panel>
      </Section>

      <Section
        index="03"
        title="Input states"
        description="Disabled, read-only and alert states remain legible and unmistakable."
      >
        <View class="flex-row flex-wrap gap-4">
          <Card class="min-w-[260px] flex-1">
            <CodeLabel>DISABLED</CodeLabel>
            <Input defaultValue="locked" disabled accessibilityLabel="Disabled example" />
            <Muted>No focus, no edit, still readable.</Muted>
          </Card>
          <Card class="min-w-[260px] flex-1">
            <CodeLabel>READ ONLY</CodeLabel>
            <Input defaultValue="build-0001" readonly accessibilityLabel="Read only example" />
            <Muted>Selectable and copyable, not editable.</Muted>
          </Card>
          <Card class="min-w-[260px] flex-1">
            <CodeLabel>ALERT</CodeLabel>
            <Alert title="Missing argument" tone="danger">
              <Mono>Expected a target after `build`.</Mono>
            </Alert>
          </Card>
        </View>
      </Section>

      <Section
        index="04"
        title="Run state"
        description="Progress persists across pages through the shared demo store."
      >
        <Panel title="QUEUE / CURRENT JOB">
          <View class="gap-3">
            <AsciiMeter value={progress()} width={36} accessibilityLabel="Current job progress" />
            <Text class="font-mono text-xs text-muted-foreground">
              {`JOB 0001 / ${progress()}% / ${progress() >= 100 ? "COMPLETE" : "RUNNING"}`}
            </Text>
          </View>
        </Panel>
      </Section>

      <Section
        index="05"
        title="Switches and toggles"
        description="Pressed state is carried by fill, text and symbol, not color alone."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="CONFIG / FLAGS" class="min-w-0 basis-full flex-1 lg:basis-[360px]">
            <View class="gap-4">
              <Switch
                label="Cursor blink"
                checked={switchOn()}
                onCheckedChange={(event) => switchOn.set(event.checked)}
              />
              <Toggle
                label="Compact mode"
                pressed={toggleOn()}
                onPressedChange={(event) => toggleOn.set(event.pressed)}
              />
              <Text class="font-mono text-xs text-muted-foreground">
                {`BLINK=${switchOn() ? "ON" : "OFF"} / COMPACT=${toggleOn() ? "ON" : "OFF"}`}
              </Text>
            </View>
          </Panel>
          <Panel title="RADIO / TYPE">
            <RadioGroup
              value={radioChoice()}
              orientation="vertical"
              accessibilityLabel="Interface type"
              onValueChange={(event) => radioChoice.set(event.value)}
            >
              <View class="gap-3">
                <Radio value="pixel" label="Pixel terminal" />
                <Radio value="paper" label="Printed system" />
                <Radio value="game" label="8-bit console" />
              </View>
            </RadioGroup>
          </Panel>
        </View>
      </Section>

      <Section
        index="06"
        title="Composed field"
        description="Label, description, control and validation stay one repeatable unit."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="ISSUE / NEW" class="min-w-0 basis-full flex-[2] lg:basis-[460px]">
            <View class="gap-5">
              <Field
                label="Summary"
                description="One sentence that survives a terminal width."
                required
              >
                <Input value={command()} placeholder="What changed?" onChange={(event) => command.set(event.value)} />
              </Field>
              <Field
                label="Notes"
                description="Multiline native input with pixel edges."
                error={notes().length < 8 ? "Keep at least 8 characters." : null}
              >
                <Textarea
                  value={notes()}
                  placeholder="Add implementation notes"
                  onChange={(event) => {
                    notes.set(event.value);
                    issueState.set("draft");
                  }}
                />
              </Field>
              <View class="flex-row items-center justify-between gap-3">
                <View class="flex-row items-center gap-2">
                  <Badge label={`${notes().length} chars`} variant="outline" />
                  <Badge
                    label={issueState()}
                    variant={issueState() === "created" ? "accent" : "outline"}
                  />
                </View>
                <Button
                  label="Create issue"
                  size="sm"
                  disabled={notes().length < 8}
                  onPress={() => issueState.set("created")}
                />
              </View>
            </View>
          </Panel>
          <Card class="min-w-[280px] flex-1">
            <Eyebrow>FORM CONTRACT</Eyebrow>
            <Mono>&gt; label is structural</Mono>
            <Mono>&gt; help is secondary</Mono>
            <Mono>&gt; error keeps its slot</Mono>
            <Mono>&gt; focus never disappears</Mono>
          </Card>
        </View>
      </Section>

      <Section
        index="07"
        title="Advanced inputs"
        description="Grouped fields, native selection, sliders and one-time codes retain native behavior."
      >
        <View class="flex-row flex-wrap gap-4">
          <Card class="min-w-0 basis-full flex-1 lg:basis-[360px]">
            <Label label="SEARCH MODULE" required />
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText label=">" />
              </InputGroupAddon>
              <InputGroupInput placeholder="filter components" accessibilityLabel="Search modules" />
              <InputGroupAddon align="inlineEnd">
                <InputGroupButton label="GO" variant="ascii" accessibilityLabel="Search" />
              </InputGroupAddon>
            </InputGroup>
            <Label label="TARGET" />
            <NativeSelect
              value={nativeSelect()}
              options={[
                { value: "core", title: "core" },
                { value: "forms", title: "forms" },
                { value: "overlays", title: "overlays" },
              ]}
              accessibilityLabel="Target module"
              onChange={(event) => nativeSelect.set(event.value)}
            />
            <Text class="font-mono text-xs text-muted-foreground">{`SELECTED / ${nativeSelect()}`}</Text>
          </Card>
          <Card class="min-w-0 basis-full flex-1 lg:basis-[360px]">
            <CodeLabel>{`SLIDER / ${slider()}`}</CodeLabel>
            <Slider
              value={slider()}
              min={0}
              max={100}
              step={4}
              accessibilityLabel="Density"
              onChange={(event) => {
                if (typeof event.value === "number") slider.set(event.value);
              }}
            />
            <Label label="RECOVERY CODE" required />
            <InputOtp
              length={6}
              groups={3}
              value={otp()}
              accessibilityLabel="Recovery code"
              onChange={(event) => otp.set(event.value)}
            />
            <Text class="font-mono text-xs text-muted-foreground">
              {otp().length === 6 ? "CODE / READY" : `${otp().length}/6 cells`}
            </Text>
          </Card>
        </View>
      </Section>

      <Section
        index="08"
        title="Calendar"
        description="Native month navigation with single-date selection and square day cells."
      >
        <View class="flex-row flex-wrap gap-4">
          <Panel title="RELEASE DATE" class="min-w-0 basis-full lg:basis-[360px]">
            <Calendar
              mode="single"
              defaultSelected="2026-12-12"
              showOutsideDays
              previousAccessibilityLabel="Previous month"
              nextAccessibilityLabel="Next month"
              onSelect={(event) => lastCommand.set(String(event.value ?? ""))}
            />
          </Panel>
          <Card class="min-w-[260px] flex-1">
            <Eyebrow>DATE CONTRACT</Eyebrow>
            <Mono>{"> keyboard month navigation"}</Mono>
            <Mono>{"> disabled date matcher"}</Mono>
            <Mono>{"> single or range value"}</Mono>
            <Muted>Calendar behavior comes from nsh/base; this library owns the terminal grid.</Muted>
          </Card>
        </View>
      </Section>
    </View>
  );
}

