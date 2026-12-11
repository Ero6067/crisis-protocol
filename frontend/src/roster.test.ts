// Tests for roster filtering and sorting (src/roster.ts).
//
// How to read these:
// - describe("...") groups related tests under a heading.
// - it("...") is one test. Its name says what should happen, in plain words.
// - expect(actual).toEqual(expected) fails the test if the two differ.
//
// Run them with `npm test` in the frontend folder, or `npm test` at the project root.
import { describe, it, expect } from "vitest";
import {
  filterRoster,
  hasLeadership,
  oneOf,
  SORTS,
  type RosterQuery,
} from "./roster";
import { makeCharacter } from "./test/makeCharacter";
import { isGrunt } from "../../shared/grunts.ts";
import realCharacters from "../../backend/data/characters.ts";
import type { Character } from "../../shared/types";

// A query that matches everyone, in release order. Tests override just the part they're testing.
const everything: RosterQuery = {
  q: "",
  affiliation: "",
  collection: "all",
  sort: "expansion",
};

// The names of the characters a query returns, in order. Names are easier to read in a failure than whole objects.
const names = (list: Character[], query: Partial<RosterQuery>) =>
  filterRoster(list, { ...everything, ...query }).map((c) => c.name);

// A small, made-up roster that covers each collection status.
const storm = makeCharacter({
  name: "Storm",
  alias: "Ororo Munroe",
  expansion: "CP41",
  affiliation: ["X-Men"],
  owned: "yes",
  painted: "yes",
  superpowers: [{ name: "Lightning Storm", type: "Active", cost: 3 }],
});
const cyclops = makeCharacter({
  name: "Cyclops",
  alias: "Scott Summers",
  expansion: "CP41",
  affiliation: ["X-Men", "Uncanny X-Men"],
  owned: "yes",
  painted: "no",
});
const magneto = makeCharacter({
  name: "Magneto",
  expansion: "CP42",
  affiliation: ["Brotherhood of Mutants"],
  owned: "no",
  painted: "no",
});
const roster = [storm, cyclops, magneto];

describe("collection filters", () => {
  it("'all' keeps everyone", () => {
    expect(names(roster, { collection: "all" })).toEqual([
      "Storm",
      "Cyclops",
      "Magneto",
    ]);
  });

  it("'owned' keeps owned characters, painted or not", () => {
    expect(names(roster, { collection: "owned" })).toEqual([
      "Storm",
      "Cyclops",
    ]);
  });

  it("'painted' keeps owned characters that are painted", () => {
    expect(names(roster, { collection: "painted" })).toEqual(["Storm"]);
  });

  it("'unpainted' keeps owned characters that aren't painted", () => {
    expect(names(roster, { collection: "unpainted" })).toEqual(["Cyclops"]);
  });

  it("'wanted' (the Wishlist) keeps characters you don't own", () => {
    expect(names(roster, { collection: "wanted" })).toEqual(["Magneto"]);
  });
});

describe("affiliation filter", () => {
  it("keeps only characters with that affiliation", () => {
    expect(names(roster, { affiliation: "X-Men" })).toEqual([
      "Storm",
      "Cyclops",
    ]);
  });

  it("matches whole affiliation names, not parts of them", () => {
    // "Uncanny X-Men" contains "X-Men", but Magneto and Storm aren't Uncanny X-Men.
    expect(names(roster, { affiliation: "Uncanny X-Men" })).toEqual([
      "Cyclops",
    ]);
  });
});

describe("search", () => {
  it("matches names, ignoring capital letters", () => {
    expect(names(roster, { q: "MAGNETO" })).toEqual(["Magneto"]);
  });

  it("matches part of a name", () => {
    expect(names(roster, { q: "clop" })).toEqual(["Cyclops"]);
  });

  it("matches aliases", () => {
    expect(names(roster, { q: "summers" })).toEqual(["Cyclops"]);
  });

  it("matches pack codes", () => {
    expect(names(roster, { q: "cp42" })).toEqual(["Magneto"]);
  });

  it("matches superpower names", () => {
    expect(names(roster, { q: "lightning" })).toEqual(["Storm"]);
  });

  it("ignores spaces around the search text", () => {
    expect(names(roster, { q: "  storm  " })).toEqual(["Storm"]);
  });

  it("returns nothing when nothing matches", () => {
    expect(names(roster, { q: "galactus" })).toEqual([]);
  });
});

describe("searching for Leadership", () => {
  const leader = makeCharacter({
    name: "Professor X",
    superpowers: [
      { name: "Mind Over Matter (Affiliation: X-Men)", type: "Leadership" },
    ],
  });
  // Only the injured side of this one's card has a Leadership.
  const injuredLeader = makeCharacter({
    name: "Late Bloomer",
    injured: {
      superpowers: [{ name: "Rally (Affiliation: X-Men)", type: "Leadership" }],
    },
  });
  const team = [storm, leader, injuredLeader, magneto];

  it("'leadership' finds characters with a Leadership ability, ignoring capitals", () => {
    expect(names(team, { q: "LeaderShip", sort: "name" })).toEqual([
      "Late Bloomer",
      "Professor X",
    ]);
  });

  it("counts a Leadership on the injured side", () => {
    expect(hasLeadership(injuredLeader)).toBe(true);
  });

  it("doesn't count other superpower types", () => {
    // Storm has an Active superpower and Magneto the default Passive one.
    expect(hasLeadership(storm)).toBe(false);
    expect(hasLeadership(magneto)).toBe(false);
  });
});

