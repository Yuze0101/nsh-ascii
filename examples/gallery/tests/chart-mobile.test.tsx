import { expect, open, test, type App } from "nsh/test";

async function openPlot(app: App) {
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "plot");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor(":: PLOT / LIVE DEMO");
  await app.waitFor("NSH / PLOT / 21 SCENARIOS");
}

test("the selected Plot chart precedes the full scenario index", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 1000);
  await openPlot(app);

  const scenarioRail = app.layout("role:button[01 / Live price scenario]");
  const indexHeading = app.layout("text:SCENARIO INDEX / 21");
  expect(scenarioRail).not.toBeNull();
  expect(indexHeading).not.toBeNull();
  expect(scenarioRail!.y).toBeLessThan(indexHeading!.y);
  expect(app.layout("text:01 / LIVE PRICE")).not.toBeNull();
});

test("Plot scenario controls are touch-sized at compact width", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(390, 844);
  await openPlot(app);

  const live = app.layout("role:button[01 / Live price scenario]");
  expect(live).not.toBeNull();
  expect(live!.height).toBeGreaterThanOrEqual(32);
  expect(app.layout("text:NSH / PLOT / 21 SCENARIOS")).not.toBeNull();
});

test("the data table stays inside its own mobile viewport", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(390, 844);
  await app.press("MENU");
  await app.press("03 / Data");
  await app.waitFor("08 / DATA TABLE");

  const page = app.layout("role:grid[Component inventory]");
  expect(page).not.toBeNull();
  expect(page!.x).toBeGreaterThanOrEqual(0);
  expect(page!.x + page!.width).toBeLessThanOrEqual(390);
});
