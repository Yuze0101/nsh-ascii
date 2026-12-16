import { expect, open, test } from "nsh/test";

test("mobile navigation opens and reaches the component index", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(390, 844);
  await app.press("Menu");
  expect(app.texts()).toContain("Getting started");
  await app.press("All components");
  expect(app.texts()).toContain(
    "Every planned family is implemented, registered and demonstrated. Filter by family, then open a live component page.",
  );
});
