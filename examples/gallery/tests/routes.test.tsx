import { expect, open, test } from "nsh/test";
import { catalogPages, resolveComponent } from "../src/catalog";

test("every component and playground route opens with its own content", async () => {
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

  const playgrounds = [
    ["overview", "Overview", "The system at a glance: language, status and sample surfaces."],
    ["controls", "Controls", "Actions, labels, keys, progress and feedback states."],
    ["forms", "Forms", "Native fields and controlled values with a terminal finish."],
    ["data", "Data", "Dense tabular layouts, meters and machine-readable status."],
    ["navigation", "Navigation", "Tabs, disclosure, paths, steps and dense action groups."],
    ["terminal", "Terminal", "A composed workspace built from the library's primitives."],
  ];
  await app.press("Open in playground");
  for (const [, title, description] of playgrounds) {
    await app.press(`Playground ${title}`);
    await app.waitFor(title);
    expect(app.texts()).toContain(title);
    expect(app.texts()).toContain(description);
  }
}, 60000);

test("a merged variant ID resolves to its parent group", () => {
  const variant = resolveComponent("alert-dialog");
  expect(variant?.parent).toBe("dialog");
  expect(variant?.name).toBe("AlertDialog");
  expect(resolveComponent("dialog")?.name).toBe("Dialog");
});

test("a component page switches between its variants in place", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Dialog");
  await app.waitFor(":: DIALOG / LIVE DEMO");
  await app.press("Variant Alert Dialog");
  await app.waitFor(":: ALERT DIALOG / LIVE DEMO");
  expect(app.texts()).toContain("Dialog");
  expect(!app.texts().includes("A modal surface with focus containment and native dismissal.")).toBe(
    true,
  );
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

test("the forms and navigation playgrounds mount completely", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Playgrounds");
  await app.press("Playground Forms");
  await app.waitFor(":: COMMAND INPUT");
  expect(app.texts()).toContain(":: COMMAND INPUT");
  expect(app.texts()).toContain(":: PROJECT SETTINGS");
  expect(app.texts()).toContain("SEARCH MODULE");
  expect(app.texts()).toContain("CALENDAR");
  await app.press("Playground Navigation");
  await app.waitFor(":: PATH / CURRENT");
  expect(app.texts()).toContain(":: PATH / CURRENT");
  expect(app.texts()).toContain("TABS");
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
