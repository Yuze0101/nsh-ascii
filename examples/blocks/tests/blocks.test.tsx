import { expect, open, test } from "nsh/test";

test("the blocks showcase renders every composition", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1280, 860);

  await app.waitFor("Workspace command center");
  expect(app.texts()).toContain("Projects and revenue");
  expect(app.texts()).toContain("Quarterly revenue pulse");
  expect(app.texts()).toContain("Finish workspace setup");

  await app.press("Projects");
  await app.waitFor("Project delivery");
  await app.press("New project");
  await app.waitFor("Draft project 05");
  expect(app.texts()).toContain("5 of 6 projects · synced 09:48");

  await app.press("AI agent");
  await app.waitFor("Checkout latency investigation");
  expect(app.texts()).toContain("Investigation transcript");
  expect(app.texts()).toContain("Root cause identified");
  expect(app.texts()).toContain("Approval required");
  await app.press("Attach");
  await app.waitFor("checkout-trace.json");
  await app.press("Approve fix");
  await app.waitFor("Fix approved");
  expect(app.texts()).toContain("Fix approved");

  await app.press("Login");
  await app.waitFor("Welcome back");
  expect(app.texts()).toContain("Service health");
  expect(app.texts()).toContain("Uptime");

  await app.press("Sign up");
  await app.waitFor("Create your workspace");
  expect(app.texts()).toContain("Launch sequence");
  expect(app.texts()).toContain("No credit card required");
});

test("the auth block validates and reports submission", async () => {
  const app = await open("../App.tsx");
  await app.setViewport(1280, 860);

  await app.press("Login");
  await app.waitFor("Welcome back");
  await app.press("Sign in");
  await app.waitFor("Enter a valid work email.");
  expect(app.texts()).toContain("Enter your password.");

  await app.type("you@company.com", "avery@northstar.dev");
  await app.type("••••••••", "correct-horse");
  await app.press("Sign in");
  await app.waitFor("Signed in");

  await app.press("Create an account");
  await app.waitFor("Create your workspace");
  await app.press("Create account");
  await app.waitFor("Enter your full name.");
  expect(app.texts()).toContain("Accept the Terms and Privacy Policy.");
});
