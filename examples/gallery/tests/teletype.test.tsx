import { expect, open, test } from "nsh/test";

test("a dialog keeps its size while Teletype text prints", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Dialog");
  await app.waitFor("Edit profile");
  await app.press("Open dialog");
  await app.waitFor("Make changes to your profile here. Click save when you're done.");
  const first = app.layout("id:dialog-panel");
  expect(first).not.toBeNull();
  await app.wait(320);
  const settled = app.layout("id:dialog-panel");
  expect(settled).not.toBeNull();
  if (first && settled) {
    expect(settled.width).toBe(first.width);
    expect(settled.height).toBe(first.height);
  }
}, 30000);

test("closing a dialog mid-scan and reopening works", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Dialog");
  await app.waitFor("Edit profile");
  await app.press("Open dialog");
  await app.wait(90);
  await app.press("Cancel");
  await app.wait(200);
  await app.press("Open dialog");
  await app.waitFor("Make changes to your profile here. Click save when you're done.");
  expect(app.layout("id:dialog-panel")).not.toBeNull();
}, 30000);

test("reduced motion opens the dialog fully printed", async () => {
  const app = await open("../App.tsx", { platform: "macos", reducedMotion: true });
  await app.setViewport(1440, 900);
  await app.press("Components >> nth=0");
  await app.press("Open Dialog");
  await app.waitFor("Edit profile");
  await app.press("Open dialog");
  await app.waitFor("Make changes to your profile here. Click save when you're done.");
  expect(app.layout("id:dialog-panel")).not.toBeNull();
}, 30000);
