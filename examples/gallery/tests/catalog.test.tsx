import { expect, test } from "nsh/test";
import { apiByComponent } from "../src/api";
import { catalog, catalogPages, componentCount, variantCount } from "../src/catalog";
import { hasUsage } from "../src/usage";

test("every catalog entry has explicit usage and API metadata", () => {
  for (const item of catalog) {
    expect(hasUsage(item.name)).toBe(true);
    expect(Object.hasOwn(apiByComponent, item.name)).toBe(true);
  }
});

test("the planned catalog is complete with no partial entries", () => {
  expect(catalog.length).toBe(101);
  expect(componentCount).toBe(101);
  expect(catalogPages.length).toBe(83);
  expect(variantCount).toBe(101);
  expect(catalog.filter((item) => item.partial)).toHaveLength(0);
});
