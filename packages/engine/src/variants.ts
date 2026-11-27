import type { VariantConfig, VariantId } from "./types";

// Each variant is plain data. Adding a new variant means adding a new object here,
// not adding if-statements in the engine.
// The rules chosen for each variant are documented in docs/RULES.md.

/**
 * Tablut 9x9 (historical rules).
 * Edge escape, armed king, king captured by two except on/next to the throne.
 * See: https://aagenielsen.dk/historical_hnefatafl_rules.php
 */
const tablut9: VariantConfig = {
  id: "tablut9",
  name: "Tablut 9×9",
  size: 9,
  layout: [
    "...AAA...",
    "....A....",
    "....D....",
    "A...D...A",
    "AADDKDDAA",
    "A...D...A",
    "....D....",
    "....A....",
    "...AAA...",
  ],
  firstToMove: "attacker",
  kingEscape: "edge",
  kingArmed: true,
  kingCapture: "sandwichAwayFromThrone",
  // Throne is always hostile to attackers, but only hostile to defenders when empty.
  throneHostileTo: { attacker: "always", defender: "whenEmpty" },
  cornersHostile: false,
  canPassThroughThrone: true,
  kingCapturableOnEdge: true,
  repetition: "defenderLoses",
  shieldWall: false,
  edgeFort: false,
};

/**
 * Copenhagen Hnefatafl 11x11.
 * See: https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf
 */
const copenhagen11: VariantConfig = {
  id: "copenhagen11",
  name: "Copenhagen Hnefatafl 11×11",
  size: 11,
  layout: [
    "...AAAAA...",
    ".....A.....",
    "...........",
    "A....D....A",
    "A...DDD...A",
    "AA.DDKDD.AA",
    "A...DDD...A",
    "A....D....A",
    "...........",
    ".....A.....",
    "...AAAAA...",
  ],
  firstToMove: "attacker",
  kingEscape: "corner",
  kingArmed: true,
  kingCapture: "surround",
  // Throne is always hostile to attackers, but only hostile to defenders when empty.
  throneHostileTo: { attacker: "always", defender: "whenEmpty" },
  cornersHostile: true,
  canPassThroughThrone: true,
  kingCapturableOnEdge: false,
  repetition: "defenderLoses",
  shieldWall: true,
  edgeFort: true,
};

/**
 * Copenhagen rules on a 13x13 board.
 * NOT an established tournament variant: our own proposal (see docs/RULES.md, section 3.3).
 * Attackers: five centred on each edge plus one in front of the middle.
 * Defenders: a cross with three pieces per arm. Balance is untested.
 */
const copenhagen13: VariantConfig = {
  ...copenhagen11,
  id: "copenhagen13",
  name: "Copenhagen Hnefatafl 13×13",
  size: 13,
  layout: [
    "....AAAAA....",
    "......A......",
    ".............",
    "......D......",
    "A.....D.....A",
    "A.....D.....A",
    "AA.DDDKDDD.AA",
    "A.....D.....A",
    "A.....D.....A",
    "......D......",
    ".............",
    "......A......",
    "....AAAAA....",
  ],
};

/** Lookup table: variant id -> rules. */
export const VARIANTS: Readonly<Record<VariantId, VariantConfig>> = {
  tablut9,
  copenhagen11,
  copenhagen13,
};

export function getVariant(id: VariantId): VariantConfig {
  return VARIANTS[id];
}
