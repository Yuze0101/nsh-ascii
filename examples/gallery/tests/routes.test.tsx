import { expect, open, test } from "nsh/test";
import { catalog } from "../src/catalog";

test("every component and playground route opens with its own content", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("All components");
  await app.press("Open Ascii Rule");

  for (let index = 0; index < catalog.length; index += 1) {
    const item = catalog[index];
    await app.waitFor(item.description);
    expect(app.texts()).toContain(item.description);
    expect(app.texts()).toContain(`:: ${item.title.toUpperCase()} / LIVE DEMO`);
    const next = catalog[index + 1];
    if (next) await app.press(`Next ${next.title}`);
  }

  const playgrounds = [
    ["overview", "Overview", "The system at a glance: language, status and sample surfaces."],
    ["controls", "Controls", "Actions, labels, keys, progress and feedback states."],
    ["forms", "Forms", "Native fields and controlled values with a terminal finish."],
    ["data", "Data", "Dense tabular layouts, meters and machine-readable status."],
    ["navigation", "Navigation", "Tabs, disclosure, paths, steps and dense action groups."],
    ["terminal", "Terminal", "A composed workspace built from the library's primitives."],
  ];
  await app.press("Open in playground");
  for (const [, title, description] of playgrounds) {
    await app.press(`Playground ${title}`);
    await app.waitFor(title);
    expect(app.texts()).toContain(title);
    expect(app.texts()).toContain(description);
  }
}, 60000);
