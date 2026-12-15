import { expect, open, test } from "nsh/test";

test("the Pixel Motion page exposes all six LED frame patterns", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "pixel motion");
  await app.keyboard.press("enter");
  await app.waitFor("LED frame library / 5x5");

  const texts = app.texts();
  expect(texts).toContain("ORBIT / SCAN / WAVE / FLIP / DITHER / BLINK");
  expect(texts).toContain("FIXED CELL FOOTPRINT / REST FRAME UNDER REDUCED MOTION");
  for (const label of ["ORBIT", "SCAN", "WAVE", "FLIP", "DITHER", "BLINK"]) {
    expect(texts).toContain(label);
  }
}, 30000);
