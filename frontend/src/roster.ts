// Roster filtering and sorting. Plain functions with no React, so they can be tested on their own.
import { isYes, compareExpansion } from "./utils";
import { gruntOwners, gruntsOf, isGrunt } from "../../shared/grunts.ts";
import { altFormsOf, onRoster, reservesOf } from "../../shared/forms.ts";
import type { Character } from "../../shared/types";

export type CollectionKey =
  "all" | "owned" | "painted" | "unpainted" | "wanted";
export type SortKey = "expansion" | "name" | "threat-desc" | "threat-asc";

export const COLLECTION_FILTERS: Record<
  CollectionKey,
  { label: string; test: (c: Character) => boolean }
> = {
  all: { label: "Everything", test: () => true },
  owned: { label: "Owned", test: (c) => isYes(c.owned) },
  painted: {
    label: "Owned & painted",
    test: (c) => isYes(c.owned) && isYes(c.painted),
  },
  unpainted: {
    label: "Owned, not painted",
    test: (c) => isYes(c.owned) && !isYes(c.painted),
  },
  wanted: { label: "Don't own yet", test: (c) => !isYes(c.owned) },
};

// Characters with no threat yet (stubs and grunts) go last in both threat sorts.
export const SORTS: Record<
  SortKey,
  { label: string; fn: (a: Character, b: Character) => number }
> = {
  expansion: {
    label: "Release order",
    fn: (a, b) => compareExpansion(a.expansion, b.expansion),
  },
  name: { label: "Name (A–Z)", fn: (a, b) => a.name.localeCompare(b.name) },
  "threat-desc": {
    label: "Threat (high → low)",
    fn: (a, b) => (b.statistics.points ?? -1) - (a.statistics.points ?? -1),
  },
  "threat-asc": {
    label: "Threat (low → high)",
    fn: (a, b) => (a.statistics.points ?? 99) - (b.statistics.points ?? 99),
  },
};

/** True if the character has a Leadership ability, on either side of its stat card. */
export const hasLeadership = (c: Character): boolean =>
  [...c.superpowers, ...(c.injured?.superpowers ?? [])].some(
    (p) => p.type === "Leadership",
  );

/** Reads a URL parameter as one of a fixed set of keys, falling back when it's missing or unknown. */
export const oneOf = <K extends string>(
  value: string | null,
  options: Record<K, unknown>,
  fallback: K,
): K =>
  value !== null && Object.hasOwn(options, value) ? (value as K) : fallback;

export interface RosterQuery {
  /**
   * Search text: matches name, alias, pack code or superpower names, ignoring case. The names
   * and superpowers of a character's extra cards (like Apocalypse's Horsemen Cards) count too.
   * "Leadership" also matches every character with a Leadership ability, and
   * "grunt" or "grunts" shows the characters that bring grunt units.
   */
  q: string;
  /** Only characters with this affiliation; '' for all. */
  affiliation: string;
  collection: CollectionKey;
  sort: SortKey;
}

/**
 * The characters that match a query, in the chosen order. Doesn't change the list it's given.
 * Grunt units, alternate forms (like Wasp (Tiny)) and reserves (Iron Man (Hulkbuster)) are never listed: they appear on the
 * profile of the character they belong to, and searching their names finds that character.
 */
export const filterRoster = (
  characters: Character[],
  { q, affiliation, collection, sort }: RosterQuery,
): Character[] => {
  const needle = q.trim().toLowerCase();
  const gruntsOnly = needle === "grunt" || needle === "grunts";
  const gruntOwnerIds = gruntsOnly
    ? new Set(
        characters
          .filter(isGrunt)
          .flatMap((g) => gruntOwners(g, characters).map((o) => o.index)),
      )
    : null;
  return characters
    .filter((c) => onRoster(c, characters))
    .filter(COLLECTION_FILTERS[collection].test)
    .filter((c) => !affiliation || c.affiliation.includes(affiliation))
    .filter((c) => {
      if (!needle) return true;
      if (gruntOwnerIds) return gruntOwnerIds.has(c.index);
      const hay = [
        c.name,
        c.alias,
        c.expansion,
        ...c.superpowers.map((p) => p.name),
        // Cards that come with the character, like Apocalypse's Horsemen Cards, and their powers.
        ...(c.extraCards ?? []).flatMap((x) => [
          x.name,
          x.kind,
          ...(x.superpowers ?? []).map((p) => p.name),
        ]),
        hasLeadership(c) ? "Leadership" : "",
        // Grunts, alternate forms and reserves shown on this character's page.
        ...[
          ...gruntsOf(c, characters),
          ...altFormsOf(c, characters),
          ...reservesOf(c, characters),
        ].map((x) => x.name),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    })
    .sort(SORTS[sort].fn);
};
