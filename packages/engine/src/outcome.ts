import type { GameState, GameStatus, Side, SquareIndex, VariantConfig } from "./types";
import { isCorner, isEdge } from "./board";
import { legalMoves } from "./moves";
import { isEdgeFort, isEncircled } from "./fort";

// End-of-game detection. See docs/RULES.md, sections 2.7–2.10 and 3.4.

/** Has the king reached a winning square for this variant? */
export function isEscapeSquare(index: SquareIndex, variant: VariantConfig): boolean {
  return variant.kingEscape === "corner"
    ? isCorner(index, variant.size)
    : isEdge(index, variant.size);
}

const winnerStatus = (side: Side): GameStatus => (side === "attacker" ? "attackerWon" : "defenderWon");

/** How many times the most recent position has occurred (it is the last key in `positions`). */
function timesCurrentPositionOccurred(state: GameState): number {
  const current = state.positions[state.positions.length - 1];
  return state.positions.filter((key) => key === current).length;
}

/**
 * Work out the status after a move.
 * `state` is the new state (pieces moved, captures removed, turn switched, position recorded).
 * The checks run in a fixed order: the first one that matches decides the result.
 */
export function detectOutcome(
  state: GameState,
  variant: VariantConfig,
  movedTo: SquareIndex,
  kingCaptured: boolean,
): GameStatus {
  // The player who just moved is the one whose turn it is NOT.
  const mover: Side = state.turn === "attacker" ? "defender" : "attacker";

  // 1. The king was captured.
  if (kingCaptured) return "attackerWon";

  // 2. The king escaped.
  if (state.board[movedTo] === "king" && isEscapeSquare(movedTo, variant)) {
    return "defenderWon";
  }

  // 3. The defenders built an unbreakable edge fort (Copenhagen).
  if (mover === "defender" && variant.edgeFort && isEdgeFort(state.board, variant)) {
    return "defenderWon";
  }

  // 4. The attackers enclosed all defenders.
  if (mover === "attacker" && isEncircled(state.board, variant)) {
    return "attackerWon";
  }

  // 5. The next player cannot move, so they lose (RULES.md 2.8).
  if (legalMoves(state).length === 0) return winnerStatus(mover);

  // 6. The same position occurred for the third time (RULES.md 2.9).
  if (timesCurrentPositionOccurred(state) >= 3) {
    return variant.repetition === "draw" ? "draw" : "attackerWon";
  }

  // 7. Too many moves without a capture (RULES.md 2.10).
  const limit = state.options.noCaptureDrawLimit;
  if (limit !== null && state.movesSinceCapture >= limit) return "draw";

  return "playing";
}
