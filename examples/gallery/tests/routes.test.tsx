import { expect, open, test } from "nsh/test";
import { catalogPages, resolveComponent } from "../src/catalog";

test("every component route opens with its own content", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  for (let index = 0; index < catalogPages.length; index += 1) {
    const item = catalogPages[index];
    await app.press("Components >> nth=0");
    await app.press(`Open ${item.title}`);
    await app.waitFor(item.description);
    expect(app.texts()).toContain(item.description);
    expect(app.texts()).toContain(`:: ${item.title.toUpperCase()} / LIVE DEMO`);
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
  await app.waitFor(":: POPOVER / LIVE DEMO");
  const before = app.workCounts();
  await app.press("Dialog");
  await app.waitFor(":: DIALOG / LIVE DEMO");
  const after = app.workCounts();
  expect(after.commits - before.commits).toBeLessThanOrEqual(4);
  expect(after.mountItems - before.mountItems).toBeLessThanOrEqual(500);
});



test("the navigation host demos render their pages", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Nav Stack");
  await app.waitFor(":: NAV STACK / LIVE DEMO");
  expect(app.texts()).toContain("CURRENT ROUTE");
  expect(app.texts()).toContain("Release notes");
  await app.press("Push");
  expect(app.texts()).toContain("3 PAGES");
  expect(app.texts()).toContain("Settings");
  await app.press("Components >> nth=0");
  await app.press("Open Nav Page");
  await app.waitFor(":: NAV PAGE / LIVE DEMO");
  expect(app.texts()).toContain("NAV PAGE / DISMISSAL");
  expect(app.texts()).toContain("Settings");
});

test("the dot matrix page renders both dither passes", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Dot Matrix");
  await app.waitFor(":: DOT MATRIX / LIVE DEMO");
  expect(app.texts()).toContain("DITHERED / 4X4 BAYER");
  expect(app.texts()).toContain("QUANTIZED / NO DITHER");
  expect(app.texts()).toContain("REST / SINGLE FRAME");
  expect(app.texts()).toContain("RAISED / DOUBLE FRAME");
});
