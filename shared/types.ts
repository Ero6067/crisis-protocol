// The shape of a character entry, shared by the backend data, the API and the frontend.
// Only type declarations live here, so the file disappears when the code runs.

export type YesNo = "yes" | "no";

/** Move distance: Short, Medium or Long. */
export type Speed = "S" | "M" | "L";

export type AttackType = "Physical" | "Energy" | "Mystic";

export type SuperpowerType = "Active" | "Reactive" | "Passive" | "Leadership";

export type BaseSize = "35mm" | "40mm" | "50mm" | "65mm" | "TBD";

/** A distance number, or a beam (B4) or area (A2) template code. */
export type Range = number | `${"A" | "B"}${number}`;

// Stats and defences are null only on stubs, whose stat card isn't published yet.
export interface Statistics {
  /** Stamina. */
  health: number | null;
  speed: Speed | null;
  /** Size. */
  height: number | null;
  /** Threat. Grunts have none. */
  points: number | null;
}

export interface Defence {
  physical: number | null;
  energy: number | null;
  mystic: number | null;
}

/** An extra effect an attack gets for spending dice results. Costs are '' when not used. */
export interface AttackSpecial {
  wildcardcost: string;
  skullcost: string;
  critcost: string;
  keyword: string;
  text: string;
}

export interface Attack {
  name: string;
  type: AttackType;
  range: Range;
  /** Strength: dice rolled. */
  damage: number;
  /** Power cost. */
  cost: number;
  desc: string[];
  special?: AttackSpecial[];
}

export interface Superpower {
  name: string;
  type: SuperpowerType;
  /** Active and Reactive powers only. 'X' means the player picks how much to spend. */
  cost?: number | "X";
  text?: string;
}

/** The injured side of the stat card. Holds only what differs from the healthy side. */
export interface InjuredSide {
  statistics?: Partial<Statistics>;
  defence?: Partial<Defence>;
  attacks?: Attack[];
  superpowers?: Superpower[];
}

/** How to frame one figure in a shared pack photo (percentages of the photo, and a zoom factor). */
export interface ImageFocus {
  x: number;
  y: number;
  zoom: number;
}

export interface Character {
  /** Unique id used in URLs, like "captain-america". */
  index: string;
  name: string;
  /** Secret identity, or '' when there isn't one. */
  alias: string;
  statistics: Statistics;
  defence: Defence;
  affiliation: string[];
  attacks: Attack[];
  superpowers: Superpower[];
  injured?: InjuredSide;
  baseType: BaseSize;
  /** A path under frontend/public, or a full https:// URL. */
  image: string;
  imageFocus?: ImageFocus;
  painted: YesNo;
  owned: YesNo;
  /** Pack code, like "CP01". */
  expansion: string;
  /** 'stub' marks a character still waiting for its stat card. */
  dataStatus?: "stub";
}
