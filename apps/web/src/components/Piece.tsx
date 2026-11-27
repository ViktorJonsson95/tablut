import type { CSSProperties } from "react";
import type { Piece as PieceType } from "@tafl/engine";

type Props = {
  piece: PieceType;
  /** Extra CSS classes, e.g. "sliding" or "captured" for the animations in styles.css. */
  className?: string;
  style?: CSSProperties | undefined;
};

/** A single piece, drawn with CSS (see .piece in styles.css). */
export function Piece({ piece, className = "", style }: Props) {
  return <div className={`piece ${piece} ${className}`} style={style} aria-label={piece} />;
}
