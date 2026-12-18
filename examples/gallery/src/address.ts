import { componentGroups, families } from "./catalog";

export type Route = "intro" | "components" | "component" | "icons" | "motion" | "blocks";
export type BlockId = "saas" | "ai-agent" | "login" | "signup";
export type DetailTab = "preview" | "usage" | "api";

export interface AppAddress {
  /** The hosting base path, such as `/nsh-glyph` on project GitHub Pages. */
  base: string;
  route: Route;
  componentId?: string;
  tab?: DetailTab;
  block?: BlockId;
  filter?: string;
}

const ROUTE_ROOTS = new Set(["components", "icons", "motion", "blocks", "c"]);

export function readBlockId(value: string | undefined): BlockId {
  if (value === "ai-agent" || value === "ai") return "ai-agent";
  if (value === "login") return "login";
  if (value === "signup" || value === "register") return "signup";
  return "saas";
}

export function readAddress(url: string | null): AppAddress {
  const raw = (url ?? "")
    .replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^/]*/, "")
    .split("#")[0]
    .split("?")[0]
    .replace(/^\/+|\/+$/g, "");
  const rawParts = raw.split("/").filter(Boolean);
  const first = rawParts[0];
  const base = first && !ROUTE_ROOTS.has(first) && !first.includes(".") ? `/${first}` : "";
  const parts = base ? rawParts.slice(1) : rawParts;
  if (parts[0] === "components") {
    const filter = families.find((family) => family.toLowerCase() === parts[1]?.toLowerCase());
    return { base, route: "components", filter: filter ?? "All" };
  }
  if (parts[0] === "icons") {
    return { base, route: "icons" };
  }
  if (parts[0] === "motion") {
    return { base, route: "motion" };
  }
  if (parts[0] === "blocks") {
    return { base, route: "blocks", block: readBlockId(parts[1]) };
  }
  if (parts[0] === "c" && parts[1]) {
    const component = componentGroups.find((entry) => entry.id === decodeURIComponent(parts[1]));
    if (component) {
      return {
        base,
        route: "component",
        componentId: component.id,
        tab: parts[2] === "usage" ? "usage" : parts[2] === "api" ? "api" : "preview",
      };
    }
  }
  return { base, route: "intro" };
}

export function componentPath(id: string, tab: DetailTab) {
  return `/c/${id}${tab === "preview" ? "" : `/${tab}`}`;
}

export function addressPath(base: string, path: string) {
  if (path === "/") return `${base}/`;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
