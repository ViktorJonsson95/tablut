import { useMemo, useState } from "react";
import { applyMove, createGame, legalMovesFrom, sideOf } from "@tafl/engine";
import type { GameOptions, GameState, Move, SquareIndex, VariantId } from "@tafl/engine";

/**
 * All game logic the UI needs, in one hook.
 * The components only draw things and call these functions; the rules live in @tafl/engine.
 */
export function useGame(variant: VariantId, options: GameOptions) {
  // Every state the game has been in. The last one is the current state.
  // Because applyMove never changes an old state, "undo" is just dropping the last entry.
  const [states, setStates] = useState<GameState[]>(() => [createGame(variant, options)]);
  const [selected, setSelected] = useState<SquareIndex | null>(null);

  const game = states[states.length - 1]!;

  // Moves for the selected piece. useMemo only recalculates when game or selection changes.
  const targets: Move[] = useMemo(
    () => (selected === null ? [] : legalMovesFrom(game, selected)),
    [game, selected],
  );

  const lastMove = game.history[game.history.length - 1] ?? null;

  /** Called when the player clicks/taps a square. */
  function clickSquare(index: SquareIndex) {
    if (game.status !== "playing") return;

    // 1. Clicking a highlighted target square plays the move.
    const move = targets.find((m) => m.to === index);
    if (move) {
      setStates((previous) => [...previous, applyMove(game, move)]);
      setSelected(null);
      return;
    }

    // 2. Clicking one of your own pieces selects it (clicking it again deselects).
    const piece = game.board[index];
    if (piece && sideOf(piece) === game.turn) {
      setSelected(index === selected ? null : index);
      return;
    }

    // 3. Anything else clears the selection.
    setSelected(null);
  }

  function undo() {
    setStates((previous) => (previous.length > 1 ? previous.slice(0, -1) : previous));
    setSelected(null);
  }

  function restart() {
    setStates([createGame(variant, options)]);
    setSelected(null);
  }

  return {
    game,
    selected,
    targets,
    lastMove,
    canUndo: states.length > 1,
    clickSquare,
    undo,
    restart,
  };
}
