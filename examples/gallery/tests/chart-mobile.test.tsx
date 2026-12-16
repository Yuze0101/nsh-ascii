import { expect, open, test, type App } from "nsh/test";

async function openPlot(app: App) {
  await app.keyboard.press("mod+k");
  await app.type("Search components or docs...", "plot");
  await app.keyboard.press("enter");
  await app.waitFor("id:component-preview");
}

test("the Plot page groups its scenarios and keeps controls touch-sized", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 1000);
  await openPlot(app);

  expect(app.texts()).toContain("21 live plots");
  expect(app.texts()).toContain("01 / Market and time series");
  expect(app.texts()).toContain("Market and time series");
  await app.press("02 Part-to-whole and structure (8)");
  await app.waitFor("Part-to-whole and structure");
  expect(app.texts()).not.toContain("Live price");
  await app.press("All (21)");
  await app.waitFor("Live price");

  await app.setViewport(390, 844);
  const allButton = app.layout("role:button[All (21)]");
  expect(allButton).not.toBeNull();
  expect(allButton!.height).toBeGreaterThanOrEqual(32);
});

test("the data table stays inside its own mobile viewport", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(390, 844);
  await app.keyboard.press("mod+k");
  await app.type("Search components or docs...", "data table");
  await app.keyboard.press("enter");
  await app.waitFor("id:component-preview");

  const preview = app.layout("id:component-preview");
  expect(preview).not.toBeNull();
  if (preview) {
    expect(preview.x).toBeGreaterThanOrEqual(0);
    expect(preview.x + preview.width).toBeLessThanOrEqual(390);
  }
});
