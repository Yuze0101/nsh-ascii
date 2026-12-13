import { expect, open, test } from "nsh/test";

async function openDropdownMenuPage(app: Awaited<ReturnType<typeof open>>) {
  await app.setViewport(1440, 900);
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "dropdown menu");
  await app.keyboard.press("enter");
  await app.waitFor(":: DROPDOWN MENU / LIVE DEMO");
}

test("the dropdown triggers open their menu", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await openDropdownMenuPage(app);

  await app.press("Open account menu");
  await app.waitFor("MY ACCOUNT");
  expect(app.texts()).toContain("PROFILE");
  expect(app.texts()).toContain("INVITE USERS");
  expect(app.texts()).toContain("MENU / OPEN");

  await app.press("PROFILE");
  await app.waitFor("SELECTED / PROFILE");

  await app.keyboard.press("escape");
  await app.waitFor("MY ACCOUNT", { state: "gone" });

  await app.press("More");
  await app.waitFor("SHOW GRID");
  expect(app.texts()).toContain("SNAP TO PIXELS");
  expect(app.texts()).toContain("DELETE");

  await app.press("SHOW GRID");
  await app.waitFor("GRID / OFF");
  await app.press("More");
  await app.waitFor("SHOW GRID");
  await app.press("COMPACT");
  await app.waitFor("DENSITY / COMPACT");
}, 30000);
