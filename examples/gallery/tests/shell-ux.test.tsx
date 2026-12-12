import { expect, open, test } from "nsh/test";

test("the component detail header stays compact and touchable", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "button");
  await app.keyboard.press("enter");
  await app.waitFor(":: BUTTON / LIVE DEMO");

  const breadcrumb = app.layout("id:component-breadcrumb");
  const link = app.layout("id:component-breadcrumb-link");
  const preview = app.layout("id:component-preview");
  expect(breadcrumb).not.toBeNull();
  expect(link).not.toBeNull();
  expect(preview).not.toBeNull();
  if (breadcrumb && link && preview) {
    expect(link.height).toBeGreaterThanOrEqual(16);
    expect(breadcrumb.height).toBeGreaterThanOrEqual(32);
    expect(preview.width).toBeGreaterThan(900);
    expect(preview.height).toBeGreaterThanOrEqual(280);
  }
  expect(app.texts()).toContain("PLAYGROUND / CONTROLS");
  expect(app.texts()).not.toContain("FAMILY");
});

test("a dense component page does not overflow a phone", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(390, 844);
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "data table");
  await app.keyboard.press("enter");
  await app.waitFor(":: DATA TABLE / LIVE DEMO");

  const preview = app.layout("id:component-preview");
  expect(preview).not.toBeNull();
  if (preview) {
    expect(preview.x).toBeGreaterThanOrEqual(0);
    expect(preview.x + preview.width).toBeLessThanOrEqual(390);
  }
  expect(app.texts()).toContain("PLAYGROUND / DATA");
});
