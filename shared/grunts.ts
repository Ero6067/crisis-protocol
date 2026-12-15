// Grunts are the unit cards a character brings along or places into play (Hydra
// Troopers, Hand Ninjas, Ultron Drones...). They have no threat value of their own.
// Every grunt card has a "Grunts [Character]" ability, sometimes listed with other
// keywords (e.g. "Flight, Grunts [Ultron, Metal Tyrant], Immunity [...]"), so that is
// how the app tells them apart: no separate list to keep in step with the data.
import type { Character } from "./types.ts";

/** True if the character is a grunt unit. */
export const isGrunt = (c: Pick<Character, "superpowers">): boolean =>
  c.superpowers.some((p) => /(^|,\s*)Grunts \[/.test(p.name));

/** The names inside a grunt card's "Grunts [...]" tag, e.g. "Elektra, Shadowland Daredevil". */
const ownerTag = (grunt: Pick<Character, "superpowers">): string =>
  grunt.superpowers
    .map((p) => p.name.match(/(?:^|,\s*)Grunts \[([^\]]+)\]/)?.[1])
    .find((t): t is string => !!t) ?? "";

/** A name without a trailing "(…)" version or ", title": "Red Skull (Hydra)" -> "Red Skull". */
const baseName = (name: string) =>
  name.replace(/\s*\(.*\)\s*$/, "").split(",")[0].trim();

/**
 * The characters a grunt belongs to. The tag names them as printed on the card, which can be one
 * name with a comma in it ("Ultron, Metal Tyrant"), several names ("Elektra, Shadowland Daredevil"),
 * or a title the roster writes differently ("Red Skull, Master of Hydra" for "Red Skull (Hydra)").
 * Owners come in the same pack as their grunts, so the pack is checked first.
 */
export const gruntOwners = <C extends Character>(grunt: C, all: C[]): C[] => {
  const tag = ownerTag(grunt);
  if (!tag) return [];
  const parts = [tag, ...tag.split(/,\s*/)];
  const others = all.filter((c) => !isGrunt(c));
  const samePack = others.filter((c) => c.expansion === grunt.expansion);

  const whole = samePack.filter((c) => c.name === tag);
  if (whole.length) return whole;
  const named = samePack.filter((c) => parts.includes(c.name));
  if (named.length) return named;
  const bases = parts.map(baseName);
  const based = samePack.filter((c) => bases.includes(baseName(c.name)));
  if (based.length) return based;
  return others.filter((c) => c.name === tag);
};

/** The grunt units a character brings along. */
export const gruntsOf = <C extends Character>(owner: C, all: C[]): C[] =>
  all.filter(
    (g) => isGrunt(g) && gruntOwners(g, all).some((o) => o.index === owner.index),
  );
