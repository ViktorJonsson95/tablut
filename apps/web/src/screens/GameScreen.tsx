import { useState } from "react";
import { countPieces, getVariant } from "@tafl/engine";
import type { GameOptions, GameState, VariantId } from "@tafl/engine";
import { Board } from "../components/Board";
import { useGame } from "../hooks/useGame";
import type { Opponent } from "../hooks/useGame";
import { RulesScreen } from "./RulesScreen";

type Props = {
  variant: VariantId;
  options: GameOptions;
  opponent: Opponent;
  onExit: () => void;
};

/** Text shown above the board. */
function statusText(game: GameState, opponent: Opponent, thinking: boolean): string {
  switch (game.status) {
    case "playing":
      if (thinking) return "Computer is thinking…";
      if (opponent.kind === "ai") return "Your move";
      return game.turn === "attacker" ? "Attackers to move" : "Defenders to move";
    case "attackerWon":
      return "Attackers win!";
    case "defenderWon":
      return "Defenders win!";
    case "draw":
      return "Draw";
  }
}

/** The game: status, board and controls. */
export function GameScreen({ variant, options, opponent, onExit }: Props) {
  const { game, selected, targets, lastMove, animation, thinking, canUndo, clickSquare, undo, restart } =
    useGame(variant, options, opponent);
  // The rules are shown in place of the board, so the game (and the AI) keeps its state.
  const [showRules, setShowRules] = useState(false);

  if (showRules) {
    return <RulesScreen initialVariant={variant} onBack={() => setShowRules(false)} />;
  }

  const youPlay =
    opponent.kind === "ai"
      ? `You: ${opponent.side === "attacker" ? "defenders" : "attackers"} · Computer: ${opponent.level}`
      : "Two players";

  return (
    <main className="screen game">
      <header>
        <button onClick={onExit}>← Back</button>
        <span>{getVariant(variant).name}</span>
        <button onClick={() => setShowRules(true)}>Rules</button>
      </header>

      <p className={`status ${game.status}`}>{statusText(game, opponent, thinking)}</p>

      <Board
        game={game}
        selected={selected}
        targets={targets}
        lastMove={lastMove}
        animation={animation}
        onSquareClick={clickSquare}
      />

      <p className="info">
        {youPlay} · Attackers: {countPieces(game, "attacker")} · Defenders:{" "}
        {countPieces(game, "defender")} · Move {game.history.length}
      </p>

      <div className="controls">
        <button onClick={undo} disabled={!canUndo}>
          Undo
        </button>
        <button onClick={restart}>New game</button>
      </div>
    </main>
  );
}
