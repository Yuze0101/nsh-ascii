import { expect, open, test } from "nsh/test";

async function openComboboxPage(app: Awaited<ReturnType<typeof open>>) {
  await app.setViewport(1440, 900);
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "combobox");
  await app.keyboard.press("enter");
  await app.waitFor(":: COMBOBOX / LIVE DEMO");
}

test("combobox selection is visible in the field, list and app state", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await openComboboxPage(app);

  await app.press("Families");
  await app.waitFor("OVERLAYS");
  await app.press("FORMS");
  await app.waitFor("1 SELECTED");

  await app.press("FORMS");
  await app.waitFor("0 SELECTED");

  await app.keyboard.press("escape");
  await app.press("Theme tone");
  await app.waitFor("PAPER");
  await app.press("PAPER");
  await app.waitFor("PAPER", { state: "gone" });
  expect(app.accessibility("role:combobox[Theme tone]")?.value).toContain("Paper");
}, 30000);
