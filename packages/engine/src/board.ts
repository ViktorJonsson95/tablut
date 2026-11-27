import type {
  Coord,
  GameOptions,
  GameState,
  Piece,
  Side,
  Square,
  SquareIndex,
  VariantConfig,
  VariantId,
} from "./types";
import { getVariant } from "./variants";

// Helpers that let the rest of the code think in rows and columns,
// while the board itself is stored as a flat array.

export function toIndex(coord: Coord, size: number): SquareIndex {
  return coord.row * size + coord.col;
}

export function toCoord(index: SquareIndex, size: number): Coord {
  return { row: Math.floor(index / size), col: index % size };
}

export function isOnBoard(coord: Coord, size: number): boolean {
  return coord.row >= 0 && coord.row < size && coord.col >= 0 && coord.col < size;
}

/** Read the square at a coordinate. Returns null if the coordinate is off the board. */
export function at(state: GameState, coord: Coord): Square {
  const { size } = getVariant(state.variant);
  if (!isOnBoard(coord, size)) return null;
  return state.board[toIndex(coord, size)] ?? null;
}

/** The four directions a piece can move in: up, down, left, right. */
export const DIRECTIONS: readonly Coord[] = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 },
];

/**
 * Orthogonal neighbours of a square that are actually on the board.
 * We step with row/col (not index +/- 1), so a square on the right edge
 * never "wraps around" to the first square of the next row.
 */
export function neighbors(index: SquareIndex, size: number): SquareIndex[] {
  const { row, col } = toCoord(index, size);
  const result: SquareIndex[] = [];
  for (const dir of DIRECTIONS) {
    const next = { row: row + dir.row, col: col + dir.col };
    if (isOnBoard(next, size)) result.push(toIndex(next, size));
  }
  return result;
}

export function throneIndex(size: number): SquareIndex {
  const center = Math.floor(size / 2);
  return toIndex({ row: center, col: center }, size);
}

export function isThrone(index: SquareIndex, size: number): boolean {
  return index === throneIndex(size);
}

export function isCorner(index: SquareIndex, size: number): boolean {
  const { row, col } = toCoord(index, size);
  const last = size - 1;
  return (row === 0 || row === last) && (col === 0 || col === last);
}

export function isEdge(index: SquareIndex, size: number): boolean {
  const { row, col } = toCoord(index, size);
  const last = size - 1;
  return row === 0 || row === last || col === 0 || col === last;
}

const LAYOUT_CHARS: Readonly<Record<string, Square>> = {
  ".": null,
  A: "attacker",
  D: "defender",
  K: "king",
};

/**
 * Turn the readable layout strings into a flat board array.
 * Throws if the layout doesn't match the board size or contains unknown characters,
 * so a typo in a variant is caught immediately instead of producing a weird board.
 */
export function parseLayout(variant: VariantConfig): Square[] {
  const { size, layout, id } = variant;
  if (layout.length !== size) {
    throw new Error(`Variant ${id}: expected ${size} rows, got ${layout.length}`);
  }

  const board: Square[] = [];
  layout.forEach((rowText, row) => {
    if (rowText.length !== size) {
      throw new Error(`Variant ${id}: row ${row} has ${rowText.length} squares, expected ${size}`);
    }
    for (const char of rowText) {
      if (!(char in LAYOUT_CHARS)) {
        throw new Error(`Variant ${id}: unknown character "${char}" in row ${row}`);
      }
      board.push(LAYOUT_CHARS[char] ?? null);
    }
  });

  const kings = board.filter((square) => square === "king").length;
  if (kings !== 1) {
    throw new Error(`Variant ${id}: expected exactly 1 king, found ${kings}`);
  }

  return board;
}

/** Create a fresh game in the starting position. */
export function createGame(variantId: VariantId, options: Partial<GameOptions> = {}): GameState {
  const variant = getVariant(variantId);
  return createGameFromBoard(variantId, parseLayout(variant), variant.firstToMove, options);
}

export const DEFAULT_OPTIONS: GameOptions = { noCaptureDrawLimit: 100 };

/**
 * Create a game from any position, not just the starting one.
 * Used by tests, and later for puzzles and loading saved games.
 */
export function createGameFromBoard(
  variantId: VariantId,
  board: readonly Square[],
  turn: Side,
  options: Partial<GameOptions> = {},
): GameState {
  return {
    variant: variantId,
    options: { ...DEFAULT_OPTIONS, ...options },
    board,
    turn,
    history: [],
    positions: [positionKey(board, turn)],
    movesSinceCapture: 0,
    status: "playing",
  };
}

/**
 * A short string that identifies a position: every square plus whose turn it is.
 * Two positions are the same exactly when their keys are equal.
 */
export function positionKey(board: readonly Square[], turn: Side): string {
  const symbol = (square: Square) =>
    square === "attacker" ? "A" : square === "defender" ? "D" : square === "king" ? "K" : ".";
  return board.map(symbol).join("") + (turn === "attacker" ? "a" : "d");
}

/** Count pieces of one kind. Handy in tests and later for win detection. */
export function countPieces(state: GameState, piece: Piece): number {
  return state.board.filter((square) => square === piece).length;
}
