import type { Square as SquareType } from "@tafl/engine";
import { Piece } from "./Piece";

type Props = {
  square: SquareType;
  restricted: boolean; // throne, or a corner in corner-escape variants
  selected: boolean;
  isTarget: boolean; // the selected piece can move here
  isLastMove: boolean; // part of the most recent move
  onClick: () => void;
};

/** One square of the board. All visual states are CSS classes, see styles.css. */
export function Square({ square, restricted, selected, isTarget, isLastMove, onClick }: Props) {
  const classes = ["square"];
  if (restricted) classes.push("restricted");
  if (selected) classes.push("selected");
  if (isLastMove) classes.push("last-move");

  return (
    <button className={classes.join(" ")} onClick={onClick}>
      {square && <Piece piece={square} />}
      {isTarget && <span className="target-dot" />}
    </button>
  );
}
