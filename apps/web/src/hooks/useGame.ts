import { useEffect, useMemo, useRef, useState } from "react";
import { applyMove, createGame, legalMovesFrom, sideOf } from "@tafl/engine";
import type { GameOptions, GameState, Move, Side, SquareIndex, VariantId } from "@tafl/engine";
import type { Level } from "@tafl/ai";
import type { AiRequest, AiResponse } from "../ai/aiWorker";
import type { MoveAnimation } from "../components/Board";

/** Who plays against you: another person on the same screen, or the computer. */
export type Opponent =
  | { kind: "human" }
  | { kind: "ai"; side: Side; level: Level }; // side = the side the computer plays

/**
 * All game logic the UI needs, in one hook.
 * The components only draw things and call these functions; the rules live in @tafl/engine.
 */
export function useGame(variant: VariantId, options: GameOptions, opponent: Opponent) {
  // Every state the game has been in. The last one is the current state.
  // Because applyMove never changes an old state, "undo" is just dropping entries.
  const [states, setStates] = useState<GameState[]>(() => [createGame(variant, options)]);
  const [selected, setSelected] = useState<SquareIndex | null>(null);
  const [thinking, setThinking] = useState(false);
  // true after a move is played, false after undo/restart (those jump without animation).
  const [animate, setAnimate] = useState(false);

  const game = states[states.length - 1]!;
  const aiSide = opponent.kind === "ai" ? opponent.side : null;
  const aiToMove = aiSide !== null && game.status === "playing" && game.turn === aiSide;

  // ---- The computer opponent ----

  const workerRef = useRef<Worker | null>(null);
  // Every request gets a number. Undo/restart bump the number, so an answer
  // that arrives for an old position is ignored.
  const requestId = useRef(0);

  // Start the worker when the game screen opens, stop it when it closes.
  useEffect(() => {
    if (opponent.kind !== "ai") return;
    const worker = new Worker(new URL("../ai/aiWorker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<AiResponse>) => {
      if (event.data.id !== requestId.current) return; // outdated answer
      setStates((previous) => [...previous, applyMove(previous[previous.length - 1]!, event.data.move)]);
      setThinking(false);
      setAnimate(true);
    };
    workerRef.current = worker;
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [opponent.kind]);

  // Whenever it's the computer's turn, ask the worker for a move.
  useEffect(() => {
    if (!aiToMove || opponent.kind !== "ai" || !workerRef.current) return;
    requestId.current++;
    setThinking(true);
    const request: AiRequest = { id: requestId.current, state: game, level: opponent.level };
    workerRef.current.postMessage(request);
  }, [game, aiToMove, opponent]);

  // ---- Player input ----

  // Moves for the selected piece. useMemo only recalculates when game or selection changes.
  const targets: Move[] = useMemo(
    () => (selected === null ? [] : legalMovesFrom(game, selected)),
    [game, selected],
  );

  const lastMove = game.history[game.history.length - 1] ?? null;

  // What the board should animate: the last move, and the pieces it removed.
  // Captured pieces = squares that had a piece before the move and are empty after it.
  const previous = states[states.length - 2];
  const animation: MoveAnimation | null = useMemo(() => {
    if (!animate || !lastMove || !previous) return null;
    const captured: MoveAnimation["captured"] = [];
    previous.board.forEach((piece, index) => {
      if (piece && index !== lastMove.from && game.board[index] === null) {
        captured.push({ index, piece });
      }
    });
    return { move: lastMove, captured, key: game.history.length };
  }, [animate, lastMove, previous, game]);

  /** Called when the player clicks/taps a square. */
  function clickSquare(index: SquareIndex) {
    if (game.status !== "playing" || aiToMove) return;

    // 1. Clicking a highlighted target square plays the move.
    const move = targets.find((m) => m.to === index);
    if (move) {
      setStates((previous) => [...previous, applyMove(game, move)]);
      setSelected(null);
      setAnimate(true);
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

  /** Cancel a pending computer move (its answer will be ignored). */
  function cancelThinking() {
    requestId.current++;
    setThinking(false);
    setAnimate(false);
  }

  function undo() {
    cancelThinking();
    setStates((previous) => {
      let next = previous.length > 1 ? previous.slice(0, -1) : previous;
      // Against the computer, go back to a position where it's YOUR turn.
      while (aiSide !== null && next.length > 1 && next[next.length - 1]!.turn === aiSide) {
        next = next.slice(0, -1);
      }
      return next;
    });
    setSelected(null);
  }

  function restart() {
    cancelThinking();
    setStates([createGame(variant, options)]);
    setSelected(null);
  }

  return {
    game,
    selected,
    targets,
    lastMove,
    animation,
    thinking,
    canUndo: states.length > 1,
    clickSquare,
    undo,
    restart,
  };
}
