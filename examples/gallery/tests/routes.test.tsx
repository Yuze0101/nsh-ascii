import { expect, open, test } from "nsh/test";
import { catalogPages, resolveComponent } from "../src/catalog";

test("component routes open with their own content", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  for (const title of ["Button", "Plot", "Drag Drop"]) {
    await app.press("Components >> nth=0");
    await app.press(`Open ${title}`);
    const item = catalogPages.find((page) => page.title === title)!;
    await app.waitFor(item.description);
    expect(app.texts()).toContain(item.description);
    expect(app.texts()).toContain(item.title);
  }
}, 60000);

test("each overlay surface resolves to its own page", () => {
  for (const [id, name] of [
    ["dialog", "Dialog"],
    ["alert-dialog", "AlertDialog"],
    ["sheet", "Sheet"],
    ["drawer", "Drawer"],
  ]) {
    const page = resolveComponent(id);
    expect(page?.parent).toBe(id);
    expect(page?.name).toBe(name);
  }
});

test("dialog, alert dialog, sheet and drawer open as separate pages", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  for (const [id, title] of [
    ["dialog", "Dialog"],
    ["alert-dialog", "Alert Dialog"],
    ["sheet", "Sheet"],
    ["drawer", "Drawer"],
  ]) {
    const page = resolveComponent(id)!;
    await app.press("Components >> nth=0");
    await app.press(`Open ${title}`);
    await app.waitFor(page.description);
    expect(app.texts()).toContain(title);
  }
});

test("switching between component pages keeps the commit small", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Popover");
  await app.waitFor("id:component-preview");
  const before = app.workCounts();
  await app.press("Dialog");
  await app.waitFor("id:component-preview");
  const after = app.workCounts();
  expect(after.commits - before.commits).toBeLessThanOrEqual(4);
  expect(after.mountItems - before.mountItems).toBeLessThanOrEqual(500);
});



test("the navigation host demos render their pages", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Nav Stack");
  await app.waitFor("id:component-preview");
  expect(app.texts()).toContain("Current route");
  expect(app.texts()).toContain("Release notes");
  await app.press("Components >> nth=0");
  await app.press("Open Nav Page");
  await app.waitFor("id:component-preview");
  expect(app.texts()).toContain("Nav page / dismissal");
  expect(app.texts()).toContain("Settings");
  await app.press("Push child");
  await app.waitFor("Child 2");
});

test("the dot matrix page renders both dither passes", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Dot Matrix");
  await app.waitFor("id:component-preview");
  expect(app.texts()).toContain("Unicode shade / 4x4 bayer");
  expect(app.texts()).toContain("Ascii ramp / no dither");
  expect(app.texts()).toContain("Rest / single frame");
  expect(app.texts()).toContain("Raised / double frame");
});
