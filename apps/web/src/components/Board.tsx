import { getVariant, isRestricted, toCoord } from "@tafl/engine";
import type { GameState, Move, Piece, SquareIndex } from "@tafl/engine";
import { Square } from "./Square";

/** What to animate after a move: the piece that moved, and the pieces it captured. */
export type MoveAnimation = {
  move: Move;
  captured: { index: SquareIndex; piece: Piece }[];
  key: number; // changes with every move so the animations restart
};

type Props = {
  game: GameState;
  selected?: SquareIndex | null;
  targets?: Move[];
  lastMove?: Move | null;
  /** Squares to mark in red, e.g. pieces that get captured in a rules example. */
  dangers?: SquareIndex[];
  /** Leave out for no animation (e.g. after undo, or in the rules guide). */
  animation?: MoveAnimation | null;
  /** Leave out to make the board read-only (used by the rules guide). */
  onSquareClick?: (index: SquareIndex) => void;
  /** Smaller board for examples in the rules guide. */
  small?: boolean;
};

/**
 * The board: a CSS grid with `size` columns.
 * The engine stores the board as a flat array, and CSS grid wraps it into rows for us,
 * so we can simply map over the array without splitting it into rows.
 */
export function Board({
  game,
  selected = null,
  targets = [],
  lastMove = null,
  dangers = [],
  animation = null,
  onSquareClick,
  small = false,
}: Props) {
  const variant = getVariant(game.variant);
  const targetSet = new Set(targets.map((m) => m.to));
  const dangerSet = new Set(dangers);
  const ghosts = new Map((animation?.captured ?? []).map((c) => [c.index, c.piece]));

  // How many squares the moved piece travelled, used to slide it in from its old square.
  let slide: { dx: number; dy: number } | undefined;
  if (animation) {
    const from = toCoord(animation.move.from, variant.size);
    const to = toCoord(animation.move.to, variant.size);
    slide = { dx: from.col - to.col, dy: from.row - to.row };
  }

  return (
    <div
      className={small ? "board small" : "board"}
      style={{ gridTemplateColumns: `repeat(${variant.size}, 1fr)` }}
    >
      {game.board.map((square, index) => (
        <Square
          key={index}
          square={square}
          restricted={isRestricted(index, variant)}
          selected={index === selected}
          isTarget={targetSet.has(index)}
          isLastMove={lastMove !== null && (index === lastMove.from || index === lastMove.to)}
          danger={dangerSet.has(index)}
          slideFrom={animation && index === animation.move.to ? slide : undefined}
          ghost={ghosts.get(index)}
          animationKey={animation?.key}
          onClick={onSquareClick ? () => onSquareClick(index) : undefined}
        />
      ))}
    </div>
  );
}
