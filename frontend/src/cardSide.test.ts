// Tests for the healthy / injured stat card merge (src/cardSide.ts).
//
// A character's `injured` block only lists what changes when the model is injured.
// cardSide() lays those changes over the healthy card. These tests check that
// changed values are replaced, unchanged values are kept, and the right things are
// flagged as changed so the page can highlight them.
import { describe, it, expect } from "vitest";
import { cardSide } from "./cardSide";
import { makeCharacter } from "./test/makeCharacter";
import type { Attack, Superpower } from "../../shared/types";

const healthyAttack: Attack = {
  name: "Claws",
  type: "Physical",
  range: 2,
  damage: 5,
  cost: 0,
  desc: [],
};
const injuredAttack: Attack = {
  ...healthyAttack,
  name: "Berserker Rage",
  damage: 7,
};
const healthyPower: Superpower = { name: "Healing Factor", type: "Passive" };
const injuredPower: Superpower = {
  name: "Feral Fury",
  type: "Active",
  cost: 2,
};

// A character whose injured side changes stamina, physical defence, attacks and superpowers.
const wolverine = makeCharacter({
  name: "Wolverine",
  statistics: { health: 6, speed: "M", height: 2, points: 4 },
  defence: { physical: 3, energy: 2, mystic: 1 },
  attacks: [healthyAttack],
  superpowers: [healthyPower],
  injured: {
    statistics: { health: 5 },
    defence: { physical: 2 },
    attacks: [injuredAttack],
    superpowers: [injuredPower],
  },
});

describe("the healthy side", () => {
  const card = cardSide(wolverine, "healthy");

  it("shows the healthy stats and defences", () => {
    expect(card.statistics).toEqual(wolverine.statistics);
    expect(card.defence).toEqual(wolverine.defence);
  });

  it("shows the healthy attacks and superpowers", () => {
    expect(card.attacks).toEqual([healthyAttack]);
    expect(card.superpowers).toEqual([healthyPower]);
  });

  it("marks nothing as changed", () => {
    expect(card.injured).toBe(false);
    expect(card.changedStats).toEqual([]);
    expect(card.changedDefence).toEqual([]);
    expect(card.attacksChanged).toBe(false);
    expect(card.superpowersChanged).toBe(false);
  });

  it("still knows there is an injured side to switch to", () => {
    expect(card.hasInjuredSide).toBe(true);
  });
});

describe("the injured side", () => {
  const card = cardSide(wolverine, "injured");

  it("replaces the stats listed in the injured block", () => {
    expect(card.statistics.health).toBe(5);
  });

  it("keeps the healthy value for stats the injured block doesn't list", () => {
    expect(card.statistics).toEqual({
      health: 5,
      speed: "M",
      height: 2,
      points: 4,
    });
  });

  it("replaces only the defences listed in the injured block", () => {
    expect(card.defence).toEqual({ physical: 2, energy: 2, mystic: 1 });
  });

  it("lists exactly the values that changed, so the page can highlight them", () => {
    expect(card.changedStats).toEqual(["health"]);
    expect(card.changedDefence).toEqual(["physical"]);
  });

  it("uses the injured attacks and superpowers when the injured block has them", () => {
    expect(card.attacks).toEqual([injuredAttack]);
    expect(card.superpowers).toEqual([injuredPower]);
    expect(card.attacksChanged).toBe(true);
    expect(card.superpowersChanged).toBe(true);
  });

  it("is marked as the injured side", () => {
    expect(card.injured).toBe(true);
  });
});

describe("an injured side that only changes stats", () => {
  const character = makeCharacter({
    attacks: [healthyAttack],
    superpowers: [healthyPower],
    injured: { statistics: { speed: "S" } },
  });
  const card = cardSide(character, "injured");

  it("keeps the healthy attacks and superpowers", () => {
    expect(card.attacks).toEqual([healthyAttack]);
    expect(card.superpowers).toEqual([healthyPower]);
  });

  it("doesn't mark the attacks or superpowers as changed", () => {
    expect(card.attacksChanged).toBe(false);
    expect(card.superpowersChanged).toBe(false);
  });

  it("leaves every defence alone", () => {
    expect(card.defence).toEqual(character.defence);
    expect(card.changedDefence).toEqual([]);
  });
});

describe("a character without an injured side", () => {
  const plain = makeCharacter();

  it("has no injured side to switch to", () => {
    expect(cardSide(plain, "healthy").hasInjuredSide).toBe(false);
  });

  it("shows the healthy card even if the injured side is asked for", () => {
    const card = cardSide(plain, "injured");
    expect(card.injured).toBe(false);
    expect(card.statistics).toEqual(plain.statistics);
  });
});

describe("a stub (stat card not published yet)", () => {
  it("never shows an injured side, even if the data has one", () => {
    const stub = makeCharacter({
      dataStatus: "stub",
      injured: { statistics: { health: 1 } },
    });
    const card = cardSide(stub, "injured");
    expect(card.hasInjuredSide).toBe(false);
    expect(card.injured).toBe(false);
    expect(card.statistics.health).toBe(5);
  });
});

it("doesn't change the character it was given", () => {
  // The healthy values must survive viewing the injured side, or switching back would show injured stats.
  const before = structuredClone(wolverine);
  cardSide(wolverine, "injured");
  expect(wolverine).toEqual(before);
});
