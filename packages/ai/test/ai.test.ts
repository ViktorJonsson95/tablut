import { describe, expect, it } from "vitest";
import { applyMove, createGame, createGameFromBoard, isLegalMove, toIndex, VARIANTS } from "@tafl/engine";
import type { GameState, Side, Square, VariantId } from "@tafl/engine";
import { chooseMove, evaluate, searchBestMove } from "../src/index";

type Placement = [row: number, col: number, piece: "A" | "D" | "K"];
const PIECES = { A: "attacker", D: "defender", K: "king" } as const;

function position(variant: VariantId, pieces: Placement[], turn: Side): GameState {
  const { size } = VARIANTS[variant];
  const board: Square[] = Array(size * size).fill(null);
  for (const [row, col, piece] of pieces) board[toIndex({ row, col }, size)] = PIECES[piece];
  return createGameFromBoard(variant, board, turn);
}

const sq = (row: number, col: number, size: number) => toIndex({ row, col }, size);

// Fixed depth and plenty of time, so the tests don't depend on how fast the machine is.
const DEPTH_2 = { timeMs: 60_000, maxDepth: 2 };

describe("every level plays legal moves", () => {
  for (const variant of Object.values(VARIANTS)) {
    it(`${variant.id}: easy and a short search both return legal moves`, () => {
      const game = createGame(variant.id);
      expect(isLegalMove(game, chooseMove(game, "easy"))).toBe(true);
      expect(isLegalMove(game, chooseMove(game, { timeMs: 100, maxDepth: 2 }))).toBe(true);
    });
  }

  it("can play a whole game against itself without errors", () => {
    let game = createGame("tablut9", { noCaptureDrawLimit: 60 });
    let turns = 0;
    while (game.status === "playing" && turns < 200) {
      game = applyMove(game, chooseMove(game, "easy"));
      turns++;
    }
    expect(game.status).not.toBe("playing");
  });
});

describe("finds wins", () => {
  it("the king escapes when he can", () => {
    const state = position("tablut9", [[3, 3, "K"], [8, 8, "A"], [6, 6, "A"]], "defender");
    const move = chooseMove(state, DEPTH_2);
    expect(applyMove(state, move).status).toBe("defenderWon");
  });

  it("the attackers capture the king when they can", () => {
    const state = position("tablut9", [[2, 2, "K"], [2, 1, "A"], [6, 3, "A"], [8, 8, "D"]], "attacker");
    const move = chooseMove(state, DEPTH_2);
    expect(applyMove(state, move).status).toBe("attackerWon");
  });

  it("easy also takes an instant win", () => {
    const state = position("tablut9", [[3, 3, "K"], [8, 8, "A"], [6, 6, "A"]], "defender");
    expect(applyMove(state, chooseMove(state, "easy")).status).toBe("defenderWon");
  });
});

describe("defends", () => {
  it("the attackers block a king that would escape next move", () => {
    // The king on (4,2) has exactly one free line to the edge: left, to (4,0).
    // Up, down and right are blocked. The attackers must close that line or lose.
    const state = position(
      "tablut9",
      [[4, 2, "K"], [2, 2, "A"], [6, 2, "A"], [4, 6, "A"], [2, 0, "A"], [7, 7, "D"]],
      "attacker",
    );
    const move = chooseMove(state, DEPTH_2);
    const after = applyMove(state, move);
    // Whatever the defenders answer, the king must not be able to escape right away.
    // The defenders' best answer (which would take an instant win) must not win.
    expect(after.status).toBe("playing");
    const answer = chooseMove(after, { timeMs: 60_000, maxDepth: 1 });
    expect(applyMove(after, answer).status).not.toBe("defenderWon");
  });
});

describe("evaluation", () => {
  it("prefers more attackers for the attackers", () => {
    const variant = VARIANTS.copenhagen11;
    const base = position("copenhagen11", [[5, 5, "K"], [0, 3, "A"], [3, 0, "D"]], "attacker");
    const more = position("copenhagen11", [[5, 5, "K"], [0, 3, "A"], [0, 7, "A"], [3, 0, "D"]], "attacker");
    expect(evaluate(more.board, variant)).toBeGreaterThan(evaluate(base.board, variant));
  });

  it("a king with an open line to an escape square is bad for the attackers", () => {
    const variant = VARIANTS.tablut9;
    const blocked = position("tablut9", [[4, 4, "K"], [4, 3, "A"], [4, 5, "A"], [3, 4, "A"], [5, 4, "A"]], "attacker");
    const open = position("tablut9", [[4, 4, "K"], [4, 5, "A"], [3, 4, "A"], [5, 4, "A"]], "attacker");
    expect(evaluate(open.board, variant)).toBeLessThan(evaluate(blocked.board, variant));
  });
});

describe("search", () => {
  it("reports how deep it searched", () => {
    const game = createGame("tablut9");
    const result = searchBestMove(game, DEPTH_2);
    expect(result.depth).toBe(2);
    expect(result.nodes).toBeGreaterThan(0);
  });

  it("respects the time limit on the big board", () => {
    const game = createGame("copenhagen13");
    const start = Date.now();
    searchBestMove(game, { timeMs: 300, maxDepth: 10 });
    // Depth 1 always finishes; after that the clock stops the search. Allow some slack.
    expect(Date.now() - start).toBeLessThan(3000);
  });

  it("moves one of its own pieces", () => {
    const game = createGame("copenhagen11");
    const move = chooseMove(game, DEPTH_2);
    expect(game.board[move.from]).toBe("attacker");
    expect(move.to).not.toBe(sq(5, 5, 11));
  });
});
