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

  expect(app.texts()).toContain("21 chart scenarios.");
  expect(app.texts()).not.toContain("ASCII MIRROR");
  expect(app.count("role:image")).toBeGreaterThan(10);

  for (const title of [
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
  ]) {
    expect(app.texts()).toContain(title);
  }

  const live = app.layout("text:LIVE PRICE");
  const depth = app.layout("text:ORDER BOOK DEPTH");
  const drawdown = app.layout("text:DRAWDOWN");
  const candles = app.layout("text:DAILY CANDLES");
  expect(live).not.toBeNull();
  expect(depth).not.toBeNull();
  expect(drawdown).not.toBeNull();
  expect(candles).not.toBeNull();
  if (live && depth && drawdown && candles) {
    expect(depth.x).toBeGreaterThan(live.x);
    expect(Math.abs(depth.y - live.y)).toBeLessThan(4);
    expect(candles.x).toBeGreaterThan(drawdown.x);
    expect(Math.abs(candles.y - drawdown.y)).toBeLessThan(4);
  }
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

test("the chart gallery stays mounted at compact width", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(390, 844);
  await openPlot(app);

  expect(app.texts()).toContain("21 chart scenarios.");
  expect(app.texts()).toContain("LIVE PRICE");
  expect(app.texts()).toContain("ORDER BOOK DEPTH");
  expect(app.count("role:image")).toBeGreaterThan(2);
}, 60000);
