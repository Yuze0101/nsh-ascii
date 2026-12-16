import { expect, open, test } from "nsh/test";

async function openComponent(
  app: Awaited<ReturnType<typeof open>>,
  query: string,
  title: string,
) {
  await app.keyboard.press("mod+k");
  await app.type("Search components or docs...", query);
  await app.keyboard.press("enter");
  await app.waitFor("id:component-preview");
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
  expect(app.texts()).toContain("Media group");
  expect(app.texts()).toContain("workspace.png");

  await openComponent(app, "message scroller", "MESSAGE SCROLLER");
  expect(app.texts()).toContain("New chat");

  await app.press("Components >> nth=0");
  await app.press("Open Tabs");
  await app.waitFor("id:component-preview");
  expect(app.texts()).toContain("Account");
  expect(app.texts()).toContain("Password");
  expect(app.texts()).toContain("Overview / summary panel");

  await openComponent(app, "carousel", "CAROUSEL");
  expect(app.texts()).toContain("Vertical");
  expect(app.texts()).toContain("Alpha");

  await openComponent(app, "popover", "POPOVER");
  await app.press("Open popover");
  await app.waitFor("Dimensions");
  expect(app.texts()).toContain("Max. width");

  await openComponent(app, "dialog", "DIALOG");
  await app.press("Open dialog");
  await app.waitFor("Edit profile");
  expect(app.texts()).toContain("Save changes");
}, 60000);
