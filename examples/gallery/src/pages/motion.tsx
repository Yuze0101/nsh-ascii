import { cleanup, reduceMotion, signal, Text, View } from "nsh";
import { Badge, Button, DotDigits } from "nsh-ascii";
import { Card, CodeLabel, Eyebrow, Muted, Panel, Section } from "../ui";

// Mirror the library motion clocks (src/ui/foundation/motion.rs):
// a ~90 ms stepped frame, a ~120 ms wave, a 530 ms hard blink and a slow
// 1.4 s / 2.1 s standby heartbeat. Reduced motion freezes every lab on its
// resting frame and creates no timers.
const FRAME_MS = 90;
const WAVE_MS = 120;
const BLINK_MS = 530;
const STANDBY_TICK_MS = 700;

const FLIP_PATTERNS: { name: string; rows: string[] }[] = [
  {
    name: "Heart",
    rows: [
      "..##......##..",
      ".####....####.",
      "##############",
      "##############",
      ".############.",
      "..##########..",
      "....######....",
    ],
  },
  {
    name: "Check",
    rows: [
      "..............",
      "..........####",
      ".........####.",
      "##......####..",
      ".####..####...",
      "..########....",
      "...######.....",
    ],
  },
  {
    name: "Play",
    rows: [
      ".....##.......",
      "....####......",
      "...######.....",
      "..########....",
      "...######.....",
      "....####......",
      ".....##.......",
    ],
  },
];

const FLIP_COLS = 14;
const FLIP_ROWS = 7;

function toCells(rows: string[]) {
  return rows.flatMap((row) => Array.from(row).map((cell) => (cell === "#" ? 1 : 0)));
}

function FlipBoard() {
  const from = signal(toCells(FLIP_PATTERNS[0].rows));
  const to = signal(toCells(FLIP_PATTERNS[0].rows));
  const wave = signal(30);
  const active = signal(0);
  const busy = signal(false);
  let timer: ReturnType<typeof setInterval> | null = null;

  const start = (index: number) => {
    if (busy() && index === active()) return;
    if (timer) clearInterval(timer);
    timer = null;
    from.set(to());
    to.set(toCells(FLIP_PATTERNS[index].rows));
    active.set(index);
    if (reduceMotion()) {
      wave.set(30);
      busy.set(false);
      return;
    }
    busy.set(true);
    wave.set(0);
    timer = setInterval(() => {
      wave.update((value) => value + 1);
      if (wave() > FLIP_COLS + FLIP_ROWS + 2) {
        if (timer) clearInterval(timer);
        timer = null;
        from.set(to());
        wave.set(30);
        busy.set(false);
      }
    }, FRAME_MS);
  };

  cleanup(() => {
    if (timer) clearInterval(timer);
  });

  const cellClass = (x: number, y: number, index: number) => {
    const distance = x + y;
    const cursor = wave();
    if (cursor >= 30) return to()[index] ? "bg-foreground" : "bg-muted";
    if (distance < cursor - 1) return to()[index] ? "bg-foreground" : "bg-muted";
    if (distance <= cursor) return "bg-primary";
    return from()[index] ? "bg-foreground" : "bg-muted";
  };

  return (
    <Panel title="Flip-dot board">
      <View class="gap-4">
        <View class="items-center justify-center border border-border bg-secondary p-5">
          <View class="flex-col gap-[3px]">
            {Array.from({ length: FLIP_ROWS }, (_, y) => (
              <View class="flex-row gap-[3px]">
                {Array.from({ length: FLIP_COLS }, (_, x) => (
                  <View class={`h-[10px] w-[10px] ${cellClass(x, y, y * FLIP_COLS + x)}`} />
                ))}
              </View>
            ))}
          </View>
        </View>
        <View class="flex-row flex-wrap items-center justify-between gap-3">
          <View class="flex-row flex-wrap items-center gap-2">
            {FLIP_PATTERNS.map((pattern, index) => (
              <Button
                label={pattern.name}
                size="sm"
                variant={index === active() ? "default" : "outline"}
                onPress={() => start(index)}
              />
            ))}
          </View>
          <View class="flex-row items-center gap-2">
            <Text class="font-mono text-[11px] text-muted-foreground">
              {busy() ? "Flipping" : "Settled"}
            </Text>
            <Badge label={FLIP_PATTERNS[active()].name} variant={busy() ? "outline" : "accent"} />
          </View>
        </View>
      </View>
    </Panel>
  );
}

