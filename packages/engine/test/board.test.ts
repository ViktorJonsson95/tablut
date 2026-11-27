import { describe, expect, it } from "vitest";
import {
  VARIANTS,
  at,
  countPieces,
  createGame,
  isCorner,
  isThrone,
  neighbors,
  throneIndex,
  toCoord,
  toIndex,
} from "../src/index";
import { parseLayout } from "../src/board";
import type { VariantConfig } from "../src/types";

describe("coordinates", () => {
  it("converts coord -> index -> coord without changing it", () => {
    for (const size of [9, 11]) {
      for (let index = 0; index < size * size; index++) {
        expect(toIndex(toCoord(index, size), size)).toBe(index);
      }
    }
  });

  it("does not wrap around the right edge", () => {
    const size = 9;
    const rightEdge = toIndex({ row: 0, col: 8 }, size); // index 8
    const nextRowStart = toIndex({ row: 1, col: 0 }, size); // index 9
    expect(neighbors(rightEdge, size)).not.toContain(nextRowStart);
  });

  it("gives corners 2 neighbours, edges 3 and the middle 4", () => {
    const size = 11;
    expect(neighbors(toIndex({ row: 0, col: 0 }, size), size)).toHaveLength(2);
    expect(neighbors(toIndex({ row: 0, col: 5 }, size), size)).toHaveLength(3);
    expect(neighbors(throneIndex(size), size)).toHaveLength(4);
  });

  it("recognises corners and the throne", () => {
    expect(isCorner(0, 9)).toBe(true);
    expect(isCorner(80, 9)).toBe(true);
    expect(isCorner(1, 9)).toBe(false);
    expect(isThrone(40, 9)).toBe(true); // 4 * 9 + 4
    expect(isThrone(60, 11)).toBe(true); // 5 * 11 + 5
  });
});

describe("starting positions", () => {
  it("Tablut 9x9 has 16 attackers, 8 defenders and the king on the throne", () => {
    const game = createGame("tablut9");
    expect(game.board).toHaveLength(81);
    expect(countPieces(game, "attacker")).toBe(16);
    expect(countPieces(game, "defender")).toBe(8);
    expect(at(game, { row: 4, col: 4 })).toBe("king");
  });

  it("Copenhagen 11x11 has 24 attackers, 12 defenders and the king on the throne", () => {
    const game = createGame("copenhagen11");
    expect(game.board).toHaveLength(121);
    expect(countPieces(game, "attacker")).toBe(24);
    expect(countPieces(game, "defender")).toBe(12);
    expect(at(game, { row: 5, col: 5 })).toBe("king");
  });

  it("Copenhagen 13x13 has 24 attackers, 12 defenders and the king on the throne", () => {
    const game = createGame("copenhagen13");
    expect(game.board).toHaveLength(169);
    expect(countPieces(game, "attacker")).toBe(24);
    expect(countPieces(game, "defender")).toBe(12);
    expect(at(game, { row: 6, col: 6 })).toBe("king");
  });

  it("13x13 uses the same rules as 11x11, only the board differs", () => {
    const { id: _a, name: _b, size: _c, layout: _d, ...rules13 } = VARIANTS.copenhagen13;
    const { id: _e, name: _f, size: _g, layout: _h, ...rules11 } = VARIANTS.copenhagen11;
    expect(rules13).toEqual(rules11);
  });

  it("starts with the variant's first player and an empty history", () => {
    for (const variant of Object.values(VARIANTS)) {
      const game = createGame(variant.id);
      expect(game.turn).toBe(variant.firstToMove);
      expect(game.history).toEqual([]);
      expect(game.status).toBe("playing");
    }
  });

  it("starting positions are symmetric (same if you rotate the board 90°)", () => {
    for (const variant of Object.values(VARIANTS)) {
      const { size } = variant;
      const game = createGame(variant.id);
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          const rotated = { row: col, col: size - 1 - row };
          expect(at(game, rotated)).toBe(at(game, { row, col }));
        }
      }
    }
  });

  it("two new games don't share the same board array", () => {
    const a = createGame("tablut9");
    const b = createGame("tablut9");
    expect(a.board).not.toBe(b.board); // different arrays...
    expect(a.board).toEqual(b.board); // ...with the same content
  });

  it("returns null for squares outside the board", () => {
    const game = createGame("tablut9");
    expect(at(game, { row: -1, col: 0 })).toBeNull();
    expect(at(game, { row: 0, col: 9 })).toBeNull();
  });
});

describe("layout validation", () => {
  const base = VARIANTS.tablut9;
  const withLayout = (layout: string[]): VariantConfig => ({ ...base, layout });

  it("throws on a row with the wrong length", () => {
    const layout = [...base.layout];
    layout[0] = "...AAA..";
    expect(() => parseLayout(withLayout(layout))).toThrow(/row 0/);
  });

  it("throws on an unknown character", () => {
    const layout = [...base.layout];
    layout[0] = "...AXA...";
    expect(() => parseLayout(withLayout(layout))).toThrow(/unknown character/);
  });

  it("throws if there isn't exactly one king", () => {
    const layout = [...base.layout];
    layout[4] = "AADDDDDAA";
    expect(() => parseLayout(withLayout(layout))).toThrow(/1 king/);
  });
});
