// Search and filter logic for the Crisis Cards page, kept apart from the screen so it can be tested.
import type { CrisisCard } from "../../shared/types";
import { isYes } from "./utils";
import { sortName } from "./tactics";

export type CrisisCollectionKey = "all" | "owned" | "wanted";
export type CrisisTypeKey = "all" | "extract" | "secure";

export const CRISIS_COLLECTIONS: Record<
  CrisisCollectionKey,
  { label: string; test: (c: CrisisCard) => boolean }
> = {
  all: { label: "Everything", test: () => true },
  owned: { label: "Owned", test: (c) => isYes(c.owned) },
  wanted: { label: "Don't own yet", test: (c) => !isYes(c.owned) },
};

export const CRISIS_TYPES: Record<
  CrisisTypeKey,
  { label: string; test: (c: CrisisCard) => boolean }
> = {
  all: { label: "Extract & Secure", test: () => true },
  extract: { label: "Extract", test: (c) => c.type === "Extract" },
  secure: { label: "Secure", test: (c) => c.type === "Secure" },
};

export interface CrisisQuery {
  q: string;
  collection: CrisisCollectionKey;
  type: CrisisTypeKey;
}

/** The cards that match the search and filters, in name order (ignoring a leading "The" or "A"). */
export const filterCrisis = (
  cards: CrisisCard[],
  { q, collection, type }: CrisisQuery,
): CrisisCard[] => {
  const needle = q.trim().toLowerCase();
  return cards
    .filter(CRISIS_COLLECTIONS[collection].test)
    .filter(CRISIS_TYPES[type].test)
    .filter((c) => {
      if (!needle) return true;
      return [
        c.name,
        c.type ?? "",
        c.setup ?? "",
        c.scoring ?? "",
        c.rules ?? "",
        c.pack ?? "",
        c.standard ? "Standard" : "Extended only",
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    })
    .sort(byName);
};

/** Sorts cards by name, ignoring a leading "The" or "A". */
const byName = (a: CrisisCard, b: CrisisCard) =>
  sortName(a.name).localeCompare(sortName(b.name));

export interface CrisisNeighbours {
  card?: CrisisCard;
  prev: CrisisCard | null;
  next: CrisisCard | null;
}

/** A card and the ones either side of it in name order, for a card page's Previous / Next links. */
export const crisisNeighbours = (
  cards: CrisisCard[],
  id: string | undefined,
): CrisisNeighbours => {
  const ordered = [...cards].sort(byName);
  const i = ordered.findIndex((c) => c.index === id);
  if (i < 0) return { prev: null, next: null };
  return {
    card: ordered[i],
    prev: i > 0 ? ordered[i - 1] : null,
    next: i < ordered.length - 1 ? ordered[i + 1] : null,
  };
};
