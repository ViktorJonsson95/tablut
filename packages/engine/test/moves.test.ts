import { describe, expect, it } from "vitest";
import { createGame, isLegalMove, legalMoves, legalMovesFrom, VARIANTS } from "../src/index";
import { sq, stateFrom } from "./helpers";

// Helper: the target squares of a list of moves, sorted for easy comparison.
const targets = (moves: { to: number }[]) => moves.map((m) => m.to).sort((a, b) => a - b);

describe("basic movement", () => {
  it("moves like a rook and stops before other pieces", () => {
    const state = stateFrom(
      "tablut9",
      [
        ".........",
        ".........",
        ".........",
        ".........",
        "....K....",
        ".........",
        "..A...D..",
        ".........",
        ".........",
      ],
      "attacker",
    );
    const from = sq(6, 2, 9);
    const expected = [
      // up
      sq(5, 2, 9), sq(4, 2, 9), sq(3, 2, 9), sq(2, 2, 9), sq(1, 2, 9), sq(0, 2, 9),
      // down
      sq(7, 2, 9), sq(8, 2, 9),
      // left
      sq(6, 1, 9), sq(6, 0, 9),
      // right: stops before the defender on (6,6)
      sq(6, 3, 9), sq(6, 4, 9), sq(6, 5, 9),
    ];
    expect(targets(legalMovesFrom(state, from))).toEqual(expected.sort((a, b) => a - b));
  });

  it("cannot jump over pieces", () => {
    const state = stateFrom(
      "tablut9",
      [
        ".........",
        ".........",
        ".........",
        ".........",
        "....K....",
        ".........",
        ".........",
        "AD.......",
        ".........",
      ],
      "attacker",
    );
    const from = sq(7, 0, 9);
    expect(isLegalMove(state, { from, to: sq(7, 2, 9) })).toBe(false);
  });

  it("gives no moves to the side that is not on turn", () => {
    const game = createGame("copenhagen11");
    expect(game.turn).toBe("attacker");
    const defenderSquare = sq(3, 5, 11);
    expect(legalMovesFrom(game, defenderSquare)).toEqual([]);
  });

  it("gives no moves when the game is over", () => {
    const game = { ...createGame("tablut9"), status: "attackerWon" as const };
    expect(legalMoves(game)).toEqual([]);
  });

  it("returns no moves from an empty square", () => {
    const game = createGame("tablut9");
    expect(legalMovesFrom(game, sq(1, 1, 9))).toEqual([]);
  });
});

describe("the throne", () => {
  // King has left the throne; an attacker sits in the throne's row.
  const throneRow = (variant: "tablut9" | "copenhagen11") =>
    variant === "tablut9"
      ? [
          ".........",
          ".........",
          ".........",
          ".........",
          "..A......",
          ".........",
          ".........",
          ".........",
          "K........",
        ]
      : [
          "...........",
          "...........",
          "...........",
          "...........",
          "...........",
          "...A.......",
          "...........",
          "...........",
          "...........",
          "...........",
          ".K.........",
        ];

  for (const variant of ["tablut9", "copenhagen11"] as const) {
    it(`${variant}: other pieces can pass over the empty throne but not stop on it`, () => {
      const { size } = VARIANTS[variant];
      const center = Math.floor(size / 2);
      const state = stateFrom(variant, throneRow(variant), "attacker");
      const from = sq(center, center - 2, size);

      expect(isLegalMove(state, { from, to: sq(center, center, size) })).toBe(false);
      expect(isLegalMove(state, { from, to: sq(center, center + 1, size) })).toBe(true);
      expect(isLegalMove(state, { from, to: sq(center, size - 1, size) })).toBe(true);
    });
  }

  it("copenhagen13: other pieces can pass over the empty throne", () => {
    const rows = Array.from({ length: 13 }, () => ".".repeat(13));
    rows[6] = "....A........";
    rows[12] = ".K...........";
    const state = stateFrom("copenhagen13", rows, "attacker");
    expect(isLegalMove(state, { from: sq(6, 4, 13), to: sq(6, 6, 13) })).toBe(false);
    expect(isLegalMove(state, { from: sq(6, 4, 13), to: sq(6, 7, 13) })).toBe(true);
  });

  it("the king may return to the throne", () => {
    const state = stateFrom(
      "tablut9",
      [
        ".........",
        ".........",
        ".........",
        ".........",
        ".K.......",
        ".........",
        ".........",
        ".........",
        "A........",
      ],
      "defender",
    );
    expect(isLegalMove(state, { from: sq(4, 1, 9), to: sq(4, 4, 9) })).toBe(true);
  });

  it("nobody can pass the throne while the king sits on it", () => {
    const state = stateFrom(
      "tablut9",
      [
        ".........",
        ".........",
        ".........",
        ".........",
        "..A.K....",
        ".........",
        ".........",
        ".........",
        ".........",
      ],
      "attacker",
    );
    expect(isLegalMove(state, { from: sq(4, 2, 9), to: sq(4, 5, 9) })).toBe(false);
  });
});

describe("corners", () => {
  const rows = [
    "...........",
    "...........",
    "...........",
    "...........",
    "...........",
    "...........",
    "...........",
    "...........",
    "...........",
    "...........",
    "..K......A.",
  ];

  it("Copenhagen: only the king may enter a corner", () => {
    const kingTurn = stateFrom("copenhagen11", rows, "defender");
    expect(isLegalMove(kingTurn, { from: sq(10, 2, 11), to: sq(10, 0, 11) })).toBe(true);

    const attackerTurn = stateFrom("copenhagen11", rows, "attacker");
    expect(isLegalMove(attackerTurn, { from: sq(10, 9, 11), to: sq(10, 10, 11) })).toBe(false);
  });

  it("Tablut: corners are ordinary squares", () => {
    const tablutRows = [
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      "..K....A.",
    ];
    const state = stateFrom("tablut9", tablutRows, "attacker");
    expect(isLegalMove(state, { from: sq(8, 7, 9), to: sq(8, 8, 9) })).toBe(true);
  });
});

describe("starting positions", () => {
  // Every variant must give the first player something to do.
  for (const variant of Object.values(VARIANTS)) {
    it(`${variant.id}: the first player has legal moves, and every move is legal`, () => {
      const game = createGame(variant.id);
      const moves = legalMoves(game);
      expect(moves.length).toBeGreaterThan(0);
      for (const move of moves) {
        expect(isLegalMove(game, move)).toBe(true);
        expect(game.board[move.to]).toBeNull();
      }
    });
  }
});
