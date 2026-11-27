import { createGameFromBoard, toIndex } from "../src/index";
import type { GameOptions, GameState, Square, VariantId } from "../src/types";

// Shared test helpers.

/** Build a game state from a hand-drawn board, so each test shows exactly the position it checks. */
export function stateFrom(
  variant: VariantId,
  rows: string[],
  turn: GameState["turn"],
  options: Partial<GameOptions> = {},
): GameState {
  const chars: Record<string, Square> = { ".": null, A: "attacker", D: "defender", K: "king" };
  const board = rows.join("").split("").map((c) => chars[c] ?? null);
  return createGameFromBoard(variant, board, turn, options);
}

/** Square index from row/col on a given board size. */
export const sq = (row: number, col: number, size: number) => toIndex({ row, col }, size);

type Placement = [row: number, col: number, piece: "A" | "D" | "K"];

/** Draw an empty board of `size` and place pieces on it. Returns rows usable with stateFrom. */
export function grid(size: number, pieces: Placement[]): string[] {
  const rows = Array.from({ length: size }, () => Array<string>(size).fill("."));
  for (const [row, col, piece] of pieces) {
    const line = rows[row];
    if (!line) throw new Error(`Row ${row} is off a ${size}x${size} board`);
    line[col] = piece;
  }
  return rows.map((line) => line.join(""));
}
