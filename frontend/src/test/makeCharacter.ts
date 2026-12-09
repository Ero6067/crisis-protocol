// Builds a complete, valid character for tests.
// Pass only the fields a test cares about; everything else gets a sensible default.
//
//   makeCharacter({ name: "Storm", owned: "yes" })
import type { Character } from "../../../shared/types";

let next = 1;

export const makeCharacter = (
  overrides: Partial<Character> = {},
): Character => {
  const n = next++;
  return {
    index: `test-character-${n}`,
    name: `Test Character ${n}`,
    alias: "",
    statistics: { health: 5, speed: "M", height: 2, points: 3 },
    defence: { physical: 2, energy: 2, mystic: 2 },
    affiliation: [],
    attacks: [
      {
        name: "Punch",
        type: "Physical",
        range: 2,
        damage: 4,
        cost: 0,
        desc: [],
      },
    ],
    superpowers: [{ name: "Tough", type: "Passive" }],
    baseType: "40mm",
    image: "",
    painted: "no",
    owned: "no",
    expansion: "CP01",
    ...overrides,
  };
};
