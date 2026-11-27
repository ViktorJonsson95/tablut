// Core data types for the tafl engine.
// This file contains no logic, only the "shape" of the data.

/** The two sides in the game. */
export type Side = "attacker" | "defender";

/** The three kinds of pieces. The king belongs to the defender side. */
export type Piece = "attacker" | "defender" | "king";

/** A square on the board is either empty (null) or holds a piece. */
export type Square = Piece | null;

/** Human-friendly position: row 0 is the top row, col 0 is the left column. */
export type Coord = { readonly row: number; readonly col: number };

/**
 * Position as a single number in the flat board array.
 * index = row * size + col
 */
export type SquareIndex = number;

/** A move always goes in a straight line from one square to another. */
export type Move = { readonly from: SquareIndex; readonly to: SquareIndex };

export type GameStatus = "playing" | "attackerWon" | "defenderWon" | "draw";

export type VariantId = "tablut9" | "copenhagen11" | "copenhagen13";

/**
 * What happens when the same position (with the same player to move) occurs a third time.
 * - "defenderLoses": perpetual repetition is forbidden and the defenders lose (Copenhagen/historical).
 * - "draw": the game ends in a draw (Fetlar).
 */
export type RepetitionRule = "defenderLoses" | "draw";

/**
 * How the king is captured.
 * - "surround": the king must be enclosed on all four sides
 *   (the throne counts as an enemy, and the king can't be captured on the edge).
 * - "sandwichAwayFromThrone": like a normal piece (two enemies on opposite sides),
 *   except on or next to the throne, where it must be surrounded on all free sides.
 */
export type KingCaptureRule = "surround" | "sandwichAwayFromThrone";

/** When a special square acts as an "enemy" that helps capture a piece. */
export type Hostility = "always" | "whenEmpty" | "never";

/**
 * All rules that differ between variants.
 * The engine reads this instead of checking the variant name.
 */
export type VariantConfig = {
  readonly id: VariantId;
  readonly name: string;
  readonly size: number;
  /**
   * Starting position, one string per row.
   * "." = empty, "A" = attacker, "D" = defender, "K" = king.
   */
  readonly layout: readonly string[];
  readonly firstToMove: Side;
  /** Where the king must reach to win. */
  readonly kingEscape: "edge" | "corner";
  /** Can the king take part in capturing enemy pieces? */
  readonly kingArmed: boolean;
  readonly kingCapture: KingCaptureRule;
  /** How the throne (center square) acts against each side's pieces. */
  readonly throneHostileTo: { readonly attacker: Hostility; readonly defender: Hostility };
  /** Do the corner squares act as enemies to every piece? */
  readonly cornersHostile: boolean;
  /** Can non-king pieces pass over the empty throne (without stopping on it)? */
  readonly canPassThroughThrone: boolean;
  /** Can the king be captured while standing on the board edge? */
  readonly kingCapturableOnEdge: boolean;
  readonly repetition: RepetitionRule;
  /** Advanced Copenhagen rules, implemented later. */
  readonly shieldWall: boolean;
  readonly edgeFort: boolean;
};

/**
 * The full state of a game at one moment.
 * It's never changed in place: every move creates a new GameState.
 */
/**
 * Settings chosen per game (not per variant), e.g. when a player creates a game.
 */
export type GameOptions = {
  /**
   * The game is drawn after this many moves in a row (counting both players' moves)
   * without any capture. null = no limit. Default: 100 (50 per player).
   */
  readonly noCaptureDrawLimit: number | null;
};

export type GameState = {
  readonly variant: VariantId;
  readonly options: GameOptions;
  readonly board: readonly Square[];
  readonly turn: Side;
  readonly history: readonly Move[];
  /** One key per position that has occurred (including the start), used for the repetition rule. */
  readonly positions: readonly string[];
  /** Moves played since the last capture, used for the draw limit. */
  readonly movesSinceCapture: number;
  readonly status: GameStatus;
};
