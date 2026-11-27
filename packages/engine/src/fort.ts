import type { Square, SquareIndex, VariantConfig } from "./types";
import { isEdge, isOnBoard, neighbors, toCoord, toIndex } from "./board";

// Rules based on "flood fill": encirclement (RULES.md 2.7) and edge fort (RULES.md 3.4).
// Flood fill = start on some squares and keep spreading to neighbours that pass a test,
// like paint filling an area. See: https://en.wikipedia.org/wiki/Flood_fill

/**
 * Spread from `start` to every square reachable through squares where `canEnter` is true.
 * Returns all squares reached (including the start squares).
 */
export function floodFill(
  start: readonly SquareIndex[],
  size: number,
  canEnter: (index: SquareIndex) => boolean,
): Set<SquareIndex> {
  const reached = new Set<SquareIndex>(start);
  const queue = [...start];

  while (queue.length > 0) {
    const current = queue.pop()!;
    for (const next of neighbors(current, size)) {
      if (!reached.has(next) && canEnter(next)) {
        reached.add(next);
        queue.push(next);
      }
    }
  }
  return reached;
}

/**
 * Encirclement: have the attackers closed an unbroken ring around ALL defenders and the king?
 * We spread from every defender through anything that isn't an attacker.
 * If the spread ever reaches the board edge, the defenders are not enclosed.
 */
export function isEncircled(board: readonly Square[], variant: VariantConfig): boolean {
  const { size } = variant;
  const defenders: SquareIndex[] = [];
  board.forEach((square, index) => {
    if (square === "defender" || square === "king") defenders.push(index);
  });

  const reached = floodFill(defenders, size, (index) => board[index] !== "attacker");
  for (const index of reached) {
    if (isEdge(index, size)) return false;
  }
  return true;
}

/**
 * Edge fort (Copenhagen): the defenders win if the king sits on the edge inside a fort
 * that the attackers can't break.
 *
 * This is a STATIC check (see RULES.md, open questions): it looks at the position as it is,
 * and doesn't search for forts that could be broken after several moves.
 * 1. The king is on the edge and can move (has an empty neighbour).
 * 2. The fort's "inside" = empty squares reachable from the king. It touches no attackers.
 * 3. No wall defender can be captured: on each axis, at least one neighbour is off the board,
 *    another defender/king, or an inside square (attackers can never get there).
 */
export function isEdgeFort(board: readonly Square[], variant: VariantConfig): boolean {
  const { size } = variant;
  const kingAt = board.indexOf("king");
  if (kingAt === -1 || !isEdge(kingAt, size)) return false;

  const kingNeighbors = neighbors(kingAt, size);
  if (!kingNeighbors.some((n) => board[n] === null)) return false;

  // 2. The inside of the fort, and the pieces that touch it.
  const inside = floodFill([kingAt], size, (index) => board[index] === null);
  const wall = new Set<SquareIndex>();
  for (const square of inside) {
    for (const n of neighbors(square, size)) {
      const piece = board[n];
      if (piece === "attacker") return false;
      if (piece === "defender") wall.add(n);
    }
  }

  // 3. Every wall piece must be safe on both axes.
  const isSafeSide = (row: number, col: number) => {
    if (!isOnBoard({ row, col }, size)) return true;
    const index = toIndex({ row, col }, size);
    const piece = board[index];
    return piece === "defender" || piece === "king" || inside.has(index);
  };

  for (const index of wall) {
    const { row, col } = toCoord(index, size);
    const verticalSafe = isSafeSide(row - 1, col) || isSafeSide(row + 1, col);
    const horizontalSafe = isSafeSide(row, col - 1) || isSafeSide(row, col + 1);
    if (!verticalSafe || !horizontalSafe) return false;
  }

  return true;
}
