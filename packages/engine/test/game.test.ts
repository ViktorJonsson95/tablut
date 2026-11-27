import { describe, expect, it } from "vitest";
import { applyMove, createGame, legalMoves } from "../src/index";
import type { GameState, VariantId } from "../src/types";
import { grid, sq, stateFrom } from "./helpers";

// Each test sets up a small position and plays ONE move with applyMove.
// Pieces are placed as [row, col, piece]; "A" attacker, "D" defender, "K" king.

const SIZE: Record<VariantId, number> = { tablut9: 9, copenhagen11: 11, copenhagen13: 13 };

/** Play a move given as [row, col] -> [row, col]. */
function play(state: GameState, from: [number, number], to: [number, number]): GameState {
  const size = SIZE[state.variant];
  return applyMove(state, { from: sq(from[0], from[1], size), to: sq(to[0], to[1], size) });
}

/** What stands on [row, col] in a state. */
function pieceAt(state: GameState, row: number, col: number) {
  return state.board[sq(row, col, SIZE[state.variant])];
}

describe("applyMove basics", () => {
  it("moves the piece, switches turn and records the move", () => {
    const game = createGame("tablut9");
    const next = play(game, [0, 3], [2, 3]);
    expect(pieceAt(next, 0, 3)).toBeNull();
    expect(pieceAt(next, 2, 3)).toBe("attacker");
    expect(next.turn).toBe("defender");
    expect(next.history).toEqual([{ from: sq(0, 3, 9), to: sq(2, 3, 9) }]);
  });

  it("never changes the old state", () => {
    const game = createGame("tablut9");
    const boardBefore = game.board.slice();
    play(game, [0, 3], [2, 3]);
    expect(game.board).toEqual(boardBefore);
    expect(game.turn).toBe("attacker");
    expect(game.history).toEqual([]);
  });

  it("throws on an illegal move", () => {
    const game = createGame("tablut9");
    expect(() => play(game, [0, 3], [1, 2])).toThrow(/Illegal move/); // diagonal
    expect(() => play(game, [2, 4], [2, 0])).toThrow(/Illegal move/); // defender on the attackers' turn
  });
});

describe("ordinary captures", () => {
  it("captures a piece sandwiched between two enemies", () => {
    const state = stateFrom("tablut9", grid(9, [[2, 1, "A"], [2, 2, "D"], [6, 3, "A"], [7, 7, "K"]]), "attacker");
    const next = play(state, [6, 3], [2, 3]);
    expect(pieceAt(next, 2, 2)).toBeNull();
  });

  it("does not capture a piece that moves in between two enemies itself", () => {
    const state = stateFrom("tablut9", grid(9, [[2, 1, "A"], [2, 3, "A"], [5, 2, "D"], [7, 7, "K"]]), "defender");
    const next = play(state, [5, 2], [2, 2]);
    expect(pieceAt(next, 2, 2)).toBe("defender");
  });

  it("can capture in several directions with one move", () => {
    const state = stateFrom(
      "tablut9",
      grid(9, [[0, 3, "A"], [1, 3, "D"], [3, 3, "D"], [4, 3, "A"], [2, 7, "A"], [7, 7, "K"]]),
      "attacker",
    );
    const next = play(state, [2, 7], [2, 3]);
    expect(pieceAt(next, 1, 3)).toBeNull();
    expect(pieceAt(next, 3, 3)).toBeNull();
  });

  it("the armed king can be one of the two capturing pieces", () => {
    const state = stateFrom("tablut9", grid(9, [[2, 1, "K"], [2, 2, "A"], [6, 3, "D"], [8, 8, "A"]]), "defender");
    const next = play(state, [6, 3], [2, 3]);
    expect(pieceAt(next, 2, 2)).toBeNull();
  });

  it("the board edge does not help capture", () => {
    const state = stateFrom("tablut9", grid(9, [[0, 3, "D"], [6, 3, "A"], [7, 7, "K"]]), "attacker");
    const next = play(state, [6, 3], [1, 3]);
    expect(pieceAt(next, 0, 3)).toBe("defender");
  });
});

describe("hostile squares", () => {
  it("the empty throne captures attackers", () => {
    const state = stateFrom("tablut9", grid(9, [[4, 3, "A"], [7, 2, "D"], [1, 7, "K"], [8, 8, "A"]]), "defender");
    const next = play(state, [7, 2], [4, 2]);
    expect(pieceAt(next, 4, 3)).toBeNull();
  });

  it("the empty throne captures defenders", () => {
    const state = stateFrom("tablut9", grid(9, [[4, 5, "D"], [7, 6, "A"], [1, 1, "K"]]), "attacker");
    const next = play(state, [7, 6], [4, 6]);
    expect(pieceAt(next, 4, 5)).toBeNull();
  });

  it("the throne with the king on it does NOT capture defenders", () => {
    const state = stateFrom("tablut9", grid(9, [[4, 4, "K"], [4, 5, "D"], [7, 6, "A"]]), "attacker");
    const next = play(state, [7, 6], [4, 6]);
    expect(pieceAt(next, 4, 5)).toBe("defender");
  });

  it("the throne is always hostile to attackers, even with the king on it", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [[5, 5, "K"], [5, 4, "A"], [8, 3, "D"], [0, 3, "A"]]),
      "defender",
    );
    const next = play(state, [8, 3], [5, 3]);
    expect(pieceAt(next, 5, 4)).toBeNull();
  });

  it("Copenhagen: corners help capture", () => {
    const state = stateFrom("copenhagen11", grid(11, [[0, 1, "A"], [5, 2, "D"], [5, 5, "K"], [9, 9, "A"]]), "defender");
    const next = play(state, [5, 2], [0, 2]);
    expect(pieceAt(next, 0, 1)).toBeNull();
  });

  it("Tablut: corners are ordinary squares and don't help capture", () => {
    const state = stateFrom("tablut9", grid(9, [[0, 1, "A"], [6, 2, "D"], [4, 4, "K"], [8, 8, "A"]]), "defender");
    const next = play(state, [6, 2], [0, 2]);
    expect(pieceAt(next, 0, 1)).toBe("attacker");
  });
});

