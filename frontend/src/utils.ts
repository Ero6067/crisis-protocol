// Small helpers shared by the roster and detail screens.
import type { Character, Speed, YesNo } from "../../shared/types";

const SPEED_NAMES: Record<Speed, string> = {
  S: "Short",
  M: "Medium",
  L: "Long",
};

export const speedName = (s: Speed | null | undefined): string =>
  s ? SPEED_NAMES[s] : "—";

/** Shows a dash for missing values. */
export const show = (v: string | number | null | undefined): string | number =>
  v === null || v === undefined || v === "" ? "—" : v;

export const isYes = (v: YesNo): boolean => v === "yes";

export const isStub = (c: Character): boolean => c.dataStatus === "stub";

/** Affiliations to display: drops the 'TBD' placeholder. */
export const shownAffiliations = (c: Character): string[] =>
  c.affiliation.filter((a) => a && a !== "TBD");

// "CP01" -> ["CP", 1], "CPE03" -> ["CPE", 3], "MCP09" -> ["MCP", 9]
const splitCode = (code: string): [string, number] => {
  const m = code.match(/^([A-Z]+)(\d+)/);
  return m ? [m[1], parseInt(m[2], 10)] : [code, 0];
};

const PREFIX_ORDER: Record<string, number> = { CP: 0, CPE: 1, CA: 2, MCP: 3 };

/** Sorts pack codes in release order: core packs (CP), then CPE, CA and MCP. */
export const compareExpansion = (a: string, b: string): number => {
  const [pa, na] = splitCode(a);
  const [pb, nb] = splitCode(b);
  const oa = PREFIX_ORDER[pa] ?? 9;
  const ob = PREFIX_ORDER[pb] ?? 9;
  return oa - ob || na - nb;
};

export const initials = (name: string): string =>
  name
    .replace(/\(.*?\)/g, "")
    .replace(/^The /i, "")
    .split(/[\s,-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

// Local images live in /public ("images/home/..."), under the site's base path; linked images are full URLs.
export const imageSrc = (c: Character): string => {
  if (!c.image) return "";
  if (/^https?:\/\//i.test(c.image)) return c.image;
  return `${import.meta.env.BASE_URL}${c.image.replace(/^\/+/, "")}`;
};
