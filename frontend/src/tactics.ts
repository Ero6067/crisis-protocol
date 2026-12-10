// Search and filter logic for the Team Tactics page, kept apart from the screen so it can be tested.
import type { TacticCard } from "../../shared/types";
import { isYes } from "./utils";

export type TacticCollectionKey = "all" | "owned" | "wanted";
export type FormatKey = "all" | "standard" | "extended";

export const TACTIC_COLLECTIONS: Record<
  TacticCollectionKey,
  { label: string; test: (t: TacticCard) => boolean }
> = {
  all: { label: "Everything", test: () => true },
  owned: { label: "Owned", test: (t) => isYes(t.owned) },
  wanted: { label: "Don't own yet", test: (t) => !isYes(t.owned) },
};

export const FORMATS: Record<
  FormatKey,
  { label: string; test: (t: TacticCard) => boolean }
> = {
  all: { label: "Any format", test: () => true },
  standard: { label: "Standard", test: (t) => t.standard },
  extended: { label: "Extended only", test: (t) => !t.standard },
};

export interface TacticQuery {
  q: string;
  collection: TacticCollectionKey;
  format: FormatKey;
}

/** The cards that match the search and filters, in name order (ignoring a leading "The" or "A"). */
export const filterTactics = (
  cards: TacticCard[],
  { q, collection, format }: TacticQuery,
): TacticCard[] => {
  const needle = q.trim().toLowerCase();
  return cards
    .filter(TACTIC_COLLECTIONS[collection].test)
    .filter(FORMATS[format].test)
    .filter((t) => {
      if (!needle) return true;
      return [
        t.name,
        t.affiliation ?? "",
        t.characters ?? "",
        t.text ?? "",
        t.pack ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    })
    .sort(byName);
};

/** Sorts cards by name, ignoring a leading "The" or "A". */
const byName = (a: TacticCard, b: TacticCard) =>
  sortName(a.name).localeCompare(sortName(b.name));

export interface TacticNeighbours {
  card?: TacticCard;
  prev: TacticCard | null;
  next: TacticCard | null;
}

/** A card and the ones either side of it in name order, for a card page's Previous / Next links. */
export const tacticNeighbours = (
  cards: TacticCard[],
  id: string | undefined,
): TacticNeighbours => {
  const ordered = [...cards].sort(byName);
  const i = ordered.findIndex((t) => t.index === id);
  if (i < 0) return { prev: null, next: null };
  return {
    card: ordered[i],
    prev: i > 0 ? ordered[i - 1] : null,
    next: i < ordered.length - 1 ? ordered[i + 1] : null,
  };
};

/** "The Age of Ultron" sorts under A, like a library catalogue. */
export const sortName = (name: string): string =>
  name.replace(/^(the|a|an) /i, "");
