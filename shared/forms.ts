// Alternate forms: a stat card a character transforms into, like Wasp (Tiny) or Hood (Possessed).
// They're stored as their own entries (they have their own photo and stats), but they aren't
// separate characters, so the app shows them inside the main form's page instead of on the roster.
// A form is an entry named "<Name> (<Form>)" whose main form, "<Name>" or "<Name> (Normal)",
// comes in the same pack, where one of the two "transforms into" the other: no separate list
// to keep in step with the data.
import type { Character } from "./types.ts";
import { gruntOwners, isGrunt } from "./grunts.ts";

const FORM_NAME = /^(.*\S)\s+\(([^)]+)\)$/;

const transforms = (c: Character) =>
  c.superpowers.some((p) => /transforms? into/i.test(p.text ?? ""));

/** The main form an alternate form belongs to, e.g. Wasp for Wasp (Tiny). */
export const mainForm = <C extends Character>(c: C, all: C[]): C | undefined => {
  const m = c.name.match(FORM_NAME);
  if (!m || m[2] === "Normal") return undefined;
  const main = all.find(
    (o) =>
      o !== c &&
      o.expansion === c.expansion &&
      (o.name === m[1] || o.name === `${m[1]} (Normal)`),
  );
  return main && (transforms(c) || transforms(main)) ? main : undefined;
};

/** True for an alternate form of another character. */
export const isAltForm = (c: Character, all: Character[]): boolean =>
  !!mainForm(c, all);

/** A character's alternate forms. */
export const altFormsOf = <C extends Character>(c: C, all: C[]): C[] =>
  all.filter((o) => mainForm(o, all) === c);

// Reserve characters: ones another character places into play, like Iron Man (Hulkbuster),
// who steps out when the Hulkbuster is injured. The reserve has the "Reserve" keyword, and the
// character that brings it names it in a tagged ability: "Enhanced Support Systems [Iron Man (Hulkbuster)]".
const isReserve = (c: Character) =>
  c.superpowers.some((p) => /(^|,\s*)Reserve\b/.test(p.name));

/** The character that places this reserve character into play. */
export const reserveHost = <C extends Character>(c: C, all: C[]): C | undefined =>
  isReserve(c)
    ? all.find(
        (o) =>
          o !== c &&
          o.expansion === c.expansion &&
          o.superpowers.some((p) => p.name.includes(`[${c.name}]`)),
      )
    : undefined;

/** The reserve characters a character places into play. */
export const reservesOf = <C extends Character>(c: C, all: C[]): C[] =>
  all.filter((o) => reserveHost(o, all) === c);

/** True for characters that get their own roster tile: not grunts, alternate forms or reserves. */
export const onRoster = (c: Character, all: Character[]): boolean =>
  !isGrunt(c) && !isAltForm(c, all) && !reserveHost(c, all);

/** The character whose page shows this grunt, alternate form or reserve, if it belongs to one. */
export const hostOf = <C extends Character>(c: C, all: C[]): C | undefined =>
  isGrunt(c) ? gruntOwners(c, all)[0] : (mainForm(c, all) ?? reserveHost(c, all));
