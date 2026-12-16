import { expect, open, test } from "nsh/test";

test("the motion lab runs its instrument effects", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Motion");
  await app.waitFor(":: Flip-dot board");
  const texts = app.texts();
  for (const label of [
    ":: Flip-dot board",
    ":: Telemetry readout",
    ":: Raster window",
    ":: Print head",
    ":: Phosphor scope",
    ":: Mechanical detent",
    ":: Standby",
  ]) {
    expect(texts).toContain(label);
  }
  await app.press("Play");
  await app.press("Select Matrix");
  await app.press("Toggle handshake");
  await app.waitFor("Settled / checked");
  await app.press("Execute");
  await app.waitFor("Pressed 01");
  await app.press("Open");
  await app.waitFor(":: INCOMING TRANSMISSION");
  await app.press("Print receipt");
  await app.waitFor("Printed");
});
