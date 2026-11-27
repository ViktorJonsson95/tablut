import { applyMove, getVariant, legalMoves } from "@tafl/engine";
import type { GameState, Move } from "@tafl/engine";
import { searchBestMove } from "./search";
import type { SearchOptions } from "./search";
import { play } from "./position";

// Public API of the AI. The web app only calls chooseMove.

export type Level = "easy" | "medium" | "hard";

/** How long and how deep each level searches. */
export const LEVELS: Record<Exclude<Level, "easy">, SearchOptions> = {
  medium: { timeMs: 500, maxDepth: 3 },
  hard: { timeMs: 2000, maxDepth: 8 },
};

/**
 * Easy: no look-ahead. Takes a winning move if there is one, often grabs a capture,
 * otherwise plays a random move.
 */
function easyMove(state: GameState, random: () => number): Move {
  const moves = legalMoves(state);
  const pick = (list: Move[]) => list[Math.floor(random() * list.length)]!;

  const myWin = state.turn === "attacker" ? "attackerWon" : "defenderWon";
  const winning = moves.filter((move) => applyMove(state, move).status === myWin);
  if (winning.length > 0) return pick(winning);

  const variant = getVariant(state.variant);
  const captures = moves.filter((move) => play(state, move, variant).captures > 0);
  if (captures.length > 0 && random() < 0.7) return pick(captures);

  return pick(moves);
}

/** Pick a move for the side whose turn it is. */
export function chooseMove(
  state: GameState,
  level: Level | SearchOptions,
  random: () => number = Math.random,
): Move {
  if (state.status !== "playing") throw new Error("The game is over");
  if (level === "easy") return easyMove(state, random);
  const options = typeof level === "string" ? LEVELS[level] : level;
  return searchBestMove(state, options).move;
}

export { searchBestMove } from "./search";
export type { SearchOptions, SearchResult } from "./search";
export { evaluate, WEIGHTS } from "./evaluate";