describe("searching for grunts", () => {
  const troopers = makeCharacter({
    name: "Hydra Troopers",
    superpowers: [{ name: "Grunts [Red Skull, Master of Hydra]", type: "Passive" }],
  });
  // The Grunts keyword can share a line with others, as on the Ultron Drones card.
  const drones = makeCharacter({
    name: "Ultron Drones",
    superpowers: [
      {
        name: "Flight, Grunts [Ultron, Metal Tyrant], Immunity [Bleed, Poison]",
        type: "Passive",
      },
    ],
  });
  // A character whose ability merely mentions grunts is not one.
  const boss = makeCharacter({
    name: "Sergeant",
    superpowers: [{ name: "Grunt Work Bonus", type: "Active", cost: 1 }],
  });
  const team = [storm, troopers, drones, boss];

  it("'grunt' and 'grunts' show only the grunt units, ignoring capitals", () => {
    const grunts = ["Hydra Troopers", "Ultron Drones"];
    expect(names(team, { q: "grunt", sort: "name" })).toEqual(grunts);
    expect(names(team, { q: " Grunts ", sort: "name" })).toEqual(grunts);
  });

  it("knows which characters are grunts", () => {
    expect(isGrunt(troopers)).toBe(true);
    expect(isGrunt(drones)).toBe(true);
    expect(isGrunt(boss)).toBe(false);
    expect(isGrunt(storm)).toBe(false);
  });

  it("every grunt in the real roster has no threat, and everyone else has one or is a stub", () => {
    for (const c of realCharacters) {
      if (isGrunt(c)) expect(c.statistics.points, c.name).toBeNull();
      else if (c.dataStatus !== "stub")
        expect(c.statistics.points, c.name).not.toBeNull();
    }
  });
});

describe("combining filters", () => {
  it("only keeps characters that pass every filter", () => {
    // Both X-Men are owned, but only Cyclops is unpainted.
    expect(
      names(roster, { affiliation: "X-Men", collection: "unpainted" }),
    ).toEqual(["Cyclops"]);
  });
});

describe("sorting", () => {
  it("sorts by name A to Z", () => {
    expect(names(roster, { sort: "name" })).toEqual([
      "Cyclops",
      "Magneto",
      "Storm",
    ]);
  });

  it("sorts release order by pack type, then pack number", () => {
    // Core packs (CP) first, then CPE, CA and MCP. CP2 comes before CP10, as numbers, not text.
    const packs = ["MCP01", "CP10", "CA03", "CP2", "CPE01"].map((expansion) =>
      makeCharacter({ name: expansion, expansion }),
    );
    expect(names(packs, { sort: "expansion" })).toEqual([
      "CP2",
      "CP10",
      "CPE01",
      "CA03",
      "MCP01",
    ]);
  });

  // Characters with no threat yet (stubs and grunts) should go last whichever way you sort.
  const byThreat = [
    makeCharacter({
      name: "Three",
      statistics: { ...storm.statistics, points: 3 },
    }),
    makeCharacter({
      name: "None",
      statistics: { ...storm.statistics, points: null },
    }),
    makeCharacter({
      name: "Six",
      statistics: { ...storm.statistics, points: 6 },
    }),
  ];

  it("sorts threat high to low, with no threat last", () => {
    expect(names(byThreat, { sort: "threat-desc" })).toEqual([
      "Six",
      "Three",
      "None",
    ]);
  });

  it("sorts threat low to high, with no threat last", () => {
    expect(names(byThreat, { sort: "threat-asc" })).toEqual([
      "Three",
      "Six",
      "None",
    ]);
  });
});

it("doesn't change the list it was given", () => {
  const original = [...roster];
  filterRoster(roster, { ...everything, sort: "name" });
  expect(roster).toEqual(original);
});

describe("reading filter values from the URL (oneOf)", () => {
  it("accepts a known value", () => {
    expect(oneOf("name", SORTS, "expansion")).toBe("name");
  });

  it("falls back when the value is missing", () => {
    expect(oneOf(null, SORTS, "expansion")).toBe("expansion");
  });

  it("falls back when the value is unknown", () => {
    expect(oneOf("bogus", SORTS, "expansion")).toBe("expansion");
  });

  it("falls back for built-in object names like 'toString'", () => {
    // Every JavaScript object has hidden properties such as toString. A URL like ?sort=toString
    // must not count as a real sort option.
    expect(oneOf("toString", SORTS, "expansion")).toBe("expansion");
  });
});

// These run the filters over the real roster in backend/data/characters.ts.
// They don't check exact counts, which change as the collection grows, only that the
// collection views always add up.
describe("with the real roster", () => {
  const count = (collection: RosterQuery["collection"]) =>
    filterRoster(realCharacters, { ...everything, collection }).length;

  it("owned plus wishlist adds up to everyone", () => {
    expect(count("owned") + count("wanted")).toBe(count("all"));
  });

  it("painted plus unpainted adds up to owned", () => {
    expect(count("painted") + count("unpainted")).toBe(count("owned"));
  });

  it("searching 'leadership' finds some characters, all with a Leadership", () => {
    const leaders = filterRoster(realCharacters, {
      ...everything,
      q: "leadership",
    });
    expect(leaders.length).toBeGreaterThan(0);
    expect(leaders.length).toBeLessThan(realCharacters.length);
    expect(leaders.every(hasLeadership)).toBe(true);
  });

  it("searching a Horsemen Card or one of its powers finds Apocalypse", () => {
    for (const q of ["horsemen card", "Master of the Horsemen", "consuming blight"])
      expect(names(realCharacters, { q })).toContain("Apocalypse");
  });
});
