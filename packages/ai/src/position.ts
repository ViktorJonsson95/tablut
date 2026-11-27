import { findCaptures, isEscapeSquare, legalMoves } from "@tafl/engine";
import type { GameState, Move, Side, Square, VariantConfig, VariantId } from "@tafl/engine";

// A lightweight position for the search.
// The engine's applyMove is made for real games: it copies the whole history and checks every
// end-of-game rule. The search plays hundreds of thousands of moves, so here we only keep
// the board and whose turn it is, and only check the two ways a game usually ends:
// the king is captured or the king escapes.

export type Node = {
  readonly board: readonly Square[];
  readonly turn: Side;
};

export type MoveResult = {
  node: Node;
  kingCaptured: boolean;
  kingEscaped: boolean;
  captures: number;
};

const EMPTY: never[] = [];

/** Legal moves in a search node, using the engine's move rules. */
export function movesIn(node: Node, variantId: VariantId): Move[] {
  // legalMoves needs a GameState; the fields it doesn't read get cheap dummy values.
  const state: GameState = {
    variant: variantId,
    options: { noCaptureDrawLimit: null },
    board: node.board,
    turn: node.turn,
    history: EMPTY,
    positions: EMPTY,
    movesSinceCapture: 0,
    status: "playing",
  };
  return legalMoves(state);
}

/** Play a move in a search node (no legality check: moves come from movesIn). */
export function play(node: Node, move: Move, variant: VariantConfig): MoveResult {
  const board = node.board.slice();
  const piece = board[move.from] ?? null;
  board[move.to] = piece;
  board[move.from] = null;

  let kingCaptured = false;
  let captures = 0;
  for (const index of findCaptures(board, move.to, variant)) {
    if (board[index] === "king") kingCaptured = true;
    else {
      board[index] = null;
      captures++;
    }
  }

  return {
    node: { board, turn: node.turn === "attacker" ? "defender" : "attacker" },
    kingCaptured,
    kingEscaped: piece === "king" && isEscapeSquare(move.to, variant),
    captures,
  };
}
