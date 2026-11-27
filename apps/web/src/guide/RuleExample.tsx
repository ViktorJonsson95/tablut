import { useMemo } from "react";
import {
  applyMove,
  createGameFromBoard,
  findCaptures,
  getVariant,
  legalMovesFrom,
  sideOf,
  toIndex,
} from "@tafl/engine";
import type { GameState, Move, Square, SquareIndex } from "@tafl/engine";
import { Board } from "../components/Board";
import type { Example } from "./content";

const PIECES: Record<"A" | "D" | "K", Square> = { A: "attacker", D: "defender", K: "king" };

type Prepared = {
  shown: GameState; // the position drawn on screen
  lastMove: Move | null;
  dangers: SquareIndex[];
  selected: SquareIndex | null;
  targets: Move[];
  result: string | null;
};

/**
 * Turn an example into something to draw, using the real engine.
 * For a move: the board right AFTER the move, with captured pieces still visible and marked red.
 */
function prepare(example: Example): Prepared {
  const { size } = getVariant(example.variant);
  const board: Square[] = Array(size * size).fill(null);
  for (const [row, col, piece] of example.pieces) {
    board[toIndex({ row, col }, size)] = PIECES[piece];
  }

  // Whose turn it is follows from the piece that moves (or is shown).
  const focus = example.move?.[0] ?? example.showMovesFrom;
  const focusIndex = focus ? toIndex({ row: focus[0], col: focus[1] }, size) : null;
  const focusPiece = focusIndex !== null ? board[focusIndex] : null;
  const turn = focusPiece ? sideOf(focusPiece) : "attacker";
  const before = createGameFromBoard(example.variant, board, turn);

  if (example.showMovesFrom && focusIndex !== null) {
    return {
      shown: before,
      lastMove: null,
      dangers: [],
      selected: focusIndex,
      targets: legalMovesFrom(before, focusIndex),
      result: null,
    };
  }

  if (example.move && focusIndex !== null) {
    const [, to] = example.move;
    const move: Move = { from: focusIndex, to: toIndex({ row: to[0], col: to[1] }, size) };

    // The real result, used for the win/loss text.
    const after = applyMove(before, move);

    // The board after the move but before captured pieces are removed, so we can mark them.
    const moved = board.slice();
    moved[move.to] = moved[move.from] ?? null;
    moved[move.from] = null;
    const captured = findCaptures(moved, move.to, getVariant(example.variant));

    const result =
      after.status === "attackerWon" ? "Attackers win" :
      after.status === "defenderWon" ? "Defenders win" :
      after.status === "draw" ? "Draw" :
      null;

    return {
      shown: { ...after, board: moved },
      lastMove: move,
      dangers: captured,
      selected: null,
      targets: [],
      result,
    };
  }

  return { shown: before, lastMove: null, dangers: [], selected: null, targets: [], result: null };
}

/** One example board in the rules guide, with its caption. */
export function RuleExample({ example }: { example: Example }) {
  const prepared = useMemo(() => prepare(example), [example]);

  return (
    <figure className="rule-example">
      <Board
        game={prepared.shown}
        lastMove={prepared.lastMove}
        dangers={prepared.dangers}
        selected={prepared.selected}
        targets={prepared.targets}
        small
      />
      <figcaption>
        {example.caption}
        {prepared.result && <strong> ({prepared.result})</strong>}
      </figcaption>
    </figure>
  );
}
