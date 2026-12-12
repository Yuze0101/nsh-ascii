import { expect, open, test, type AccessibilityNode, type App } from "nsh/test";

async function openComponent(app: App, query: string, title: string) {
  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", query);
  await app.keyboard.press("enter");
  await app.waitFor(`:: ${title} / LIVE DEMO`);
}

function accessibleNames(node: AccessibilityNode | null): string[] {
  if (!node) return [];
  return [node.name, ...node.children.flatMap(accessibleNames)];
}

test("new component demos keep their documented interactions", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);

  await openComponent(app, "nav stack", "NAV STACK");
  expect(app.shows("Push")).toBe(true);
  await app.press("Push");
  await app.waitFor("SETTINGS");
  expect(app.texts()).toContain("3 PAGES");
  await app.press("< BACK");
  await app.waitFor("RELEASE NOTES");
  expect(app.texts()).toContain("2 PAGES");

  await openComponent(app, "nav page", "NAV PAGE");
  expect(app.texts()).toContain("DISMISSALS / 0");
  await app.press("Push child");
  await app.waitFor("Child 2");
  await app.back();
  await app.waitFor("Settings");
  expect(app.texts()).toContain("BACK EVENTS / 1");

  await openComponent(app, "submenu", "SUBMENU");
  await app.press("Export menu");
  await app.waitFor("QUICK EXPORT");
  await app.press("EXPORT AS");
  await app.waitFor("JSON");
  expect(app.texts()).toContain("CSV");

  await openComponent(app, "date picker", "DATE PICKER");
  const trigger = app.layout("text:RELEASE");
  const clear = app.layout("Clear date");
  expect(trigger).not.toBeNull();
  expect(clear).not.toBeNull();
  if (trigger && clear) {
    expect(clear.x).toBeGreaterThan(trigger.x);
    expect(Math.abs(clear.y - trigger.y)).toBeLessThan(20);
  }
  await app.press("text:RELEASE");
  await app.waitFor("DEC");
  const calendarTexts = app.texts();
  expect(calendarTexts).toContain("SU");
  expect(calendarTexts).toContain("[<]");
  expect(calendarTexts).not.toContain("‹");
  await app.keyboard.press("escape");

  await openComponent(app, "number input", "NUMBER INPUT");
  await app.clear("Build count");
  expect(app.value("Build count")).toBe("");
  expect(app.texts()).toContain("VALUE / empty");

  await openComponent(app, "link", "LINK");
  const currentLink = app.layout("role:link[Current component]");
  expect(currentLink).not.toBeNull();
  if (currentLink) expect(currentLink.width).toBeLessThan(300);

  await openComponent(app, "avatar group", "AVATAR GROUP");
  expect(app.shows("text:+5")).toBe(true);
  const avatarNames = accessibleNames(app.accessibility());
  expect(avatarNames).toContain("Clara Lee");
  expect(avatarNames).toContain("5 more project members");

  await openComponent(app, "color picker", "COLOR PICKER");
  expect(accessibleNames(app.accessibility())).toContain("ACCENT");
  const alpha = app.layout("text:ALPHA");
  expect(alpha).not.toBeNull();
  if (alpha) {
    expect(alpha.width).toBeGreaterThanOrEqual(44);
    expect(alpha.height).toBeLessThan(20);
  }

  await openComponent(app, "calendar", "CALENDAR");
  const selected = app.layout("role:button[12]");
  const sunday = app.layout("text:SU");
  const saturday = app.layout("text:SA");
  const previous = app.layout("role:button[Previous month]");
  const next = app.layout("role:button[Next month]");
  expect(selected).not.toBeNull();
  expect(sunday).not.toBeNull();
  expect(saturday).not.toBeNull();
  expect(previous).not.toBeNull();
  expect(next).not.toBeNull();
  if (selected && sunday && saturday && previous && next) {
    expect(selected.x).toBeGreaterThanOrEqual(previous.x);
    expect(selected.x + selected.width).toBeLessThanOrEqual(next.x + next.width);
    expect(sunday.x).toBeGreaterThanOrEqual(previous.x);
    expect(saturday.x + saturday.width).toBeLessThanOrEqual(next.x + next.width);
  }

  await openComponent(app, "menu button", "MENU BUTTON");
  const menuTrigger = app.layout("role:button[Document actions]");
  expect(menuTrigger).not.toBeNull();
  if (menuTrigger) expect(menuTrigger.width).toBeLessThan(300);
}, 60000);

test("compact SplitView and TitleBar remain usable", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(390, 844);

  await openComponent(app, "split view", "SPLIT VIEW");
  expect(app.shows("MAILBOXES")).toBe(true);
  await app.press("Open Inbox");
  await app.waitFor("MESSAGES / INBOX");
  await app.press("Open Release notes");
  await app.waitFor("MESSAGE / DETAIL");
  expect(app.texts()).toContain("RELEASE NOTES");
  await app.press("Back to messages");
  await app.waitFor("MESSAGES / INBOX");
  await app.press("Back to workspace");
  await app.waitFor("MAILBOXES");

  await openComponent(app, "title bar", "TITLE BAR");
  const names = accessibleNames(app.accessibility());
  expect(names).toContain("NSH / WORKSPACE");
  expect(names).toContain("READY");
  expect(names).toContain("local");
}, 60000);

test("completed partials expose their full interactive surfaces", async () => {
  const app = await open("../App.tsx", { platform: "macos" });
  await app.setViewport(1440, 900);

  await openComponent(app, "navigation menu", "NAVIGATION MENU");
  await app.waitFor("VIEWPORT / OPEN / SELECT / NONE");
  await app.press("Reference");
  await app.waitFor(":: REFERENCE");
  await app.press("Tokens");
  await app.waitFor("VIEWPORT / CLOSED / SELECT / tokens");

  await openComponent(app, "menubar", "MENUBAR");
  await app.press("text:FILE");
  await app.waitFor("DOCUMENT");
  await app.press("text:OPEN");
  await app.waitFor("MENU / CLOSED / ACTION / OPEN");

  await openComponent(app, "chart", "CHART");
  expect(app.texts()).toContain("BUILDS");
  expect(app.texts()).toContain("ERRORS");
  expect(app.texts()).toContain("NATIVE MINI CHART / PLOT");

  await app.keyboard.press("mod+k");
  await app.type("Search components, docs or playgrounds...", "terminal");
  await app.keyboard.press("down");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor(":: TERMINAL / LIVE DEMO");
  await app.press("Echo build");
  await app.waitFor("READY / WEB + NATIVE");
  expect(app.texts().some((text) => text.includes("TerminalApi.write"))).toBe(true);

  await openComponent(app, "toast", "TOAST");
  await app.press("Show success");
  await app.waitFor("BUILD COMPLETE");
  expect(app.texts()).toContain("The web bundle is ready.");
  await app.press("Dismiss all");

  await openComponent(app, "data table", "DATA TABLE");
  await app.press("Dump rows");
  await app.waitFor("DUMP / 4 COLS / 6 ROWS");
  await app.press("Clear selection");
  await app.press("Scroll row 6");
}, 60000);
