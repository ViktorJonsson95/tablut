// Public API of the engine. The app and the server import from here only,
// so the files inside src/ can be reorganised without breaking them.

export type * from "./types";
export { VARIANTS, getVariant } from "./variants";
export {
  createGame,
  createGameFromBoard,
  positionKey,
  DEFAULT_OPTIONS,
  at,
  toIndex,
  toCoord,
  isOnBoard,
  neighbors,
  isThrone,
  isCorner,
  isEdge,
  throneIndex,
  countPieces,
  DIRECTIONS,
} from "./board";
export { legalMoves, legalMovesFrom, isLegalMove, isRestricted, sideOf } from "./moves";
export { findCaptures } from "./captures";
export { isEscapeSquare } from "./outcome";
export { applyMove } from "./game";
export { isEncircled, isEdgeFort } from "./fort";