describe("capturing the king: Tablut (sandwich away from the throne)", () => {
  it("two attackers capture the king away from the throne, and the king stays on the board", () => {
    const state = stateFrom("tablut9", grid(9, [[2, 2, "K"], [2, 1, "A"], [6, 3, "A"], [8, 8, "D"]]), "attacker");
    const next = play(state, [6, 3], [2, 3]);
    expect(next.status).toBe("attackerWon");
    expect(pieceAt(next, 2, 2)).toBe("king");
  });

  it("next to the throne, three attackers + the throne are needed", () => {
    const state = stateFrom(
      "tablut9",
      grid(9, [[3, 4, "K"], [2, 4, "A"], [3, 3, "A"], [7, 5, "A"], [8, 8, "D"]]),
      "attacker",
    );
    expect(play(state, [7, 5], [3, 5]).status).toBe("attackerWon");

    // Only two attackers + throne: not enough.
    const twoOnly = stateFrom("tablut9", grid(9, [[3, 4, "K"], [2, 4, "A"], [7, 5, "A"], [8, 8, "D"]]), "attacker");
    expect(play(twoOnly, [7, 5], [3, 5]).status).toBe("playing");
  });

  it("on the throne, four attackers are needed", () => {
    const three = stateFrom(
      "tablut9",
      grid(9, [[4, 4, "K"], [3, 4, "A"], [4, 3, "A"], [7, 5, "A"], [8, 8, "D"]]),
      "attacker",
    );
    expect(play(three, [7, 5], [4, 5]).status).toBe("playing");

    const four = stateFrom(
      "tablut9",
      grid(9, [[4, 4, "K"], [3, 4, "A"], [4, 3, "A"], [5, 4, "A"], [7, 5, "A"], [8, 8, "D"]]),
      "attacker",
    );
    expect(play(four, [7, 5], [4, 5]).status).toBe("attackerWon");
  });
});

describe("capturing the king: Copenhagen (surround)", () => {
  it("four attackers capture the king", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [[2, 2, "K"], [1, 2, "A"], [3, 2, "A"], [2, 1, "A"], [8, 3, "A"], [9, 9, "D"]]),
      "attacker",
    );
    expect(play(state, [8, 3], [2, 3]).status).toBe("attackerWon");
  });

  it("two attackers are not enough", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [[2, 2, "K"], [2, 1, "A"], [8, 3, "A"], [9, 9, "D"]]),
      "attacker",
    );
    expect(play(state, [8, 3], [2, 3]).status).toBe("playing");
  });

  it("three attackers + the throne capture the king", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [[4, 5, "K"], [3, 5, "A"], [4, 4, "A"], [8, 6, "A"], [9, 9, "D"]]),
      "attacker",
    );
    expect(play(state, [8, 6], [4, 6]).status).toBe("attackerWon");
  });

  it("the king can't be captured on the edge", () => {
    const state = stateFrom(
      "copenhagen11",
      grid(11, [[0, 5, "K"], [0, 4, "A"], [1, 5, "A"], [8, 6, "A"], [9, 9, "D"]]),
      "attacker",
    );
    expect(play(state, [8, 6], [0, 6]).status).toBe("playing");
  });

  it("works the same on 13x13", () => {
    const state = stateFrom(
      "copenhagen13",
      grid(13, [[2, 2, "K"], [1, 2, "A"], [3, 2, "A"], [2, 1, "A"], [10, 3, "A"], [11, 11, "D"]]),
      "attacker",
    );
    expect(play(state, [10, 3], [2, 3]).status).toBe("attackerWon");
  });
});

describe("king escape", () => {
  it("Tablut: the king wins on any edge square", () => {
    const state = stateFrom("tablut9", grid(9, [[3, 3, "K"], [8, 8, "A"]]), "defender");
    expect(play(state, [3, 3], [0, 3]).status).toBe("defenderWon");
  });

  it("Copenhagen: an edge square is not enough, a corner wins", () => {
    const state = stateFrom("copenhagen11", grid(11, [[3, 3, "K"], [5, 5, "A"], [9, 9, "A"]]), "defender");
    expect(play(state, [3, 3], [0, 3]).status).toBe("playing");

    const nearCorner = stateFrom("copenhagen11", grid(11, [[3, 0, "K"], [5, 5, "A"]]), "defender");
    expect(play(nearCorner, [3, 0], [0, 0]).status).toBe("defenderWon");
  });
});

describe("no legal moves", () => {
  it("a player who cannot move loses", () => {
    // The lone king is stuck in the corner after the attacker closes it in.
    const state = stateFrom("tablut9", grid(9, [[0, 0, "K"], [1, 0, "A"], [5, 1, "A"]]), "attacker");
    const next = play(state, [5, 1], [0, 1]);
    expect(legalMoves({ ...next, status: "playing" })).toEqual([]);
    expect(next.status).toBe("attackerWon");
  });

  it("finished games accept no more moves", () => {
    const state = stateFrom("tablut9", grid(9, [[3, 3, "K"], [8, 8, "A"]]), "defender");
    const won = play(state, [3, 3], [0, 3]);
    expect(() => play(won, [8, 8], [8, 7])).toThrow(/Illegal move/);
  });
});
