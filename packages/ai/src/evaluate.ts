import { DIRECTIONS, isEscapeSquare, isOnBoard, neighbors, toCoord, toIndex } from "@tafl/engine";
import type { Square, SquareIndex, VariantConfig } from "@tafl/engine";

// How good is a position? Positive numbers are good for the attackers, negative for the defenders.
// The search only uses this at the end of its look-ahead, so it doesn't have to be perfect,
// just roughly point in the right direction.

/** Weights for each part of the evaluation. Tweak these to change how the AI plays. */
export const WEIGHTS = {
  attacker: 100, // each attacker on the board
  defender: 200, // each defender (they are fewer, so each one is worth more)
  kingDistance: 15, // per step the king is away from his nearest escape square
  openEscapeLine: 300, // per free straight line from the king to an escape square
  attackerNextToKing: 50, // per attacker standing next to the king
};

/** Squares the king can reach in one move that win the game. */
export function openEscapeLines(board: readonly Square[], kingAt: SquareIndex, variant: VariantConfig): number {
  const { size } = variant;
  const start = toCoord(kingAt, size);
  let open = 0;

  for (const dir of DIRECTIONS) {
    let row = start.row + dir.row;
    let col = start.col + dir.col;
    while (isOnBoard({ row, col }, size)) {
      const index = toIndex({ row, col }, size);
      if (board[index] !== null) break;
      if (isEscapeSquare(index, variant)) {
        open++;
        break;
      }
      row += dir.row;
      col += dir.col;
    }
  }
  return open;
}

/** Steps (rows + columns) from the king to the nearest escape square. */
function kingDistance(kingAt: SquareIndex, variant: VariantConfig): number {
  const { size } = variant;
  const { row, col } = toCoord(kingAt, size);
  const last = size - 1;

  if (variant.kingEscape === "edge") {
    return Math.min(row, col, last - row, last - col);
  }
  // Nearest corner.
  return Math.min(row, last - row) + Math.min(col, last - col);
}

export function evaluate(board: readonly Square[], variant: VariantConfig): number {
  let attackers = 0;
  let defenders = 0;
  let kingAt = -1;

  board.forEach((square, index) => {
    if (square === "attacker") attackers++;
    else if (square === "defender") defenders++;
    else if (square === "king") kingAt = index;
  });

  let score = attackers * WEIGHTS.attacker - defenders * WEIGHTS.defender;
  if (kingAt === -1) return score;

  score += kingDistance(kingAt, variant) * WEIGHTS.kingDistance;
  score -= openEscapeLines(board, kingAt, variant) * WEIGHTS.openEscapeLine;

  for (const n of neighbors(kingAt, variant.size)) {
    if (board[n] === "attacker") score += WEIGHTS.attackerNextToKing;
  }

  return score;
}