const LED_BLOCKS = 24;

function Telemetry() {
  const fromStr = signal("072.4");
  const toStr = signal("072.4");
  const step = signal(99);
  let flipTimer: ReturnType<typeof setInterval> | null = null;
  let pulseCursor = 0;

  const shown = () => {
    const from = fromStr();
    const to = toStr();
    const current = step();
    if (current > 20) return to;
    return Array.from(to)
      .map((char, index) => {
        if (char < "0" || char > "9") return char;
        if (current <= index) return from[index] ?? char;
        if (current <= index + 2) return String((current * 3 + index * 5) % 10);
        return char;
      })
      .join("");
  };

  const flipTo = (next: number) => {
    const nextStr = next.toFixed(1).padStart(5, "0");
    if (nextStr === toStr()) return;
    if (reduceMotion()) {
      if (flipTimer) clearInterval(flipTimer);
      flipTimer = null;
      fromStr.set(nextStr);
      toStr.set(nextStr);
      step.set(99);
      return;
    }
    fromStr.set(shown());
    toStr.set(nextStr);
    step.set(0);
    if (flipTimer) clearInterval(flipTimer);
    flipTimer = setInterval(() => {
      step.update((value) => value + 1);
      if (step() > 9) {
        if (flipTimer) clearInterval(flipTimer);
        flipTimer = null;
        fromStr.set(toStr());
        step.set(99);
      }
    }, FRAME_MS);
  };

  const pulse = () => {
    pulseCursor += 0.9;
    const wave =
      Math.sin(pulseCursor * 1.7) * 0.28 + Math.sin(pulseCursor * 0.55) * 0.16 + 0.52;
    const next = Math.max(28, Math.min(97, wave * 100));
    flipTo(next);
  };

  const ticker = reduceMotion() ? null : setInterval(pulse, 1600);
  cleanup(() => {
    if (ticker) clearInterval(ticker);
    if (flipTimer) clearInterval(flipTimer);
  });

  const lit = () => Math.max(1, Math.round((Number(toStr()) / 100) * LED_BLOCKS));

  return (
    <Panel title="Telemetry readout">
      <View class="gap-5">
        <View class="flex-row flex-wrap items-end justify-between gap-4">
          <View class="gap-1">
            <Eyebrow>Load</Eyebrow>
            <DotDigits value={shown()} style="led" size="lg" tone="default" />
          </View>
          <View class="gap-1 items-end">
            <Eyebrow>Clock</Eyebrow>
            <Text class="font-mono text-[11px] text-muted-foreground">{`${FRAME_MS} ms / frame`}</Text>
          </View>
        </View>
        <View class="flex-row gap-[2px] items-stretch">
          {Array.from({ length: LED_BLOCKS }, (_, index) => (
            <View
              class={`h-3 flex-1 ${
                index < lit()
                  ? index === lit() - 1
                    ? "bg-primary"
                    : "bg-foreground"
                  : "bg-muted"
              }`}
            />
          ))}
        </View>
        <View class="flex-row flex-wrap items-center justify-between gap-3">
          <View class="flex-row items-center gap-2">
            <View class="h-2 w-2 bg-primary" />
            <Text class="font-mono text-[11px] text-muted-foreground">
              Split-flap digits / leading edge accent
            </Text>
          </View>
          <Button label="Pulse" size="sm" variant="outline" onPress={pulse} />
        </View>
      </View>
    </Panel>
  );
}

const SCAN_ROWS: { key: string; value: string }[] = [
  { key: "channel", value: "Ch-07" },
  { key: "carrier", value: "Locked" },
  { key: "protocol", value: "Braille / LED" },
  { key: "packets", value: "128 / 128" },
  { key: "checksum", value: "0x3FA2" },
  { key: "latency", value: "12 Ms" },
  { key: "renderer", value: "Native" },
  { key: "status", value: "[OK]" },
];

