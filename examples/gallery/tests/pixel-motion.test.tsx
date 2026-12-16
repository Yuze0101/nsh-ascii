import { expect, open, test } from "nsh/test";

test("the Pixel Motion page exposes all six LED frame patterns", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);
  await app.keyboard.press("mod+k");
  await app.type("Search components or docs...", "pixel motion");
  await app.keyboard.press("enter");
  await app.waitFor("LED frame library / 5x5");

  const texts = app.texts();
  expect(texts).toContain("Orbit / scan / wave / flip / dither / blink");
  expect(texts).toContain("Fixed cell footprint / rest frame under reduced motion");
  for (const label of ["Orbit", "Scan", "Wave", "Flip", "Dither", "Blink"]) {
    expect(texts).toContain(label);
  }
}, 30000);
