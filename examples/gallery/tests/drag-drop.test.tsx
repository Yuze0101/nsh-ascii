import { expect, open, test, type App } from "nsh/test";

async function openComponent(app: App, title: string, marker: string) {
  await app.press("Components >> nth=0");
  await app.press(`Open ${title}`);
  await app.waitFor(marker);
}

test("SortableList reorders rows by buttons and by drag", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);
  await openComponent(app, "Sortable List", "Rack modules");
  expect(app.texts()).toContain("Power rail");
  expect(app.texts()).toContain("> Ready / 04 modules");

  await app.press("Move Power rail down");
  await app.waitFor("> Moved 01 -> 02 / clock power relay tone");

  const source = app.layout("text:Power rail >> nth=0");
  const target = app.layout("text:Clock divider >> nth=0");
  expect(source).not.toBeNull();
  expect(target).not.toBeNull();
  if (source && target) {
    await app.drag("text:Power rail >> nth=0", {
      x: 0,
      y: target.y + target.height / 2 - 6 - (source.y + source.height / 2),
    });
  }
  await app.waitFor("> Moved 02 -> 01 / power clock relay tone");
});

test("DragDrop sources and zones route signals between buses", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);
  await openComponent(app, "Drag Drop", "Routing buses");
  expect(app.texts()).toContain("[ Control only ]");

  await app.dragAndHold("text:SIG-B", "label:Route A drop zone");
  expect(app.texts()).toContain("▼ Release");
  await app.drop();
  await app.waitFor("[ Route B ]");
  expect(app.texts().join(" ")).toContain("sig-b -> a");

  const before = app.texts().join(" ");
  await app.drag("text:SIG-A", "text:[ Control only ]");
  await app.waitFor("Routing buses");
  expect(app.texts().join(" ")).not.toContain("SIG-A -> control");
  expect(app.texts().join(" ")).toBe(before);
});
