import { expect, open, test, type App } from "nsh/test";

async function openPlot(app: App) {
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "plot");
  await app.keyboard.press("enter");
  await app.waitFor(":: PLOT / LIVE DEMO");
}

test("the Plot page mounts every official gallery chart scenario", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 1600);
  await openPlot(app);

  expect(app.texts()).toContain("NSH / PLOT / 21 SCENARIOS");
  expect(app.texts()).not.toContain("ASCII MIRROR");
  expect(app.count("role:image")).toBeGreaterThan(0);
  expect(app.texts()).toContain("SCENARIO INDEX / 21");

  for (const [index, title] of [
    "LIVE PRICE",
    "ORDER BOOK DEPTH",
    "DRAWDOWN",
    "DAILY CANDLES",
    "VOLUME AND PRICE",
    "REVENUE AND MARGIN",
    "CAPACITY",
    "REVENUE BY REGION",
    "SALES",
    "PROFIT BRIDGE",
    "CONVERSION FUNNEL",
    "INCOME FLOWS",
    "MARKET MAP",
    "ALLOCATION",
    "RISK VS RETURN",
    "PRICE TARGETS",
    "HOLDINGS CORRELATION",
    "MONTHLY RETURNS",
    "TRADING ACTIVITY",
    "FACTOR EXPOSURE",
    "WATCHLIST",
  ].entries()) {
    expect(app.texts().some((text) => text.includes(title))).toBe(true);
  }

  expect(app.layout("role:button[01 / Live price scenario]")).not.toBeNull();
  expect(app.layout("role:button[02 / Order book depth scenario]")).not.toBeNull();
  expect(app.layout("role:button[03 / Drawdown scenario]")).not.toBeNull();
  expect(app.layout("role:button[04 / Daily candles scenario]")).not.toBeNull();
}, 60000);

test("the live market scenario pauses and resumes", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 1200);
  await openPlot(app);

  await app.press("Pause");
  await app.waitFor("PAUSED");
  await app.press("Resume");
  await app.waitFor("LIVE");
}, 60000);

test("every Plot scenario opens on demand", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 1200);
  await openPlot(app);
  for (const [index, title] of [
    "Order Book Depth",
    "Drawdown",
    "Daily Candles",
    "Volume and Price",
    "Revenue and Margin",
    "Capacity",
    "Revenue by Region",
    "Sales",
    "Profit Bridge",
    "Conversion Funnel",
    "Income Flows",
    "Market Map",
    "Allocation",
    "Risk vs Return",
    "Price Targets",
    "Holdings Correlation",
    "Monthly Returns",
    "Trading Activity",
    "Factor Exposure",
    "Watchlist",
  ].entries()) {
    await app.press(`${String(index + 2).padStart(2, "0")} ${title.toUpperCase()}`);
    await app.waitFor(`VIEWING / ${String(index + 2).padStart(2, "0")} OF 21`);
  }
}, 60000);

test("the chart gallery stays mounted at compact width", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(390, 844);
  await openPlot(app);

  expect(app.texts()).toContain("NSH / PLOT / 21 SCENARIOS");
  expect(app.texts()).toContain("LIVE PRICE");
  expect(app.texts()).toContain("ORDER BOOK DEPTH");
  expect(app.count("role:image")).toBeGreaterThan(0);
}, 60000);
