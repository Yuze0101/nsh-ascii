import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  DiffView,
  DockArea,
  Editor,
  RichEditor,
  Terminal,
  TextView,
} from "nsh-ascii";
import type { DockPanel, DockTab } from "nsh-ascii";

const OLD_SOURCE = `fn build() {
    run(false);
}
`;

const NEW_SOURCE = `fn build() {
    run(true);
}
`;

const EDITOR_SOURCE = `fn main() {
    let status = build("release");
    println!("{status}");
}
`;

const RICH_CONTENT = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 1 },
      content: [{ type: "text", text: "Release 0.1" }],
    },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Native documents and workspace surfaces are " },
        { type: "text", marks: [{ type: "bold" }], text: "ready" },
        { type: "text", text: "." },
      ],
    },
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Rust remains the source of truth." }],
            },
          ],
        },
        {
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "TSX imports the registered wrappers." }],
            },
          ],
        },
      ],
    },
  ],
};

const MARKDOWN = `# Release notes

The terminal-paper document family is ready.

## Checks

- Rust tests pass
- TSX declarations emitted
- Web bundle ready
`;

function DemoFrame(props: { label: string; children: JSX.Element }) {
  return (
    <View class="w-full max-w-[760px] flex-col gap-2">
      <Text class="font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
        {props.label}
      </Text>
      {props.children}
    </View>
  );
}

function DiffDemo() {
  return (
    <DemoFrame label="DOCUMENT / DIFF">
      <DiffView
        oldValue={OLD_SOURCE}
        newValue={NEW_SOURCE}
        language="rust"
        layout="split"
        class="h-[300px]"
      />
    </DemoFrame>
  );
}

function EditorDemo() {
  return (
    <DemoFrame label="DOCUMENT / EDITOR">
      <Editor
        defaultValue={EDITOR_SOURCE}
        language="rust"
        lineNumbers
        maxRows={12}
        softWrap
        accessibilityLabel="Rust code editor"
        class="max-h-[320px]"
      />
    </DemoFrame>
  );
}

function RichEditorDemo() {
  return (
    <DemoFrame label="DOCUMENT / RICH EDITOR">
      <RichEditor
        content={RICH_CONTENT}
        placeholder="Write a release note..."
        accessibilityLabel="Release notes editor"
        class="max-h-[320px]"
      />
    </DemoFrame>
  );
}

function TextDemo() {
  return (
    <DemoFrame label="DOCUMENT / TEXT VIEW">
      <TextView markdown={MARKDOWN} selectable />
    </DemoFrame>
  );
}

function DockDemo() {
  return (
    <DemoFrame label="WORKSPACE / DOCK AREA">
      <DockArea
        class="h-[320px]"
        defaultLayout={{
          center: {
            type: "tabs",
            panels: ["notes", "preview"],
            activeIndex: 0,
          },
          left: {
            layout: { type: "tabs", panels: ["files"] },
            size: 180,
          },
        }}
        renderTab={(tab: DockTab) => (
          <Text class="font-mono text-[11px] font-bold uppercase tracking-wider">
            {tab.panel}
          </Text>
        )}
        renderPanel={(panel: DockPanel) => (
          <View class="h-full w-full flex-col gap-2 p-3">
            <Text class="font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              {`PANEL / ${panel.id}`}
            </Text>
            <Text class="font-mono text-xs text-foreground">
              Drag the tab, resize the split, or use a narrow window for compact mode.
            </Text>
          </View>
        )}
      />
    </DemoFrame>
  );
}

function TerminalDemo() {
  const writes = signal(0);
  let terminal:
    | {
        write(data: string): void;
        reset(): void;
        text(): string;
        focus(): void;
        clearInput(): void;
      }
    | undefined;

  const echo = () => {
    writes.update((value) => value + 1);
    terminal?.write(
      `\u001b[32m$ nsh check --run ${writes()}\u001b[0m\r\n` +
        "\u001b[90m12:04:03\u001b[0m  cargo check\r\n" +
        "\u001b[90m12:04:04\u001b[0m  nsh test / 6 passed\r\n" +
        "\u001b[1mREADY / WEB + NATIVE\u001b[0m\r\n",
    );
    terminal?.focus();
  };

  return (
    <DemoFrame label="WORKSPACE / TERMINAL">
      <View class="w-full flex-col gap-2">
        <View class="border-2 border-foreground bg-background p-3">
          <Text class="font-mono text-xs leading-5 text-muted-foreground">
            {"> nsh build --release"}
          </Text>
          <Text class="font-mono text-xs leading-5 text-foreground">
            {"12:04:03 emit    tsx declarations generated"}
          </Text>
          <Text class="font-mono text-xs leading-5 text-accent-foreground">
            {"READY / 3 MODULES / 0 ERRORS"}
          </Text>
        </View>
        <Terminal
          ref={(node) => {
            terminal = node as unknown as typeof terminal;
          }}
          scrollback={1000}
          accessibilityLabel="Interactive terminal surface"
          class="h-[180px]"
        />
        <View class="flex-row flex-wrap items-center gap-2">
          <Button label="Echo build" size="sm" variant="ascii" onPress={echo} />
          <Button
            label="Read text"
            size="sm"
            variant="outline"
            onPress={() => {
              const text = terminal?.text() ?? "";
              console.log(text);
            }}
          />
          <Button
            label="Reset"
            size="sm"
            variant="outline"
            onPress={() => {
              terminal?.reset();
              writes.set(0);
            }}
          />
          <Badge label={`${writes()} writes`} variant="outline" />
        </View>
        <Text class="font-mono text-[11px] leading-4 text-muted-foreground">
          {"[ REF ] TerminalApi.write, reset, text, focus and clearInput are forwarded through the TSX ref."}
        </Text>
      </View>
    </DemoFrame>
  );
}

export function DocumentDemo(props: { kind: string }) {
  switch (props.kind) {
    case "DiffView":
      return <DiffDemo />;
    case "Editor":
      return <EditorDemo />;
    case "RichEditor":
      return <RichEditorDemo />;
    case "TextView":
      return <TextDemo />;
    case "DockArea":
      return <DockDemo />;
    case "Terminal":
      return <TerminalDemo />;
    default:
      return (
        <Text class="font-mono text-xs text-muted-foreground">
          {`No document demo registered for ${props.kind}.`}
        </Text>
      );
  }
}
