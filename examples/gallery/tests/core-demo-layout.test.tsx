import { expect, open, test, type App } from "nsh/test";

async function openComponent(app: App, query: string, title: string) {
  if (query === "Progress") {
    await app.press("Components >> nth=0");
    await app.press("Open Progress");
    await app.waitFor(`:: ${title} / LIVE DEMO`);
    return;
  }
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", query);
  await app.keyboard.press("enter");
  await app.waitFor(`:: ${title} / LIVE DEMO`);
}

function expectInsideViewport(app: App, testID: string) {
  const layout = app.layout(`id:${testID}`);
  expect(layout).not.toBeNull();
  if (layout) {
    expect(layout.x).toBeGreaterThanOrEqual(0);
    expect(layout.x + layout.width).toBeLessThanOrEqual(390.5);
    expect(layout.width).toBeGreaterThan(0);
  }
}

test("fixed-glyph demos stay inside the compact viewport", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(390, 844);

  await openComponent(app, "ascii rule", "ASCII RULE");
  expectInsideViewport(app, "core-ascii-rule");
  expect(app.texts()).toContain("LABELED / UNLABELED");

  await openComponent(app, "pixel grid", "PIXEL GRID");
  expectInsideViewport(app, "core-pixel-grid");
  expect(app.texts()).toContain("SPARSE");

  await openComponent(app, "input otp", "INPUT OTP");
  expect(app.texts()).toContain("EIGHT DIGITS");
  expect(app.count("label:Backup code")).toBe(1);

  await openComponent(app, "carousel", "CAROUSEL");
  expectInsideViewport(app, "core-carousel");

  await openComponent(app, "toolbar", "TOOLBAR");
  expectInsideViewport(app, "core-toolbar");
  expect(app.texts()).toContain("VERTICAL");

  await openComponent(app, "boot sequence", "BOOT SEQUENCE");
  expectInsideViewport(app, "core-boot-sequence");
  expect(app.texts()).toContain("BOOT / FAILURE");
}, 60000);

test("core demos expose state matrices instead of single rows", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 1200);

  await openComponent(app, "button", "BUTTON");
  expect(app.texts()).toContain("VARIANTS");
  expect(app.texts()).toContain("SIZES");
  expect(app.texts()).toContain("STATES");
  expect(app.texts()).toContain("[....] LOADING");

  await openComponent(app, "badge", "BADGE");
  expect(app.texts()).toContain("VARIANTS");
  expect(app.texts()).toContain("IN CONTEXT");

  await openComponent(app, "Progress", "PROGRESS");
  expect(app.texts()).toContain("INDETERMINATE");

  await openComponent(app, "input", "INPUT");
  expect(app.texts()).toContain("TEXT INPUT");
  expect(app.texts()).toContain("STATES");
  expect(app.texts()).toContain("TEXT TYPES");

  await openComponent(app, "checkbox", "CHECKBOX");
  expect(app.texts()).toContain("CONTROLLED SETTINGS");
  expect(app.texts()).toContain("INVALID + DISABLED");

  await openComponent(app, "dialog", "DIALOG");
  expect(app.texts()).toContain("STANDARD MODAL");
  expect(app.texts()).toContain("CONFIRMATION");

  await openComponent(app, "attachment", "ATTACHMENT");
  expect(app.texts()).toContain("FILE STATES");
  expect(app.texts()).toContain("ERROR + ACTION");
}, 60000);
