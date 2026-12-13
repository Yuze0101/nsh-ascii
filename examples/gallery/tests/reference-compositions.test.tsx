import { expect, open, test } from "nsh/test";

async function openComponent(
  app: Awaited<ReturnType<typeof open>>,
  query: string,
  title: string,
) {
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", query);
  await app.keyboard.press("enter");
  await app.waitFor(`:: ${title} / LIVE DEMO`);
}

test("chat, layout and overlay compositions expose their reference states", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);

  await openComponent(app, "bubble", "BUBBLE");
  expect(app.texts()).toContain("Default bubble");
  expect(app.texts()).toContain("Secondary bubble");
  expect(app.texts()).toContain("Tinted bubble");
  expect(app.texts()).toContain("Ghost bubble for assistant text without a frame.");

  await openComponent(app, "attachment", "ATTACHMENT");
  expect(app.texts()).toContain("MEDIA GROUP");
  expect(app.texts()).toContain("WORKSPACE.PNG");
  expect(app.texts()).toContain("DESK-REFERENCE.JPG");

  await openComponent(app, "message scroller", "MESSAGE SCROLLER");
  expect(app.texts()).toContain("NEW CHAT");
  expect(app.texts()).toContain("STREAM / ANCHOR / SCROLL");

  await app.press("Components >> nth=0");
  await app.press("Open Tabs");
  await app.waitFor(":: TABS / LIVE DEMO");
  expect(app.texts()).toContain("ACCOUNT");
  expect(app.texts()).toContain("PASSWORD");
  expect(app.texts()).toContain("OVERVIEW / SUMMARY PANEL");

  await openComponent(app, "carousel", "CAROUSEL");
  expect(app.texts()).toContain("VERTICAL");
  expect(app.texts()).toContain("ALPHA");

  await openComponent(app, "popover", "POPOVER");
  await app.press("Open popover");
  await app.waitFor("DIMENSIONS");
  expect(app.texts()).toContain("Max. width");

  await openComponent(app, "dialog", "DIALOG");
  await app.press("Open dialog");
  await app.waitFor("EDIT PROFILE");
  expect(app.texts()).toContain("SAVE CHANGES");
}, 60000);
