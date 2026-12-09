// Works out what a stat card shows on its healthy or injured side.
// A character's `injured` block only lists what differs from the healthy side,
// so the injured view is the healthy card with those differences laid over it.
import { isStub } from "./utils";
import type {
  Attack,
  Character,
  Defence,
  Statistics,
  Superpower,
} from "../../shared/types";

export type Side = "healthy" | "injured";

export interface CardSide {
  /** True when the character has an injured side to switch to. */
  hasInjuredSide: boolean;
  /** True when the injured side is the one being shown. */
  injured: boolean;
  statistics: Statistics;
  defence: Defence;
  attacks: Attack[];
  superpowers: Superpower[];
  /** Stats that differ from the healthy side (empty on the healthy side). */
  changedStats: (keyof Statistics)[];
  /** Defences that differ from the healthy side (empty on the healthy side). */
  changedDefence: (keyof Defence)[];
  /** True when the injured side has its own attack list. */
  attacksChanged: boolean;
  /** True when the injured side has its own superpower list. */
  superpowersChanged: boolean;
}

// The keys of an object whose values are set.
const setKeys = <T extends object>(o: Partial<T> | undefined): (keyof T)[] =>
  o ? (Object.keys(o) as (keyof T)[]).filter((k) => o[k] !== undefined) : [];

export const cardSide = (character: Character, side: Side): CardSide => {
  // Stubs have no stat card yet, so they never get an injured side.
  const injuredBlock = isStub(character) ? undefined : character.injured;
  const shown = side === "injured" ? injuredBlock : undefined;
  return {
    hasInjuredSide: injuredBlock !== undefined,
    injured: shown !== undefined,
    statistics: { ...character.statistics, ...shown?.statistics },
    defence: { ...character.defence, ...shown?.defence },
    attacks: shown?.attacks ?? character.attacks,
    superpowers: shown?.superpowers ?? character.superpowers,
    changedStats: setKeys(shown?.statistics),
    changedDefence: setKeys(shown?.defence),
    attacksChanged: shown?.attacks !== undefined,
    superpowersChanged: shown?.superpowers !== undefined,
  };
};
