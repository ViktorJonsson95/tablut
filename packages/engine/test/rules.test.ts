import { describe, expect, it } from "vitest";
import { applyMove, createGame, isEdgeFort, VARIANTS } from "../src/index";
import type { GameState, VariantId } from "../src/types";
import { grid, sq, stateFrom } from "./helpers";

// Tests for the remaining rules: repetition, draw limit, encirclement, shieldwall, edge fort.
// Pieces are placed as [row, col, piece]; "A" attacker, "D" defender, "K" king.

const SIZE: Record<VariantId, number> = { tablut9: 9, copenhagen11: 11, copenhagen13: 13 };

/** Play a list of moves, each given as [[row, col], [row, col]]. */
function playAll(state: GameState, moves: [[number, number], [number, number]][]): GameState {
  const size = SIZE[state.variant];
  return moves.reduce(
    (current, [from, to]) =>
      applyMove(current, { from: sq(from[0], from[1], size), to: sq(to[0], to[1], size) }),
    state,
  );
}

function pieceAt(state: GameState, row: number, col: number) {
  return state.board[sq(row, col, SIZE[state.variant])];
}

describe("repetition", () => {
  // Attacker and defender shuffle back and forth: every 4 moves the start position returns.
  const shuffle: [[number, number], [number, number]][] = [
    [[2, 2], [2, 3]],
    [[8, 8], [8, 7]],
    [[2, 3], [2, 2]],
    [[8, 7], [8, 8]],
  ];
  const start = () =>
    stateFrom("copenhagen11", grid(11, [[2, 2, "A"], [8, 8, "D"], [5, 5, "K"]]), "attacker");

  it("records every position, including the start", () => {
    const after = playAll(start(), shuffle);
    expect(after.positions).toHaveLength(5);
    expect(after.positions[4]).toBe(after.positions[0]);
  });

  it("the second occurrence is allowed", () => {
    expect(playAll(start(), shuffle).status).toBe("playing");
  });

  it("the third occurrence makes the defenders lose", () => {
    const almost = playAll(start(), [...shuffle, ...shuffle.slice(0, 3)]);
    expect(almost.status).toBe("playing");
    const third = playAll(start(), [...shuffle, ...shuffle]);
    expect(third.status).toBe("attackerWon");
  });

  it("every variant currently uses 'defenderLoses'", () => {
    for (const variant of Object.values(VARIANTS)) {
      expect(variant.repetition).toBe("defenderLoses");
    }
  });
});

describe("draw after too many moves without a capture", () => {
  // Pieces walk away from their start, so no position repeats.
  const walk: [[number, number], [number, number]][] = [
    [[2, 2], [2, 3]],
    [[8, 8], [8, 7]],
    [[2, 3], [2, 4]],
    [[8, 7], [8, 6]],
  ];
  const start = (limit: number | null) =>
    stateFrom("copenhagen11", grid(11, [[2, 2, "A"], [8, 8, "D"], [5, 5, "K"]]), "attacker", {
      noCaptureDrawLimit: limit,
    });

  it("defaults to 100 moves", () => {
    expect(createGame("tablut9").options.noCaptureDrawLimit).toBe(100);
  });

  it("is drawn when the limit is reached", () => {
    expect(playAll(start(4), walk.slice(0, 3)).status).toBe("playing");
    expect(playAll(start(4), walk).status).toBe("draw");
  });

  it("never draws when the limit is turned off (null)", () => {
    const after = playAll(start(null), walk);
    expect(after.movesSinceCapture).toBe(4);
    expect(after.status).toBe("playing");
  });

  it("a capture resets the counter", () => {
    const state = stateFrom(
      "tablut9",
      grid(9, [[2, 1, "A"], [2, 2, "D"], [6, 3, "A"], [7, 7, "K"]]),
      "attacker",
    );
    const after = playAll(state, [[[6, 3], [2, 3]]]);
    expect(pieceAt(after, 2, 2)).toBeNull();
    expect(after.movesSinceCapture).toBe(0);
  });
});

describe("encirclement", () => {
  // A ring of attackers around rows 3-5, cols 3-5, with one gap at (2,4).
  const ring: [number, number, "A"][] = [
    [2, 3, "A"], [2, 5, "A"],
    [6, 3, "A"], [6, 4, "A"], [6, 5, "A"],
    [3, 2, "A"], [4, 2, "A"], [5, 2, "A"],
    [3, 6, "A"], [4, 6, "A"], [5, 6, "A"],
  ];

  it("attackers win by closing the ring around all defenders", () => {
    const state = stateFrom(
      "tablut9",
      grid(9, [...ring, [1, 4, "A"], [4, 4, "K"], [4, 3, "D"]]),
      "attacker",
    );
    expect(playAll(state, [[[1, 4], [2, 4]]]).status).toBe("attackerWon");
  });

  it("is not encirclement if any defender is outside the ring", () => {
    const state = stateFrom(
      "tablut9",
      grid(9, [...ring, [1, 4, "A"], [4, 4, "K"], [4, 3, "D"], [7, 7, "D"]]),
      "attacker",
    );
    expect(playAll(state, [[[1, 4], [2, 4]]]).status).toBe("playing");
  });
});

