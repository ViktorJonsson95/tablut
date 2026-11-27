import type { GameState, Move, Piece, Side, SquareIndex, VariantConfig } from "./types";
import { DIRECTIONS, isCorner, isOnBoard, isThrone, toCoord, toIndex } from "./board";
import { getVariant } from "./variants";

// Legal move generation. See docs/RULES.md, sections 2.3 and 2.4.
// This file only answers "where may a piece go?". Captures and win/loss are handled elsewhere.

/** Which side a piece belongs to. The king fights for the defenders. */
export function sideOf(piece: Piece): Side {
  return piece === "attacker" ? "attacker" : "defender";
}

/**
 * Restricted squares: only the king may stop on them.
 * The throne is always restricted; corners only in variants where the king escapes to a corner.
 */
export function isRestricted(index: SquareIndex, variant: VariantConfig): boolean {
  if (isThrone(index, variant.size)) return true;
  return variant.kingEscape === "corner" && isCorner(index, variant.size);
}

/** All legal moves for the piece standing on `from`. */
export function legalMovesFrom(state: GameState, from: SquareIndex): Move[] {
  if (state.status !== "playing") return [];

  const piece = state.board[from];
  if (!piece || sideOf(piece) !== state.turn) return [];

  const variant = getVariant(state.variant);
  const { size } = variant;
  const start = toCoord(from, size);
  const moves: Move[] = [];

  for (const dir of DIRECTIONS) {
    // Walk square by square in this direction, like a rook in chess.
    let row = start.row + dir.row;
    let col = start.col + dir.col;

    while (isOnBoard({ row, col }, size)) {
      const to = toIndex({ row, col }, size);

      // Rule 1: pieces can't jump, so an occupied square ends this direction.
      if (state.board[to] !== null) break;

      // Rule 2: restricted squares (throne, and corners in corner-escape variants).
      if (isRestricted(to, variant) && piece !== "king") {
        // A non-king piece may never stop here.
        // It may only continue past an empty throne, and only if the variant allows it.
        const canPass = isThrone(to, size) && variant.canPassThroughThrone;
        if (!canPass) break;
      } else {
        // Rule 3: an ordinary empty square (or a restricted square for the king) is a valid target.
        moves.push({ from, to });
      }

      row += dir.row;
      col += dir.col;
    }
  }

  return moves;
}

/** All legal moves for the side whose turn it is. */
export function legalMoves(state: GameState): Move[] {
  const moves: Move[] = [];
  state.board.forEach((_square, index) => {
    moves.push(...legalMovesFrom(state, index));
  });
  return moves;
}

/**
 * Is this exact move legal right now?
 * The server uses this to validate every move a client sends.
 */
export function isLegalMove(state: GameState, move: Move): boolean {
  return legalMovesFrom(state, move.from).some((legal) => legal.to === move.to);
}
