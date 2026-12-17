import { expect, open, test } from "nsh/test";

test("the motion lab runs its dot-field effects", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);
  await app.press("Motion");
  await app.waitFor(":: Pond");
  const texts = app.texts();
  for (const label of [
    ":: Pond",
    ":: Afterglow",
    ":: Bloom",
    ":: Ripple key",
    ":: Edge trace",
    ":: Scramble lock",
    ":: Print",
    ":: Print rows",
    ":: Plot",
    ":: Dissolve",
    ":: Scrim",
    ":: Detent",
    ":: Shake",
    ":: Sweep",
    ":: Receipt",
    ":: Stream",
    ":: Drag",
    ":: Patch",
    ":: Sort",
  ]) {
    expect(texts).toContain(label);
  }

  await app.press("Rain");
  await app.press("4 cell/tick");
  await app.press("Mutate");
  await app.press("Agent pass");
  await app.press("label:Verify build");
  await app.waitFor("label:Verify build");
  await app.press("label:Manual mode");
  await app.press("label:Live telemetry");
  await app.press("label:Matrix tab");
  await app.press("label:Run key: press to ripple from the press point");
  await app.press("label:Edge key: press to ink the border");
  await app.press("Pulse");
  await app.waitFor("head settled");
  await app.press("Open dialog");
  await app.waitFor("Build 0412 → production");
  await app.press("Close dialog");
  await app.waitFor("Open dialog");
  await app.press("label:Dot matrix section");
  await app.press("Resample");
  await app.press("Reload");
  await app.press("▓ 75%");
  await app.press("+");
  await app.waitFor("16 / 24");
  await app.press("label:Gain", { position: { x: 4, y: 8 } });
  await app.waitFor("00 / 24");
  await app.press("Submit empty");
  await app.waitFor("!! host is required");
  await app.press("Submit valid");
  await app.waitFor("✓ accepted");
  await app.press("label:Day 12");
  await app.press("label:Day 25");
  await app.waitFor("12 → 25");
  await app.press("Send toast");
  await app.waitFor("receipt #0002 · 3.6 s");
  await app.press("Stream again");
  await app.waitFor("edit · pending");
  await app.press("label:Move review down");
  await app.waitFor("dropped review → slot 03");
  await app.scroll("label:Row review", 5400);
  await app.wait(200);
  const source = app.layout("label:Row review");
  const target = app.layout("label:Row draft");
  expect(source).not.toBeNull();
  expect(target).not.toBeNull();
  if (source && target) {
    await app.drag("label:Row review", {
      x: 0,
      y: target.y + 4 - (source.y + source.height / 2),
    });
  }
  await app.waitFor("dropped review → slot 01");
  await app.press("label:Copy patch");
  await app.waitFor("✓ COPIED");
  await app.press("Apply patch");
  await app.waitFor("patched · 3 lines changed");
  await app.press("Sort by tokens");
  await app.waitFor("sorted by tokens asc · 5 rows");
  await app.press("Errors only");
  await app.waitFor("sorted by tokens asc · 1 row");
}, 60000);
