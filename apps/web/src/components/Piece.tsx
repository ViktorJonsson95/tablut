import type { Piece as PieceType } from "@tafl/engine";

type Props = { piece: PieceType };

/** A single piece, drawn with CSS (see .piece in styles.css). */
export function Piece({ piece }: Props) {
  return <div className={`piece ${piece}`} aria-label={piece} />;
}
