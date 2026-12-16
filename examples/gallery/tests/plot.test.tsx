import { expect, open, test, type App } from "nsh/test";

async function openPlot(app: App) {
  await app.keyboard.press("mod+k");
  await app.type("Search components or docs...", "plot");
  await app.keyboard.press("enter");
  await app.waitFor("id:component-preview");
}

test("the Plot page mounts every official gallery chart scenario", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 1600);
  await openPlot(app);

  expect(app.texts()).toContain("21 live plots");
  expect(app.texts()).toContain("01 / Market and time series");
  expect(app.texts()).toContain("02 / Part-to-whole and structure");
  expect(app.texts()).toContain("03 / Comparison and analysis");
  expect(app.count("role:image")).toBeGreaterThan(0);

  for (const title of [
    "Live price", "Order book depth", "Drawdown", "Daily candles", "Volume and price",
    "Revenue and margin", "Capacity", "Revenue by region", "Sales", "Profit bridge",
    "Conversion funnel", "Income flows", "Market map", "Allocation", "Risk vs return",
    "Price targets", "Holdings correlation", "Monthly returns", "Trading activity",
    "Factor exposure", "Watchlist",
  ]) {
    expect(app.texts().some((text) => text.includes(title))).toBe(true);
  }
}, 60000);

test("the live market scenario pauses and resumes", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 1200);
  await openPlot(app);

  await app.press("Pause");
  await app.waitFor("Paused");
  await app.press("Resume");
  await app.waitFor("Live");
}, 60000);

test("group filters narrow the scenario list", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 1200);
  await openPlot(app);

  await app.press("03 Comparison and analysis (7)");
  await app.waitFor("Comparison and analysis");
  expect(app.texts()).toContain("Risk vs return");
  expect(app.texts()).not.toContain("Order book depth");
  await app.press("All (21)");
  await app.waitFor("Order book depth");
}, 60000);

test("the chart gallery stays mounted at compact width", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(390, 844);
  await openPlot(app);

  expect(app.texts()).toContain("21 live plots");
  expect(app.texts()).toContain("Live price");
  await app.press("03 Comparison and analysis (7)");
  await app.waitFor("Watchlist");
  expect(app.count("role:image")).toBeGreaterThan(0);
}, 60000);
