// Grunts are the unit cards a character brings along or places into play (Hydra
// Troopers, Hand Ninjas, Ultron Drones...). They have no threat value of their own.
// Every grunt card has a "Grunts [Character]" ability, sometimes listed with other
// keywords (e.g. "Flight, Grunts [Ultron, Metal Tyrant], Immunity [...]"), so that is
// how the app tells them apart: no separate list to keep in step with the data.
import type { Character } from "./types.ts";

/** True if the character is a grunt unit. */
export const isGrunt = (c: Pick<Character, "superpowers">): boolean =>
  c.superpowers.some((p) => /(^|,\s*)Grunts \[/.test(p.name));
