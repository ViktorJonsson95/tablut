import type { Side, Square, SquareIndex, VariantConfig } from "./types";
import { isCorner, isEdge, isOnBoard, isThrone, neighbors, toCoord, toIndex } from "./board";
import { sideOf } from "./moves";

// Capture rules. See docs/RULES.md, sections 2.5, 2.6 and 3.
// Not yet implemented (later steps): shieldwall, edge fort, encirclement.

/**
 * Does the square `anvil` act as an enemy against a piece of side `victim`?
 * "Anvil" = the square on the far side of the victim, opposite the piece that just moved (the "hammer").
 */
function isHostileTo(
  board: readonly Square[],
  anvil: SquareIndex,
  victim: Side,
  variant: VariantConfig,
): boolean {
  const { size } = variant;
  const occupant = board[anvil] ?? null;

  // The throne can be hostile on its own (RULES.md 2.6).
  if (isThrone(anvil, size)) {
    const rule = variant.throneHostileTo[victim];
    if (rule === "always") return true;
    if (rule === "whenEmpty" && occupant === null) return true;
  }

  // Corners are hostile to everyone in corner-escape variants.
  if (occupant === null) {
    return variant.cornersHostile && isCorner(anvil, size);
  }

  // An enemy piece on the anvil square. An unarmed king can't help capture.
  if (sideOf(occupant) === victim) return false;
  if (occupant === "king" && !variant.kingArmed) return false;
  return true;
}

/** The square one step further in the same direction, or null if that is off the board. */
function stepBeyond(from: SquareIndex, over: SquareIndex, size: number): SquareIndex | null {
  const a = toCoord(from, size);
  const b = toCoord(over, size);
  const next = { row: b.row + (b.row - a.row), col: b.col + (b.col - a.col) };
  return isOnBoard(next, size) ? toIndex(next, size) : null;
}

/**
 * Is the king on `kingAt` captured?
 * Only called when an attacker has just moved next to the king.
 */
function isKingCaptured(
  board: readonly Square[],
  kingAt: SquareIndex,
  hammer: SquareIndex,
  variant: VariantConfig,
): boolean {
  const { size } = variant;

  if (isEdge(kingAt, size) && !variant.kingCapturableOnEdge) return false;

  // A side of the king is "closed" if an attacker stands there, or it's the (empty) throne.
  const closed = (index: SquareIndex) => board[index] === "attacker" || isThrone(index, size);

  // Four-sided capture: all four neighbours must be on the board and closed.
  const surrounded = () => {
    const sides = neighbors(kingAt, size);
    return sides.length === 4 && sides.every(closed);
  };

  if (variant.kingCapture === "surround") return surrounded();

  // "sandwichAwayFromThrone": on or next to the throne the king must be surrounded...
  const nearThrone = isThrone(kingAt, size) || neighbors(kingAt, size).some((n) => isThrone(n, size));
  if (nearThrone) return surrounded();

  // ...elsewhere he is captured like an ordinary piece, between the hammer and a hostile anvil.
  const anvil = stepBeyond(hammer, kingAt, size);
  return anvil !== null && isHostileTo(board, anvil, "defender", variant);
}

/**
 * Shieldwall (Copenhagen, RULES.md 3.4): a row of 2+ enemy pieces along the board edge,
 * each with one of the mover's pieces directly in front of it (towards the middle),
 * bracketed at both ends by the mover's pieces or a corner. The move must close a bracket.
 * The king can be in the row (he is not captured) or be a bracket.
 */
function findShieldwallCaptures(
  board: readonly Square[],
  landedOn: SquareIndex,
  mover: Side,
  variant: VariantConfig,
): SquareIndex[] {
  const { size } = variant;
  if (!isEdge(landedOn, size) || isCorner(landedOn, size)) return [];

  const { row, col } = toCoord(landedOn, size);
  const last = size - 1;

  // Which way is "inward" from this edge, and which two directions run along it?
  const inward =
    row === 0 ? { row: 1, col: 0 } :
    row === last ? { row: -1, col: 0 } :
    col === 0 ? { row: 0, col: 1 } :
    { row: 0, col: -1 };
  const along = inward.row === 0
    ? [{ row: -1, col: 0 }, { row: 1, col: 0 }]
    : [{ row: 0, col: -1 }, { row: 0, col: 1 }];

  const isMoversPiece = (square: Square) =>
    square !== null && sideOf(square) === mover && (square !== "king" || variant.kingArmed);

  const captured: SquareIndex[] = [];

  for (const dir of along) {
    const rowOfEnemies: SquareIndex[] = [];
    let r = row + dir.row;
    let c = col + dir.col;

    // Walk along the edge while there are enemy pieces with a mover's piece in front.
    while (isOnBoard({ row: r, col: c }, size)) {
      const index = toIndex({ row: r, col: c }, size);
      const square = board[index] ?? null;
      if (square === null || sideOf(square) === mover) break;

      const front = board[toIndex({ row: r + inward.row, col: c + inward.col }, size)] ?? null;
      if (!isMoversPiece(front)) {
        rowOfEnemies.length = 0; // an unguarded piece breaks the wall
        break;
      }
      rowOfEnemies.push(index);
      r += dir.row;
      c += dir.col;
    }

    if (rowOfEnemies.length < 2) continue;

    // The far end must be closed by the mover's piece or a hostile corner.
    if (!isOnBoard({ row: r, col: c }, size)) continue;
    const endIndex = toIndex({ row: r, col: c }, size);
    const end = board[endIndex] ?? null;
    const closedByCorner = end === null && variant.cornersHostile && isCorner(endIndex, size);
    if (!isMoversPiece(end) && !closedByCorner) continue;

    // Everyone in the row is captured, except the king.
    captured.push(...rowOfEnemies.filter((index) => board[index] !== "king"));
  }

  return captured;
}

/**
 * Which pieces are captured by the piece that just landed on `landedOn`?
 * `board` is the board AFTER the move, before any captured pieces are removed.
 * Returns the indexes of the captured pieces (the king is included if captured).
 */
export function findCaptures(
  board: readonly Square[],
  landedOn: SquareIndex,
  variant: VariantConfig,
): SquareIndex[] {
  const hammer = board[landedOn];
  if (!hammer) return [];
  if (hammer === "king" && !variant.kingArmed) return [];

  const { size } = variant;
  const mover = sideOf(hammer);
  const captured: SquareIndex[] = [];

  for (const victimAt of neighbors(landedOn, size)) {
    const victim = board[victimAt];
    if (!victim || sideOf(victim) === mover) continue;

    if (victim === "king") {
      if (isKingCaptured(board, victimAt, landedOn, variant)) captured.push(victimAt);
      continue;
    }

    const anvil = stepBeyond(landedOn, victimAt, size);
    if (anvil !== null && isHostileTo(board, anvil, sideOf(victim), variant)) {
      captured.push(victimAt);
    }
  }

  if (variant.shieldWall) {
    captured.push(...findShieldwallCaptures(board, landedOn, mover, variant));
  }

  // A piece could be found by both rules; a Set removes duplicates.
  return [...new Set(captured)];
}