function RasterWindow() {
  const scan = signal(-1);
  const ready = signal(false);
  let timer: ReturnType<typeof setInterval> | null = null;

  const open = () => {
    if (timer) clearInterval(timer);
    timer = null;
    ready.set(false);
    if (reduceMotion()) {
      scan.set(SCAN_ROWS.length);
      ready.set(true);
      return;
    }
    scan.set(0);
    timer = setInterval(() => {
      scan.update((value) => value + 1);
      if (scan() > SCAN_ROWS.length) {
        if (timer) clearInterval(timer);
        timer = null;
        scan.set(SCAN_ROWS.length);
        ready.set(true);
      }
    }, FRAME_MS);
  };

  const close = () => {
    if (timer) clearInterval(timer);
    timer = null;
    ready.set(false);
    scan.set(-1);
  };

  cleanup(() => {
    if (timer) clearInterval(timer);
  });

  const isOpen = () => scan() >= 0;

  return (
    <Panel title="Raster window">
      <View class="gap-4">
        <View class="h-[300px] border border-border bg-secondary relative overflow-hidden">
          {isOpen() ? (
            <View class="flex-col h-full">
              <View class="h-8 flex-row items-center justify-between border-b border-primary bg-foreground px-3">
                <Text class="font-mono text-[11px] font-bold text-background">
                  :: INCOMING TRANSMISSION
                </Text>
                <Text class="font-mono text-[11px] font-bold text-background">
                  {ready() ? "Open" : "Scanning"}
                </Text>
              </View>
              <View class="flex-col">
                {SCAN_ROWS.map((row, index) => (
                  <View
                    class={`h-7 flex-row items-center justify-between border-b border-border px-3 ${
                      ready() || index < scan()
                        ? "bg-card"
                        : index === scan()
                          ? "bg-primary"
                          : "bg-muted"
                    }`}
                  >
                    <View class="flex-1 flex-row items-center justify-between">
                      <Text
                        class={`font-mono ${
                          ready() || index < scan()
                            ? "text-xs text-foreground"
                            : index === scan()
                              ? "text-[11px] font-bold text-primary-foreground"
                              : "text-xs text-muted-foreground"
                        }`}
                      >
                        {ready() || index < scan()
                          ? row.key
                          : index === scan()
                            ? `▸ ${row.key}`
                            : "░"}
                      </Text>
                      <Text
                        class={`font-mono ${
                          ready() || index < scan()
                            ? "text-xs text-muted-foreground"
                            : index === scan()
                              ? "text-[11px] text-primary-foreground"
                              : "text-xs text-muted-foreground"
                        }`}
                      >
                        {ready() || index < scan()
                          ? row.value
                          : index === scan()
                            ? "▓▓▓▒░"
                            : "░"}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <View class="h-full items-center justify-center gap-2">
              <Text class="font-mono text-xs text-muted-foreground">{"> Awaiting open_"}</Text>
              <Text class="font-mono text-[11px] text-muted-foreground">
                {`Row-by-row / ${FRAME_MS} ms`}
              </Text>
            </View>
          )}
        </View>
        <View class="flex-row flex-wrap items-center justify-between gap-3">
          <Text class="font-mono text-[11px] text-muted-foreground">
            Scanline reveal / no fade
          </Text>
          <View class="flex-row items-center gap-2">
            <Button label="Open" size="sm" onPress={open} />
            <Button label="Close" size="sm" variant="outline" onPress={close} disabled={!isOpen()} />
          </View>
        </View>
      </View>
    </Panel>
  );
}

const TYPE_LINES = [
  "> status --watch  [OK]",
  "renderer: BRAILLE / LED",
  "12 frames per second",
  "> run motion --check_",
];

function PrintTerminal() {
  const phrase = signal(0);
  const text = signal(reduceMotion() ? TYPE_LINES[0] : "");
  const printing = signal(!reduceMotion());
  const cursorOn = signal(true);
  const receiptId = signal(0);
  const receiptChars = signal(0);
  let receiptSeq = 0;
  let receiptTimer: ReturnType<typeof setInterval> | null = null;
  let hideTimer: ReturnType<typeof setInterval> | null = null;

  const receiptText = () => `[OK] RECEIPT #${String(receiptId()).padStart(4, "0")} PRINTED`;

  const typeTimer = reduceMotion()
    ? null
    : setInterval(() => {
        if (!printing()) return;
        const target = TYPE_LINES[phrase()];
        if (text().length < target.length) {
          text.set(target.slice(0, text().length + 1));
        } else {
          printing.set(false);
        }
      }, FRAME_MS);

  const cycleTimer = reduceMotion()
    ? null
    : setInterval(() => {
        if (printing()) return;
        phrase.update((value) => (value + 1) % TYPE_LINES.length);
        text.set("");
        printing.set(true);
      }, 1700);

  const cursorTimer = reduceMotion()
    ? null
    : setInterval(() => cursorOn.update((value) => !value), BLINK_MS);

  const printReceipt = () => {
    receiptSeq += 1;
    receiptId.set(receiptSeq);
    if (receiptTimer) clearInterval(receiptTimer);
    receiptTimer = null;
    if (hideTimer) clearInterval(hideTimer);
    hideTimer = null;
    if (reduceMotion()) {
      receiptChars.set(receiptText().length);
      return;
    }
    receiptChars.set(0);
    receiptTimer = setInterval(() => {
      receiptChars.update((value) => value + 1);
      if (receiptChars() >= receiptText().length) {
        if (receiptTimer) clearInterval(receiptTimer);
        receiptTimer = null;
        hideTimer = setInterval(() => {
          receiptId.set(0);
          receiptChars.set(0);
          if (hideTimer) clearInterval(hideTimer);
          hideTimer = null;
        }, 1600);
      }
    }, FRAME_MS);
  };

  cleanup(() => {
    if (typeTimer) clearInterval(typeTimer);
    if (cycleTimer) clearInterval(cycleTimer);
    if (cursorTimer) clearInterval(cursorTimer);
    if (receiptTimer) clearInterval(receiptTimer);
    if (hideTimer) clearInterval(hideTimer);
  });

  return (
    <Panel title="Print head">
      <View class="gap-4">
        <View class="border border-border bg-foreground px-4 py-5 gap-2">
          <View class="flex-row items-center gap-2">
            <Text class="font-mono text-sm text-background">{text()}</Text>
            <View class={`h-4 w-2 ${cursorOn() ? "bg-primary" : "bg-background"}`} />
          </View>
          <Text class="font-mono text-[11px] text-background">
            {`LINE ${String(phrase() + 1).padStart(2, "0")} / 04`}
          </Text>
        </View>
        <View class="flex-row flex-wrap items-center justify-between gap-3">
          <Text class="font-mono text-[11px] text-muted-foreground">
            {`Type-on ${FRAME_MS} ms / cursor ${BLINK_MS} ms`}
          </Text>
          <Button label="Print receipt" size="sm" variant="outline" onPress={printReceipt} />
        </View>
        {receiptId() > 0 ? (
          <View class="flex-row items-center justify-between border border-primary bg-card px-3 py-2">
            <Text class="font-mono text-xs text-foreground">
              {receiptText().slice(0, receiptChars())}
            </Text>
            {receiptChars() >= receiptText().length ? <Badge label="Printed" variant="accent" /> : null}
          </View>
        ) : null}
      </View>
    </Panel>
  );
}

const SCOPE_COLS = 96;
const SCOPE_ROWS = 7;

function PhosphorScope() {
  const samples = signal<number[]>(
    Array.from({ length: SCOPE_COLS }, (_, index) =>
      Math.max(1, Math.round((Math.sin(index / 9) * 0.3 + 0.5) * SCOPE_ROWS)),
    ),
  );
  const running = signal(true);
  let phase = 0;

  const timer = reduceMotion()
    ? null
    : setInterval(() => {
        if (!running()) return;
        phase += 0.34;
        const level =
          Math.sin(phase * 1.7) * 0.28 + Math.sin(phase * 0.6) * 0.18 + 0.5;
        const next = Math.max(1, Math.min(SCOPE_ROWS, Math.round(level * SCOPE_ROWS)));
        samples.update((rows) => [...rows.slice(1), next]);
      }, WAVE_MS);

  cleanup(() => {
    if (timer) clearInterval(timer);
  });

  const cellClass = (x: number, y: number) => {
    const rows = samples();
    const height = rows[x];
    if (SCOPE_ROWS - 1 - y >= height) return "bg-secondary";
    const age = SCOPE_COLS - 1 - x;
    if (age === 0) return "bg-primary";
    if (age <= 2) return "bg-foreground";
    return "bg-muted-foreground";
  };

  return (
    <Panel title="Phosphor scope">
      <View class="gap-4">
        <View class="items-center justify-center border border-border bg-secondary p-4">
          <View class="flex-row gap-[2px]">
            {Array.from({ length: SCOPE_COLS }, (_, x) => (
              <View class="flex-col gap-[1px]">
                {Array.from({ length: SCOPE_ROWS }, (_, y) => (
                  <View class={`h-[5px] w-[5px] ${cellClass(x, y)}`} />
                ))}
              </View>
            ))}
          </View>
        </View>
        <View class="flex-row flex-wrap items-center justify-between gap-3">
          <View class="flex-row items-center gap-3">
            <View class="flex-row items-center gap-1.5">
              <View class="h-2 w-2 bg-primary" />
              <Text class="font-mono text-[11px] text-muted-foreground">Now</Text>
            </View>
            <View class="flex-row items-center gap-1.5">
              <View class="h-2 w-2 bg-foreground" />
              <Text class="font-mono text-[11px] text-muted-foreground">Trail</Text>
            </View>
            <View class="flex-row items-center gap-1.5">
              <View class="h-2 w-2 bg-muted-foreground" />
              <Text class="font-mono text-[11px] text-muted-foreground">Decay</Text>
            </View>
          </View>
          <Button
            label={running() ? "Hold" : "Resume"}
            size="sm"
            variant="outline"
            onPress={() => running.update((value) => !value)}
          />
        </View>
      </View>
    </Panel>
  );
}

function Standby() {
  const beat = signal(0);
  const timer = reduceMotion()
    ? null
    : setInterval(() => beat.update((value) => (value + 1) % 5), STANDBY_TICK_MS);
  cleanup(() => {
    if (timer) clearInterval(timer);
  });
  const lit = () => reduceMotion() || beat() < 2;

  return (
    <Panel title="Standby">
      <View class="flex-row flex-wrap items-center justify-between gap-4">
        <View class="flex-row items-center gap-3">
          <View class={`h-3 w-3 ${lit() ? "bg-primary" : "bg-muted"}`} />
          <View class="gap-1">
            <Text class="font-mono text-[11px] font-bold text-foreground">
              Awaiting input
            </Text>
            <Text class="font-mono text-[11px] text-muted-foreground">Standby clock / 1.4 s on</Text>
          </View>
        </View>
        <View class="flex-row items-center gap-2">
          <Badge label="1.4s on" variant="outline" />
          <Badge label="2.1s off" variant="outline" />
        </View>
      </View>
    </Panel>
  );
}

const DETENT_TABS = ["Signal", "Matrix", "Output"];
const DETENT_DOTS = 8;
const DETENT_STEPS = 4;

function Detent() {
  const prev = signal(0);
  const active = signal(0);
  const phase = signal(DETENT_STEPS);
  const checked = signal(false);
  const mid = signal(false);
  const presses = signal(0);
  let tabTimer: ReturnType<typeof setInterval> | null = null;
  let checkTimer: ReturnType<typeof setInterval> | null = null;

  const selectTab = (index: number) => {
    if (index === active()) return;
    if (tabTimer) clearInterval(tabTimer);
    tabTimer = null;
    prev.set(active());
    active.set(index);
    if (reduceMotion()) {
      prev.set(index);
      phase.set(DETENT_STEPS);
      return;
    }
    phase.set(0);
    tabTimer = setInterval(() => {
      phase.update((value) => value + 1);
      if (phase() >= DETENT_STEPS) {
        if (tabTimer) clearInterval(tabTimer);
        tabTimer = null;
        prev.set(active());
        phase.set(DETENT_STEPS);
      }
    }, FRAME_MS);
  };

  const toggleCheck = () => {
    if (checkTimer) clearInterval(checkTimer);
    checkTimer = null;
    const next = !checked();
    if (reduceMotion()) {
      checked.set(next);
      mid.set(false);
      return;
    }
    mid.set(true);
    checkTimer = setInterval(() => {
      if (checkTimer) clearInterval(checkTimer);
      checkTimer = null;
      checked.set(next);
      mid.set(false);
    }, FRAME_MS);
  };

  cleanup(() => {
    if (tabTimer) clearInterval(tabTimer);
    if (checkTimer) clearInterval(checkTimer);
  });

  const dotClass = (tab: number, index: number) => {
    if (phase() >= DETENT_STEPS) return tab === active() ? "bg-primary" : "bg-muted";
    const lit = phase() * 2;
    if (tab === active()) {
      if (index < lit) return index === lit - 1 ? "bg-primary" : "bg-foreground";
      return "bg-muted";
    }
    if (tab === prev()) return index >= lit ? "bg-foreground" : "bg-muted";
    return "bg-muted";
  };

  return (
    <Panel title="Mechanical detent">
      <View class="gap-5">
        <View class="flex-row flex-wrap gap-3">
          {DETENT_TABS.map((name, index) => (
            <View
              class="min-w-[120px] flex-1 cursor-pointer gap-2 border border-border bg-card p-3 hover:border-foreground"
              role="button"
              accessibilityLabel={`Select ${name}`}
              accessibilityState={{ selected: index === active() }}
              onPress={() => selectTab(index)}
            >
              <Text
                class={`font-mono text-[11px] font-bold ${
                  index === active() ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {name}
              </Text>
              <View class="flex-row gap-[3px]">
                {Array.from({ length: DETENT_DOTS }, (_, dot) => (
                  <View class={`h-[6px] w-[6px] ${dotClass(index, dot)}`} />
                ))}
              </View>
            </View>
          ))}
        </View>
        <View class="flex-row flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <View class="flex-row flex-wrap items-center gap-3">
            <View
              class="cursor-pointer flex-row items-center gap-2 border border-border bg-card px-3 py-2 hover:border-foreground"
              role="button"
              accessibilityLabel="Toggle handshake"
              onPress={toggleCheck}
            >
              <Text class="font-mono text-sm text-foreground">
                {mid() ? "[■]" : checked() ? "[✓]" : "[ ]"}
              </Text>
              <Text class="font-mono text-xs text-foreground">Handshake</Text>
            </View>
            <Text class="font-mono text-[11px] text-muted-foreground">
              {mid() ? "Mid frame / 90 ms" : checked() ? "Settled / checked" : "Settled / open"}
            </Text>
          </View>
          <View class="flex-row items-center gap-3">
            <Button
              label="Execute"
              size="sm"
              variant="outline"
              onPress={() => presses.update((value) => value + 1)}
            />
            <Text class="font-mono text-[11px] text-muted-foreground">
              {`Pressed ${String(presses()).padStart(2, "0")}`}
            </Text>
          </View>
        </View>
      </View>
    </Panel>
  );
}

export function Motion() {
  return (
    <View class="gap-10">
      <Card class="gap-3">
        <CodeLabel>Instrument motion / four clocks</CodeLabel>
        <View class="flex-row flex-wrap items-center gap-2">
          <Badge label="0 ms / key" />
          <Badge label={`${FRAME_MS} ms / frame`} variant="accent" />
          <Badge label={`${BLINK_MS} ms / blink`} variant="outline" />
          <Badge label="1.4 s / standby" variant="outline" />
        </View>
        <Muted>
          Immediate keys, a stepped frame clock, a hard-cut blink and a slow standby heartbeat: hardware
          metaphors on fixed clocks instead of eased web transitions. Every lab below uses the same rhythm
          and freezes on its resting frame when reduced motion is on.
        </Muted>
      </Card>

      <Section
        index="01"
        title="Flip-dot board"
        description="State changes travel as a diagonal flip wave across a dot matrix, cell by cell."
      >
        <FlipBoard />
      </Section>

      <Section
        index="02"
        title="Split-flap telemetry"
        description="Digits cycle through intermediate glyphs in a staggered wave while the LED bar tracks the live edge."
      >
        <Telemetry />
      </Section>

      <Section
        index="03"
        title="Raster window"
        description="Surfaces do not fade in; they refresh row by row behind a scanline."
      >
        <RasterWindow />
      </Section>

      <Section
        index="04"
        title="Print head"
        description="Machine voice types on at frame pace with a hard-cut cursor and a printed receipt."
      >
        <PrintTerminal />
      </Section>

      <Section
        index="05"
        title="Phosphor scope"
        description="Live data leaves a short stepped afterglow: now, trail, decay."
      >
        <PhosphorScope />
      </Section>

      <Section
        index="06"
        title="Mechanical detent"
        description="Tabs swap their dot strip cell by cell, checkboxes answer with a two-frame handshake, and press feedback lands immediately."
      >
        <Detent />
      </Section>

      <Section
        index="07"
        title="Standby"
        description="A slow idle heartbeat that says the instrument is powered on without competing for attention."
      >
        <Standby />
      </Section>
    </View>
  );
}
