import { getVariant, isRestricted } from "@tafl/engine";
import type { GameState, Move, SquareIndex } from "@tafl/engine";
import { Square } from "./Square";

type Props = {
  game: GameState;
  selected: SquareIndex | null;
  targets: Move[];
  lastMove: Move | null;
  onSquareClick: (index: SquareIndex) => void;
};

/**
 * The board: a CSS grid with `size` columns.
 * The engine stores the board as a flat array, and CSS grid wraps it into rows for us,
 * so we can simply map over the array without splitting it into rows.
 */
export function Board({ game, selected, targets, lastMove, onSquareClick }: Props) {
  const variant = getVariant(game.variant);
  const targetSet = new Set(targets.map((m) => m.to));

  return (
    <div className="board" style={{ gridTemplateColumns: `repeat(${variant.size}, 1fr)` }}>
      {game.board.map((square, index) => (
        <Square
          key={index}
          square={square}
          restricted={isRestricted(index, variant)}
          selected={index === selected}
          isTarget={targetSet.has(index)}
          isLastMove={lastMove !== null && (index === lastMove.from || index === lastMove.to)}
          onClick={() => onSquareClick(index)}
        />
      ))}
    </div>
  );
}
