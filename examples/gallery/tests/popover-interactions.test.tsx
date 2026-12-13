import { expect, open, test } from "nsh/test";

async function openPopoverPage(app: Awaited<ReturnType<typeof open>>) {
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Popover");
  await app.waitFor(":: POPOVER / LIVE DEMO");
}

test("both popover triggers open and close their content", async () => {
  const app = await open("../App.tsx");
  await openPopoverPage(app);

  await app.press("Open popover");
  await app.waitFor("POPOVER / ANCHORED");
  expect(app.texts()).toContain("A small floating surface without modal blocking.");
  await app.keyboard.press("escape");
  await app.waitFor("POPOVER / ANCHORED", { state: "gone" });

  await app.press("Build options");
  await app.waitFor("QUICK ACTIONS");
  expect(app.texts()).toContain("REBUILD");
}, 30000);

test("the popover trigger exposes its expanded state", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await openPopoverPage(app);
  const trigger = app.accessibility("role:button[Open popover]");
  expect(trigger?.expanded).toBe(false);
  await app.press("Open popover");
  await app.waitFor("POPOVER / ANCHORED");
  expect(app.accessibility("role:button[Open popover]")?.expanded).toBe(true);
}, 30000);

test("the tooltip and hover card still open from their triggers", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);

  await app.press("Components >> nth=0");
  await app.press("Open Popover");
  await app.press("Variant Tooltip");
  await app.waitFor(":: TOOLTIP / LIVE DEMO");
  await app.hover("Hover tooltip");
  await app.waitFor("SHORT NATIVE HINT");

  await app.press("Variant Hover Card");
  await app.waitFor(":: HOVER CARD / LIVE DEMO");
  await app.hover("Hover card");
  await app.waitFor("RICH PREVIEW");
}, 30000);
