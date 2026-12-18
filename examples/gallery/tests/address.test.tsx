import { expect, test } from "nsh/test";
import { addressPath, componentPath, readAddress } from "../src/address";

test("addresses parse at the root and under a Pages base path", () => {
  expect(readAddress("http://127.0.0.1:4173/")).toEqual({ base: "", route: "intro" });
  expect(readAddress("http://127.0.0.1:4173/components/forms")).toEqual({
    base: "",
    route: "components",
    filter: "Forms",
  });
  expect(readAddress("http://127.0.0.1:4173/c/button/usage")).toEqual({
    base: "",
    route: "component",
    componentId: "button",
    tab: "usage",
  });

  expect(readAddress("https://yuze0101.github.io/nsh-glyph/")).toEqual({
    base: "/nsh-glyph",
    route: "intro",
  });
  expect(readAddress("https://yuze0101.github.io/nsh-glyph/components/forms")).toEqual({
    base: "/nsh-glyph",
    route: "components",
    filter: "Forms",
  });
  expect(readAddress("https://yuze0101.github.io/nsh-glyph/c/button/api")).toEqual({
    base: "/nsh-glyph",
    route: "component",
    componentId: "button",
    tab: "api",
  });
  expect(readAddress("https://yuze0101.github.io/nsh-glyph/blocks/login")).toEqual({
    base: "/nsh-glyph",
    route: "blocks",
    block: "login",
  });
});

test("addressPath keeps the hosting base prefix", () => {
  expect(addressPath("", "/")).toBe("/");
  expect(addressPath("", componentPath("button", "preview"))).toBe("/c/button");
  expect(addressPath("/nsh-glyph", "/")).toBe("/nsh-glyph/");
  expect(addressPath("/nsh-glyph", "/components")).toBe("/nsh-glyph/components");
  expect(addressPath("/nsh-glyph", componentPath("button", "api"))).toBe("/nsh-glyph/c/button/api");
});
