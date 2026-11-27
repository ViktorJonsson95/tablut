import type { CSSProperties } from "react";
import type { Piece as PieceType, Square as SquareType } from "@tafl/engine";
import { Piece } from "./Piece";

type Props = {
  square: SquareType;
  restricted: boolean; // throne, or a corner in corner-escape variants
  selected: boolean;
  isTarget: boolean; // the selected piece can move here
  isLastMove: boolean; // part of the most recent move
  danger: boolean; // marked in red, e.g. a piece that gets captured
  /** The piece on this square just arrived: how many squares away it came from. */
  slideFrom?: { dx: number; dy: number } | undefined;
  /** A piece that was just captured here: drawn once more while it fades away. */
  ghost?: PieceType | undefined;
  /** Changes with every move, so the animations restart for each new move. */
  animationKey?: number | undefined;
  onClick: (() => void) | undefined; // undefined = read-only board
};

/** One square of the board. All visual states are CSS classes, see styles.css. */
export function Square({
  square,
  restricted,
  selected,
  isTarget,
  isLastMove,
  danger,
  slideFrom,
  ghost,
  animationKey,
  onClick,
}: Props) {
  const classes = ["square"];
  if (restricted) classes.push("restricted");
  if (selected) classes.push("selected");
  if (isLastMove) classes.push("last-move");
  if (danger) classes.push("danger");

  // The CSS animation reads the distance from these two custom properties.
  const slideStyle = slideFrom
    ? ({ "--dx": slideFrom.dx, "--dy": slideFrom.dy } as CSSProperties)
    : undefined;

  return (
    <button className={classes.join(" ")} onClick={onClick} disabled={!onClick}>
      {square && (
        <Piece
          // A new key makes React create a new element, which restarts the CSS animation.
          key={slideFrom ? `slide-${animationKey}` : "still"}
          piece={square}
          className={slideFrom ? "sliding" : ""}
          style={slideStyle}
        />
      )}
      {ghost && <Piece key={`ghost-${animationKey}`} piece={ghost} className="captured" />}
      {isTarget && <span className="target-dot" />}
    </button>
  );
}
