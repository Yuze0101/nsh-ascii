import { expect, open, test } from "nsh/test";

async function openDropdownMenuPage(app: Awaited<ReturnType<typeof open>>) {
  await app.setViewport(1440, 900);
  await app.keyboard.press("mod+k");
  await app.type("Search components or docs...", "dropdown menu");
  await app.keyboard.press("enter");
  await app.waitFor("Account menu");
}

test("the dropdown triggers open their menu", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await openDropdownMenuPage(app);

  await app.press("Open account menu");
  await app.waitFor("My account");
  expect(app.texts()).toContain("Profile");
  expect(app.texts()).toContain("Invite users");
  expect(app.texts()).toContain("MENU / OPEN");

  await app.hover("Invite users");
  await app.waitFor("Email");
  expect(app.texts()).toContain("Message");
  await app.keyboard.press("escape");

  await app.press("Profile");
  await app.waitFor("Selected / profile");

  await app.keyboard.press("escape");
  await app.waitFor("My account", { state: "gone" });

  await app.press("More");
  await app.waitFor("Show grid");
  expect(app.texts()).toContain("Snap to pixels");
  expect(app.texts()).toContain("Delete");

  await app.press("Show grid");
  await app.waitFor("GRID / OFF");
  await app.press("More");
  await app.waitFor("Show grid");
  await app.press("Compact");
  await app.waitFor("DENSITY / COMPACT");
}, 30000);