describe("shieldwall (Copenhagen)", () => {
  it("captures a row of 2+ defenders on the edge", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [
        [10, 4, "D"], [10, 5, "D"],
        [9, 4, "A"], [9, 5, "A"],
        [10, 3, "A"], [7, 6, "A"],
        [5, 5, "K"],
      ]),
      "attacker",
    );
    const after = playAll(state, [[[7, 6], [10, 6]]]);
    expect(pieceAt(after, 10, 4)).toBeNull();
    expect(pieceAt(after, 10, 5)).toBeNull();
  });

  it("needs an enemy in front of every piece in the row", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [
        [10, 4, "D"], [10, 5, "D"],
        [9, 4, "A"],
        [10, 3, "A"], [7, 6, "A"],
        [5, 5, "K"],
      ]),
      "attacker",
    );
    const after = playAll(state, [[[7, 6], [10, 6]]]);
    expect(pieceAt(after, 10, 4)).toBe("defender");
    expect(pieceAt(after, 10, 5)).toBe("defender");
  });

  it("a corner can close one end", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [
        [10, 1, "D"], [10, 2, "D"],
        [9, 1, "A"], [9, 2, "A"],
        [7, 3, "A"],
        [5, 5, "K"],
      ]),
      "attacker",
    );
    const after = playAll(state, [[[7, 3], [10, 3]]]);
    expect(pieceAt(after, 10, 1)).toBeNull();
    expect(pieceAt(after, 10, 2)).toBeNull();
  });

  it("the king in the row is not captured, but his men are", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [
        [10, 4, "D"], [10, 5, "K"],
        [9, 4, "A"], [9, 5, "A"],
        [10, 3, "A"], [7, 6, "A"],
        [0, 5, "D"],
      ]),
      "attacker",
    );
    const after = playAll(state, [[[7, 6], [10, 6]]]);
    expect(pieceAt(after, 10, 4)).toBeNull();
    expect(pieceAt(after, 10, 5)).toBe("king");
  });

  it("Tablut has no shieldwall", () => {
    const state = stateFrom(
      "tablut9",
      grid(9, [
        [8, 4, "D"], [8, 5, "D"],
        [7, 4, "A"], [7, 5, "A"],
        [8, 3, "A"], [5, 6, "A"],
        [1, 1, "K"],
      ]),
      "attacker",
    );
    const after = playAll(state, [[[5, 6], [8, 6]]]);
    expect(pieceAt(after, 8, 4)).toBe("defender");
    expect(pieceAt(after, 8, 5)).toBe("defender");
  });
});

describe("edge fort (Copenhagen)", () => {
  // King on the bottom edge with an empty square beside him, walled in by defenders:
  //   row 9:  . . . . . D D . . . .
  //   row 10: . . . . D K . D . . .
  const fort: [number, number, "A" | "D" | "K"][] = [
    [10, 5, "K"], [10, 4, "D"], [9, 5, "D"], [9, 6, "D"],
    [2, 2, "A"], [3, 3, "A"],
  ];

  it("defenders win when they close an unbreakable fort around the king on the edge", () => {
    const state = stateFrom("copenhagen11", grid(11, [...fort, [5, 7, "D"]]), "defender");
    const after = playAll(state, [[[5, 7], [10, 7]]]);
    expect(after.status).toBe("defenderWon");
  });

  it("is not a fort if the wall has a hole", () => {
    const withHole = fort.filter(([r, c]) => !(r === 9 && c === 6));
    const state = stateFrom("copenhagen11", grid(11, [...withHole, [5, 7, "D"]]), "defender");
    expect(playAll(state, [[[5, 7], [10, 7]]]).status).toBe("playing");
  });

  it("is not a fort if the king cannot move", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [[10, 5, "K"], [10, 4, "D"], [10, 6, "D"], [9, 5, "D"], [2, 2, "A"]]),
      "defender",
    );
    expect(isEdgeFort(state.board, VARIANTS.copenhagen11)).toBe(false);
  });

  it("is not a fort if an attacker touches the inside", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [[10, 5, "K"], [10, 4, "D"], [9, 5, "D"], [9, 6, "D"], [10, 7, "A"]]),
      "defender",
    );
    expect(isEdgeFort(state.board, VARIANTS.copenhagen11)).toBe(false);
  });
});
