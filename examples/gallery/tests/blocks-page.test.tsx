import { expect, open, test } from "nsh/test";

test("the blocks section renders every composition", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1440, 900);
  await app.press("Blocks");
  await app.waitFor("Workspace command center");
  expect(app.texts()).toContain("Projects and revenue");
  expect(app.texts()).toContain("Quarterly revenue pulse");
  expect(app.texts()).toContain("Finish workspace setup");

  await app.press("Block AI agent");
  await app.waitFor("Checkout latency investigation");
  expect(app.texts()).toContain("Investigation transcript");
  expect(app.texts()).toContain("Root cause identified");
  expect(app.texts()).toContain("Approval required");

  await app.press("Block Login");
  await app.waitFor("Welcome back");
  expect(app.texts()).toContain("Service health");
  expect(app.texts()).toContain("Uptime");

  await app.press("Block Sign up");
  await app.waitFor("Create your workspace");
  expect(app.texts()).toContain("Launch sequence");
  expect(app.texts()).toContain("No credit card required");
});
