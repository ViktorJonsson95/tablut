import type { GameState, Move, Square } from "./types";
import { getVariant } from "./variants";
import { positionKey } from "./board";
import { isLegalMove } from "./moves";
import { findCaptures } from "./captures";
import { detectOutcome } from "./outcome";

/**
 * Play one move and return the NEW game state. The old state is never changed.
 * Throws if the move is illegal, so the server can trust every state it stores.
 */
export function applyMove(state: GameState, move: Move): GameState {
  if (!isLegalMove(state, move)) {
    throw new Error(`Illegal move from ${move.from} to ${move.to}`);
  }

  const variant = getVariant(state.variant);

  // 1. Copy the board and move the piece. slice() makes a new array,
  //    so the previous state's board stays untouched.
  const board: Square[] = state.board.slice();
  board[move.to] = board[move.from] ?? null;
  board[move.from] = null;

  // 2. Remove captured pieces. A captured king stays on the board so the
  //    final position can be shown; the game simply ends.
  const captured = findCaptures(board, move.to, variant);
  let kingCaptured = false;
  for (const index of captured) {
    if (board[index] === "king") kingCaptured = true;
    else board[index] = null;
  }

  // 3. Switch turn, record the move and the new position, update the capture counter.
  const turn = state.turn === "attacker" ? "defender" : "attacker";
  const next: GameState = {
    ...state,
    board,
    turn,
    history: [...state.history, move],
    positions: [...state.positions, positionKey(board, turn)],
    movesSinceCapture: captured.length > 0 ? 0 : state.movesSinceCapture + 1,
  };

  // 4. Check whether the game is over.
  return { ...next, status: detectOutcome(next, variant, move.to, kingCaptured) };
}
