import { expect, open, test } from "nsh/test";
import { catalog } from "./src/catalog";

test("navigates the component docs and runs live demos", async () => {
  const app = await open(".");
  await app.setViewport(1440, 900);
  expect(app.texts()).toContain("PIXELS WITH\nA NATIVE PULSE.");
  expect(app.texts()).toContain(`${catalog.length} COMPONENTS ON NSH 0.9`);

  await app.press("All components");
  expect(app.texts()).toContain(
    "Every planned family is implemented, registered and demonstrated. Filter by family, then open a live component page.",
  );
  await app.press("Filter Actions");
  await app.press("Open Button");
  expect(app.texts()).toContain(":: BUTTON / LIVE DEMO");
  await app.press("Execute");
  expect(app.texts()).toContain("EVENT COUNTER");

  await app.press("API tab");
  expect(app.texts()).toContain("PROPS");
  expect(app.texts()).toContain("EVENTS");
  await app.press("Usage tab");
  expect(app.texts()).toContain("BUTTON.TSX");
  await app.press("Open in playground");
  expect(app.texts()).toContain("Five visual treatments, three sizes and a visible press count.");
  expect(app.texts()).toContain("SECTION 01 / RELEVANT DEMO");
  await app.press("Show full playground");
  expect(app.texts()).toContain("OVERLAYS");
  await app.press("Open dialog");
  await app.waitFor("DIALOG / NATIVE MODAL");
  await app.keyboard.press("escape");
  await app.waitFor("DIALOG / NATIVE MODAL", { state: "gone" });

  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "calendar");
  await app.keyboard.press("enter");
  expect(app.texts()).toContain(":: CALENDAR / LIVE DEMO");
  expect(app.texts()).toContain("Month and date selection with dense day cells.");
});
